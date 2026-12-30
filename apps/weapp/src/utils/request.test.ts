import { ApiError, requestJson, uploadFileJson } from '@/utils/request';
import { tokenStorage } from '@/utils/token-storage';

function stubUni(
  requestImpl: (options: UniApp.RequestOptions) => void,
  loginImpl?: (options: UniApp.LoginOptions) => void,
) {
  const map = new Map<string, string>();
  vi.stubGlobal('uni', {
    request: requestImpl,
    login:
      loginImpl ?? ((options: UniApp.LoginOptions) => options.fail?.({ errMsg: 'login:fail' })),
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
    stubUni(respond(200, { code: 201001, msg: '微信登录失败，请重试', data: null }));
    await expect(requestJson({ url: '/app/auth/login', method: 'POST' })).rejects.toMatchObject({
      name: 'ApiError',
      code: 201001,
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

  it('401 静默重登并重试原请求', async () => {
    const { map, calls } = stubReloginSeq({
      code: 200,
      msg: '登录成功',
      data: {
        token: 't-new',
        expiresAt: '2099-01-01 08:00:00',
        memberId: '9007199254740993',
        nickname: '微信用户',
      },
    });
    tokenStorage.set({ token: 'old', expiresAt: Date.now() + 60000, memberId: '1', nickname: 'n' });
    await expect(requestJson({ url: '/app/auth/logout', method: 'POST' })).resolves.toBeNull();
    expect(calls.login).toBe(1);
    expect(calls.business).toBe(2);
    expect(map.get('ezshop.weapp.session')).toContain('t-new');
  });

  it('并发 401 只重登一次其余排队', async () => {
    const { calls } = stubReloginSeq({
      code: 200,
      msg: '登录成功',
      data: {
        token: 't-new',
        expiresAt: '2099-01-01 08:00:00',
        memberId: '1',
        nickname: '微信用户',
      },
    });
    tokenStorage.set({ token: 'old', expiresAt: Date.now() + 60000, memberId: '1', nickname: 'n' });
    const results = await Promise.all([
      requestJson({ url: '/app/auth/logout', method: 'POST' }),
      requestJson({ url: '/app/auth/logout', method: 'POST' }),
    ]);
    expect(results).toEqual([null, null]);
    expect(calls.login).toBe(1);
    expect(calls.business).toBe(4);
  });

  it('静默重登失败抛 401 且清会话', async () => {
    const { map, calls } = stubReloginSeq({
      code: 201001,
      msg: '微信登录失败，请重试',
      data: null,
    });
    tokenStorage.set({ token: 'old', expiresAt: Date.now() + 60000, memberId: '1', nickname: 'n' });
    await expect(requestJson({ url: '/app/auth/logout', method: 'POST' })).rejects.toMatchObject({
      name: 'ApiError',
      code: 401,
    });
    expect(calls.login).toBe(1);
    expect(map.has('ezshop.weapp.session')).toBe(false);
  });

  it('skipRelogin 的登录接口 401 不触发重登', async () => {
    const { calls } = stubReloginSeq({ code: 401, msg: '登录信息已失效', data: null });
    await expect(
      requestJson({
        url: '/app/auth/login',
        method: 'POST',
        data: { code: 'x' },
        skipRelogin: true,
      }),
    ).rejects.toMatchObject({ code: 401 });
    expect(calls.login).toBe(0);
  });

  it('uploadFileJson 解包 Result 且带 Bearer 与 file 字段', async () => {
    uploadStore.clear();
    let header: Record<string, string> = {};
    let name: string | undefined = '';
    vi.stubGlobal('uni', {
      uploadFile: (options: UniApp.UploadFileOption) => {
        header = options.header as Record<string, string>;
        name = options.name;
        options.success?.({
          statusCode: 200,
          data: JSON.stringify({
            code: 200,
            msg: '头像更改成功',
            data: { objectKey: 'app/member/avatar/1.png', url: 'https://oss.example.com/1.png' },
          }),
        } as UniApp.UploadFileSuccessCallbackResult);
      },
      getStorageSync: (key: string) => uniStorageGet(key),
      setStorageSync: (key: string, value: string) => uniStorageSet(key, value),
      removeStorageSync: (key: string) => uniStorageRemove(key),
      login: (options: UniApp.LoginOptions) => options.fail?.({ errMsg: 'login:fail' }),
    });
    tokenStorage.set({ token: 't-1', expiresAt: Date.now() + 60000, memberId: '1', nickname: 'n' });
    const result = await uploadFileJson<{ objectKey: string }>({
      url: '/app/member/profile/avatar',
      filePath: '/tmp/1.png',
    });
    expect(result.objectKey).toBe('app/member/avatar/1.png');
    expect(header.Authorization).toBe('Bearer t-1');
    expect(name).toBe('file');
  });

  it('upload 401 静默重登后重试一次', async () => {
    uploadStore.clear();
    const { calls } = stubUploadSeq();
    tokenStorage.set({ token: 'old', expiresAt: Date.now() + 60000, memberId: '1', nickname: 'n' });
    const result = await uploadFileJson<{ objectKey: string }>({
      url: '/app/member/profile/avatar',
      filePath: '/tmp/1.png',
    });
    expect(result.objectKey).toBe('app/member/avatar/2.png');
    expect(calls.login).toBe(1);
    expect(calls.upload).toBe(2);
  });

  it('upload 业务码非 200 直显 msg', async () => {
    uploadStore.clear();
    stubUploadSeq({ code: 201003, msg: '会员不存在', data: null });
    await expect(
      uploadFileJson({ url: '/app/member/profile/avatar', filePath: '/tmp/1.png' }),
    ).rejects.toMatchObject({ code: 201003, message: '会员不存在' });
  });

  it('upload 网络失败给中文文案', async () => {
    uploadStore.clear();
    vi.stubGlobal('uni', {
      uploadFile: (options: UniApp.UploadFileOption) =>
        options.fail?.({ errMsg: 'uploadFile:fail' }),
      getStorageSync: () => '',
      setStorageSync: () => undefined,
      removeStorageSync: () => undefined,
      login: (options: UniApp.LoginOptions) => options.fail?.({ errMsg: 'login:fail' }),
    });
    await expect(
      uploadFileJson({ url: '/app/member/profile/avatar', filePath: '/tmp/1.png' }),
    ).rejects.toMatchObject({ message: '网络连接失败，请检查网络后重试' });
  });
});

const uploadStore = new Map<string, string>();
function uniStorageGet(key: string) {
  return uploadStore.get(key) ?? '';
}
function uniStorageSet(key: string, value: string) {
  uploadStore.set(key, value);
}
function uniStorageRemove(key: string) {
  uploadStore.delete(key);
}

/** 上传旧令牌 401、新令牌 200；登录接口回新会话 */
function stubUploadSeq(loginBody?: unknown) {
  const calls = { login: 0, upload: 0 };
  vi.stubGlobal('uni', {
    login: (options: UniApp.LoginOptions) => {
      calls.login += 1;
      options.success?.({ code: 'CODE-U', errMsg: 'login:ok' } as UniApp.LoginRes);
    },
    request: (options: UniApp.RequestOptions) => {
      options.success?.({
        statusCode: 200,
        data: JSON.stringify(
          loginBody ?? {
            code: 200,
            msg: '登录成功',
            data: {
              token: 't-new',
              expiresAt: '2099-01-01 08:00:00',
              memberId: '1',
              nickname: '微信用户',
            },
          },
        ),
        header: {},
        cookies: [],
      } as UniApp.RequestSuccessCallbackResult);
    },
    uploadFile: (options: UniApp.UploadFileOption) => {
      calls.upload += 1;
      const auth = String((options.header as Record<string, string>)?.Authorization ?? '');
      const statusCode = auth.includes('old') ? 401 : 200;
      options.success?.({
        statusCode,
        data: JSON.stringify(
          statusCode === 401
            ? { code: 401, msg: '登录信息已失效', data: null }
            : (loginBody ?? {
                code: 200,
                msg: '头像更改成功',
                data: {
                  objectKey: 'app/member/avatar/2.png',
                  url: 'https://oss.example.com/2.png',
                },
              }),
        ),
      } as UniApp.UploadFileSuccessCallbackResult);
    },
    getStorageSync: (key: string) => uniStorageGet(key),
    setStorageSync: (key: string, value: string) => uniStorageSet(key, value),
    removeStorageSync: (key: string) => uniStorageRemove(key),
  });
  return { calls };
}

/** 业务请求首次 401、重试 200；登录接口按 loginBody 回 */
function stubReloginSeq(loginBody: unknown) {
  const map = new Map<string, string>();
  const calls = { login: 0, business: 0 };
  vi.stubGlobal('uni', {
    login: (options: UniApp.LoginOptions) => {
      calls.login += 1;
      options.success?.({ code: 'CODE-R', errMsg: 'login:ok' } as UniApp.LoginRes);
    },
    request: (options: UniApp.RequestOptions) => {
      const isLogin = options.url === '/app/auth/login';
      if (!isLogin) {
        calls.business += 1;
      }
      // 旧令牌 401、重登后的新令牌 200：并发原请求各自持旧令牌，重试持新令牌
      const auth = String((options.header as Record<string, string>)?.Authorization ?? '');
      const statusCode = isLogin ? 200 : auth.includes('old') ? 401 : 200;
      const body = isLogin
        ? loginBody
        : statusCode === 401
          ? { code: 401, msg: '登录信息已失效', data: null }
          : { code: 200, msg: 'ok', data: null };
      options.success?.({
        statusCode,
        data: JSON.stringify(body),
        header: {},
        cookies: [],
      } as UniApp.RequestSuccessCallbackResult);
    },
    getStorageSync: (key: string) => map.get(key) ?? '',
    setStorageSync: (key: string, value: string) => map.set(key, value),
    removeStorageSync: (key: string) => map.delete(key),
  });
  return { map, calls };
}
