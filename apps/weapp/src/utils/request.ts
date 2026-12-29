import JSONBig from 'json-bigint';
import type { Result } from '@/types/api';
import { tokenStorage } from '@/utils/token-storage';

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
  method?: 'GET' | 'POST';
  data?: unknown;
  timeout?: number;
}

export async function requestJson<T>(options: RequestOptions): Promise<T> {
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
