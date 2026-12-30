import JSONBig from 'json-bigint';
import type { AppLoginVO, Result } from '@/types/api';
import { tokenStorage } from '@/utils/token-storage';
import { parseGmt8 } from '@/utils/time';
import { wxLoginCode } from '@/utils/wx-login';

const jsonBig = JSONBig({ storeAsString: true });

let baseUrl =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.MODE === 'production' ? 'https://api.hoshiikunn.cn' : 'http://localhost:13831');
// #ifdef H5
baseUrl = '';
// #endif

export class ApiError extends Error {
  readonly code: number;

  constructor(code: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

export interface RequestOptions {
  url: string;
  method?: 'GET' | 'POST' | 'PUT';
  data?: unknown;
  timeout?: number;
  /** 登录接口自身跳过 401 静默重登，避免递归 */
  skipRelogin?: boolean;
}

export async function requestJson<T>(options: RequestOptions, retried = false): Promise<T> {
  const token = tokenStorage.getToken();
  let response: UniApp.RequestSuccessCallbackResult;

  try {
    response = await new Promise<UniApp.RequestSuccessCallbackResult>((resolve, reject) => {
      uni.request({
        url: baseUrl + options.url,
        method: options.method ?? 'GET',
        data: (options.data ?? undefined) as string | AnyObject | undefined,
        timeout: options.timeout ?? 10000,
        // 关闭自动 JSON.parse，雪花 ID 走 json-bigint 保字符串
        dataType: 'text',
        header: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        success: resolve,
        fail: reject,
      });
    });
  } catch (error) {
    const errMsg = (error as { errMsg?: string })?.errMsg ?? '';
    throw new ApiError(
      500,
      /timeout/i.test(errMsg) ? '请求超时，请稍后重试' : '网络连接失败，请检查网络后重试',
    );
  }

  const raw =
    typeof response.data === 'string' ? response.data : JSON.stringify(response.data ?? '');
  let payload: Result<T> | null = null;
  if (raw.trim()) {
    try {
      payload = jsonBig.parse(raw) as Result<T>;
    } catch {
      payload = null;
    }
  }

  const status = response.statusCode;
  if (status === 401) {
    if (!options.skipRelogin && !retried) {
      const renewed = await silentRelogin();
      if (renewed) {
        return requestJson<T>(options, true);
      }
    }
    tokenStorage.clear();
    throw new ApiError(401, payload?.msg || '登录信息已失效，请重新登录');
  }

  if (status < 200 || status >= 300 || !payload) {
    throw new ApiError(status || 500, payload?.msg || '网络请求失败');
  }

  if (payload.code !== 200) {
    throw new ApiError(payload.code, payload.msg);
  }

  return payload.data;
}

let reloginPromise: Promise<boolean> | null = null;

/** 401/过期时的静默重登：并发只登一次，其余排队；失败清会话回 guest */
export async function silentRelogin(): Promise<boolean> {
  if (reloginPromise) {
    return reloginPromise;
  }

  reloginPromise = (async () => {
    try {
      const code = await wxLoginCode();
      const vo = await requestJson<AppLoginVO>({
        url: '/app/auth/login',
        method: 'POST',
        data: { code },
        skipRelogin: true,
      });
      const expiresAt = parseGmt8(vo.expiresAt);
      if (!expiresAt) {
        throw new Error('登录响应缺少有效过期时间');
      }

      tokenStorage.set({
        token: vo.token,
        expiresAt,
        memberId: vo.memberId,
        nickname: vo.nickname,
      });
      return true;
    } catch {
      tokenStorage.clear();
      return false;
    } finally {
      reloginPromise = null;
    }
  })();

  return reloginPromise;
}

export interface UploadOptions {
  url: string;
  filePath: string;
  name?: string;
  timeout?: number;
}

/** multipart 上传并解包 Result；401 静默重登后重试一次；不设 Content-Type 交由边界自动生成 */
export async function uploadFileJson<T>(options: UploadOptions, retried = false): Promise<T> {
  const token = tokenStorage.getToken();
  let response: UniApp.UploadFileSuccessCallbackResult;

  try {
    response = await new Promise<UniApp.UploadFileSuccessCallbackResult>((resolve, reject) => {
      uni.uploadFile({
        url: baseUrl + options.url,
        filePath: options.filePath,
        name: options.name ?? 'file',
        timeout: options.timeout ?? 30000,
        header: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        success: resolve,
        fail: reject,
      });
    });
  } catch (error) {
    const errMsg = (error as { errMsg?: string })?.errMsg ?? '';
    throw new ApiError(
      500,
      /timeout/i.test(errMsg) ? '请求超时，请稍后重试' : '网络连接失败，请检查网络后重试',
    );
  }

  const raw =
    typeof response.data === 'string' ? response.data : JSON.stringify(response.data ?? '');
  let payload: Result<T> | null = null;
  if (raw.trim()) {
    try {
      payload = jsonBig.parse(raw) as Result<T>;
    } catch {
      payload = null;
    }
  }

  const status = response.statusCode;
  if (status === 401) {
    if (!retried) {
      const renewed = await silentRelogin();
      if (renewed) {
        return uploadFileJson<T>(options, true);
      }
    }
    tokenStorage.clear();
    throw new ApiError(401, payload?.msg || '登录信息已失效，请重新登录');
  }

  if (status < 200 || status >= 300 || !payload) {
    throw new ApiError(status || 500, payload?.msg || '网络请求失败');
  }

  if (payload.code !== 200) {
    throw new ApiError(payload.code, payload.msg);
  }

  return payload.data;
}
