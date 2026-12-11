import JSONBig from 'json-bigint';
import axios, { AxiosError, type AxiosRequestConfig } from 'axios';
import { ElMessage } from 'element-plus';
import type { Result } from '@/types/api';
import { tokenStorage } from '@/utils/token-storage';

const jsonBig = JSONBig({ storeAsString: true });
let redirectingToLogin = false;

export class ApiError extends Error {
  readonly code: number;

  constructor(code: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 10000,
  transformResponse: [
    (data) => {
      if (typeof data !== 'string' || !data.trim()) {
        return data;
      }

      return jsonBig.parse(data);
    },
  ],
});

client.interceptors.request.use((config) => {
  const token = tokenStorage.getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error: AxiosError<Result<unknown>>) => {
    if (error.response?.status === 401) {
      const payload = error.response.data;
      const message =
        payload &&
        typeof payload === 'object' &&
        'msg' in payload &&
        typeof payload.msg === 'string'
          ? payload.msg
          : '登录信息已失效，请重新登录';

      tokenStorage.clear();

      if (!redirectingToLogin) {
        redirectingToLogin = true;
        ElMessage.error(message);
        window.setTimeout(() => {
          window.location.href = '/login';
        }, 1200);
      }
    }

    return Promise.reject(error);
  },
);

function resolveNetworkErrorMessage(error: AxiosError): string {
  if (error.code === 'ECONNABORTED' || /timeout/i.test(error.message || '')) {
    return '请求超时，请稍后重试';
  }

  if (error.code === 'ERR_NETWORK') {
    return '网络连接失败，请检查网络后重试';
  }

  return '网络请求失败';
}

export async function requestJson<T>(config: AxiosRequestConfig): Promise<T> {
  try {
    const response = await client.request<Result<T>>(config);
    const payload = response.data;

    if (payload.code !== 200) {
      throw new ApiError(payload.code, payload.msg);
    }

    return payload.data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (axios.isAxiosError(error)) {
      const payload = error.response?.data;

      if (payload && typeof payload === 'object' && 'code' in payload && 'msg' in payload) {
        throw new ApiError(payload.code, payload.msg);
      }

      if (!error.response) {
        throw new ApiError(500, resolveNetworkErrorMessage(error));
      }

      throw new ApiError(error.response.status, error.message || '网络请求失败');
    }

    throw new ApiError(500, '发生未知错误');
  }
}
