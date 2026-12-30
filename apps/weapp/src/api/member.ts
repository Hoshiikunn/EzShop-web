import { requestJson, uploadFileJson } from '@/utils/request';
import type { AppLoginVO, AppMemberProfileVO, OssUploadResult } from '@/types/api';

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
  profile(): Promise<AppMemberProfileVO> {
    return requestJson<AppMemberProfileVO>({ url: '/app/profile' });
  },
  changeNickname(newNickname: string): Promise<null> {
    return requestJson<null>({
      url: '/app/profile/nickname',
      method: 'PUT',
      data: { newNickname },
    });
  },
  changeAvatar(filePath: string): Promise<OssUploadResult> {
    return uploadFileJson<OssUploadResult>({ url: '/app/profile/avatar', filePath });
  },
};
