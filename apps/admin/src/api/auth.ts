import { requestJson } from '@/api/client';
import type {
  CaptchaChallenge,
  CaptchaCheckPayload,
  CaptchaTokenInfo,
  LoginPayload,
  LoginToken,
  MenuTreeNode,
} from '@/types/api';

export const authApi = {
  login(payload: LoginPayload) {
    return requestJson<LoginToken>({
      url: '/admin/auth/login',
      method: 'post',
      data: payload,
    });
  },
  logout() {
    return requestJson<null>({
      url: '/admin/auth/logout',
      method: 'post',
    });
  },
  nav() {
    return requestJson<MenuTreeNode[]>({
      url: '/admin/auth/nav',
      method: 'get',
    });
  },
};

/** 后台拼图滑块验证码（公开接口，Shiro anon；后端 Tianai-Captcha） */
export const captchaApi = {
  generate() {
    return requestJson<CaptchaChallenge>({
      url: '/admin/auth/captcha/generate',
      method: 'post',
    });
  },
  check(payload: CaptchaCheckPayload) {
    return requestJson<CaptchaTokenInfo>({
      url: '/admin/auth/captcha/check',
      method: 'post',
      data: payload,
    });
  },
};
