import { requestJson } from '@/utils/request';
import type { AppLoginVO } from '@/types/api';

export const memberApi = {
  login(code: string): Promise<AppLoginVO> {
    return requestJson<AppLoginVO>({
      url: '/app/auth/login',
      method: 'POST',
      data: { code },
      skipRelogin: true,
    });
  },
  logout(): Promise<null> {
    return requestJson<null>({ url: '/app/auth/logout', method: 'POST' });
  },
};
