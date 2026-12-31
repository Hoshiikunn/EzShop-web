import { beforeEach, describe, expect, it, vi } from 'vitest';

const { requestJsonMock } = vi.hoisted(() => ({
  requestJsonMock: vi.fn(),
}));

vi.mock('@/api/client', () => ({
  requestJson: requestJsonMock,
}));

import { authApi, captchaApi } from '@/api/auth';
import { buildCaptchaTrackData } from '@/utils/slider-captcha';

beforeEach(() => {
  vi.clearAllMocks();
});

describe('auth & captcha api', () => {
  it('login 透传 captchaToken 给后端登录接口', async () => {
    requestJsonMock.mockResolvedValue({
      token: 'jwt-token',
      expiresAt: '2026-12-31 23:59:59',
    });
    const payload = {
      username: 'admin',
      password: 'password',
      captchaToken: 'captcha-token-1',
    };

    await authApi.login(payload);

    expect(requestJsonMock).toHaveBeenCalledWith({
      url: '/admin/auth/login',
      method: 'post',
      data: payload,
    });
  });

  it('captcha generate 以 POST 请求无 body 调生成接口', async () => {
    const challenge = { id: 'SLIDER_abc', backgroundImageWidth: 360 };
    requestJsonMock.mockResolvedValue(challenge);

    const result = await captchaApi.generate();

    expect(result).toEqual(challenge);
    expect(requestJsonMock).toHaveBeenCalledWith({
      url: '/admin/auth/captcha/generate',
      method: 'post',
    });
  });

  it('captcha check 以 JSON 对象提交 id 与轨迹 data', async () => {
    requestJsonMock.mockResolvedValue({ token: 'one-time-token' });
    const data = buildCaptchaTrackData(
      {
        backgroundImageWidth: 360,
        backgroundImageHeight: 180,
        templateImageWidth: 60,
        templateImageHeight: 180,
      },
      [{ x: 120, t: 300 }],
      1_700_000_000_000,
    );
    const payload = { id: 'SLIDER_abc', data };

    const result = await captchaApi.check(payload);

    expect(result).toEqual({ token: 'one-time-token' });
    expect(requestJsonMock).toHaveBeenCalledWith({
      url: '/admin/auth/captcha/check',
      method: 'post',
      data: payload,
    });
  });
});
