import { ApiError, requestJson } from '@/utils/request';
import { tokenStorage } from '@/utils/token-storage';

function stubUni(requestImpl: (options: UniApp.RequestOptions) => void) {
  const map = new Map<string, string>();
  vi.stubGlobal('uni', {
    request: requestImpl,
    getStorageSync: (key: string) => map.get(key) ?? '',
    setStorageSync: (key: string, value: string) => map.set(key, value),
    removeStorageSync: (key: string) => map.delete(key),
  });
  return map;
}

function respond(statusCode: number, body: unknown) {
  return (options: UniApp.RequestOptions) => {
    options.success?.({
      statusCode,
      data: JSON.stringify(body),
      header: {},
      cookies: [],
    } as UniApp.RequestSuccessCallbackResult);
  };
}

describe('requestJson', () => {
  it('解包 Result 且雪花 ID 保字符串', async () => {
    stubUni(respond(200, { code: 200, msg: 'ok', data: { memberId: '9007199254740993' } }));
    const data = await requestJson<{ memberId: string }>({
      url: '/app/auth/login',
      method: 'POST',
    });
    expect(data.memberId).toBe('9007199254740993');
  });

  it('带 token 时附加 Bearer 头', async () => {
    let header: Record<string, string> = {};
    stubUni((options) => {
      header = options.header as Record<string, string>;
      respond(200, { code: 200, msg: 'ok', data: null })(options);
    });
    tokenStorage.set({ token: 't-1', expiresAt: Date.now() + 60000, memberId: '1', nickname: 'n' });
    await requestJson({ url: '/app/auth/logout', method: 'POST' });
    expect(header.Authorization).toBe('Bearer t-1');
  });

  it('业务码非 200 抛 ApiError 且 msg 直显', async () => {
    stubUni(respond(200, { code: 106001, msg: '微信登录失败，请重试', data: null }));
    await expect(requestJson({ url: '/app/auth/login', method: 'POST' })).rejects.toMatchObject({
      name: 'ApiError',
      code: 106001,
      message: '微信登录失败，请重试',
    });
  });

  it('401 清会话并抛 ApiError', async () => {
    const map = stubUni(respond(401, { code: 401, msg: '登录信息已失效', data: null }));
    tokenStorage.set({ token: 't-1', expiresAt: Date.now() + 60000, memberId: '1', nickname: 'n' });
    await expect(requestJson({ url: '/app/auth/logout', method: 'POST' })).rejects.toBeInstanceOf(
      ApiError,
    );
    expect(map.has('ezshop.weapp.session')).toBe(false);
  });

  it('网络失败与超时给中文文案', async () => {
    stubUni((options) => options.fail?.({ errMsg: 'request:fail' }));
    await expect(requestJson({ url: '/app/auth/login' })).rejects.toMatchObject({
      message: '网络连接失败，请检查网络后重试',
    });
    stubUni((options) => options.fail?.({ errMsg: 'request:fail timeout' }));
    await expect(requestJson({ url: '/app/auth/login' })).rejects.toMatchObject({
      message: '请求超时，请稍后重试',
    });
  });
});
