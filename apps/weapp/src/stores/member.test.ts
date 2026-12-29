import { createPinia, setActivePinia } from 'pinia';
import { useMemberStore } from '@/stores/member';
import { tokenStorage } from '@/utils/token-storage';

function stubUni(loginCode: string | null, loginBody: unknown) {
  const map = new Map<string, string>();
  vi.stubGlobal('uni', {
    login: (options: UniApp.LoginOptions) => {
      if (loginCode) {
        options.success?.({
          code: loginCode,
          errMsg: 'login:ok',
          authResult: {},
        } as UniApp.LoginRes);
      } else {
        options.fail?.({ errMsg: 'login:fail' });
      }
    },
    request: (options: UniApp.RequestOptions) => {
      const body =
        options.url === '/app/auth/login'
          ? loginBody
          : { code: 200, msg: '已退出登录', data: null };
      options.success?.({
        statusCode: 200,
        data: JSON.stringify(body),
        header: {},
        cookies: [],
      } as UniApp.RequestSuccessCallbackResult);
    },
    getStorageSync: (key: string) => map.get(key) ?? '',
    setStorageSync: (key: string, value: string) => map.set(key, value),
    removeStorageSync: (key: string) => map.delete(key),
  });
  return map;
}

const loginVO = {
  token: 't-1',
  expiresAt: '2099-01-01 08:00:00',
  memberId: '9007199254740993',
  nickname: '微信用户',
};

describe('useMemberStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('login 存会话且 memberId 保字符串', async () => {
    stubUni('CODE-1', { code: 200, msg: '登录成功', data: loginVO });
    const store = useMemberStore();
    await store.login();
    expect(store.isAuthenticated).toBe(true);
    expect(store.session?.memberId).toBe('9007199254740993');
    expect(tokenStorage.get()?.token).toBe('t-1');
  });

  it('微信凭证失败时 loginError 直显且不落会话', async () => {
    stubUni(null, null);
    const store = useMemberStore();
    await expect(store.login()).rejects.toThrow('微信登录凭证获取失败，请重试');
    expect(store.loginError).toBe('微信登录凭证获取失败，请重试');
    expect(store.session).toBeNull();
  });

  it('logout 无论接口成败都清会话', async () => {
    stubUni('CODE-1', { code: 200, msg: '登录成功', data: loginVO });
    const store = useMemberStore();
    await store.login();
    await store.logout();
    expect(store.session).toBeNull();
    expect(tokenStorage.get()).toBeNull();
  });

  it('clearExpired 清理过期会话', () => {
    stubUni('CODE-1', { code: 200, msg: '登录成功', data: loginVO });
    tokenStorage.set({ token: 'old', expiresAt: Date.now() - 1000, memberId: '1', nickname: 'n' });
    const store = useMemberStore();
    store.clearExpired();
    expect(store.session).toBeNull();
  });

  it('seedDemo 落演示会话且昵称自带标注', () => {
    stubUni('CODE-1', { code: 200, msg: '登录成功', data: loginVO });
    const store = useMemberStore();
    store.seedDemo();
    expect(store.isAuthenticated).toBe(true);
    expect(store.session?.nickname).toBe('演示会员');
    expect(tokenStorage.get()?.token).toBe('demo-token');
  });
});
