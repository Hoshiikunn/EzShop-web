import { createPinia, setActivePinia } from 'pinia';
import { useMemberStore } from '@/stores/member';
import { tokenStorage } from '@/utils/token-storage';

function stubUni(loginCode: string | null, loginBody: unknown) {
  const map = new Map<string, string>();
  const calls = { login: 0 };
  vi.stubGlobal('uni', {
    login: (options: UniApp.LoginOptions) => {
      calls.login += 1;
      if (loginCode) {
        options.success?.({ code: loginCode, errMsg: 'login:ok' } as UniApp.LoginRes);
      } else {
        options.fail?.({ errMsg: 'login:fail' });
      }
    },
    request: (options: UniApp.RequestOptions) => {
      const body =
        options.url === '/app/auth/login'
          ? loginBody
          : options.url === '/app/profile'
            ? { code: 200, msg: 'ok', data: profileVO }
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
  return { map, calls };
}

const loginVO = {
  token: 't-1',
  expiresAt: '2099-01-01 08:00:00',
  memberId: '9007199254740993',
  nickname: '微信用户',
};

const profileVO = {
  memberId: '7',
  nickname: '资料昵称',
  avatarKey: 'https://oss.example.com/a.png',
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

  it('refreshSession 过期静默重登换新令牌', async () => {
    const { calls } = stubUni('CODE-2', {
      code: 200,
      msg: '登录成功',
      data: { ...loginVO, token: 't-2' },
    });
    tokenStorage.set({ token: 'old', expiresAt: Date.now() - 1000, memberId: '1', nickname: 'n' });
    const store = useMemberStore();
    await store.refreshSession();
    expect(calls.login).toBe(1);
    expect(store.session?.token).toBe('t-2');
    expect(store.isAuthenticated).toBe(true);
  });

  it('refreshSession 有效会话与从未登录都不触发重登', async () => {
    const { calls } = stubUni('CODE-2', { code: 200, msg: '登录成功', data: loginVO });
    const store = useMemberStore();
    await store.refreshSession();
    expect(calls.login).toBe(0);
    tokenStorage.set({ token: 'ok', expiresAt: Date.now() + 60000, memberId: '1', nickname: 'n' });
    await store.refreshSession();
    expect(calls.login).toBe(0);
  });

  it('refreshSession 重登失败回 guest', async () => {
    stubUni('CODE-2', { code: 201001, msg: '微信登录失败，请重试', data: null });
    tokenStorage.set({ token: 'old', expiresAt: Date.now() - 1000, memberId: '1', nickname: 'n' });
    const store = useMemberStore();
    await store.refreshSession();
    expect(store.session).toBeNull();
    expect(store.isAuthenticated).toBe(false);
  });

  it('seedDemo 落演示会话且昵称自带标注', () => {
    stubUni('CODE-1', { code: 200, msg: '登录成功', data: loginVO });
    const store = useMemberStore();
    store.seedDemo();
    expect(store.isAuthenticated).toBe(true);
    expect(store.session?.nickname).toBe('演示会员');
    expect(tokenStorage.get()?.token).toBe('demo-token');
  });

  it('会话 getter 随 storage 外部写入失效更新（防 computed 缓存回归）', () => {
    stubUni('CODE-1', { code: 200, msg: '登录成功', data: loginVO });
    const store = useMemberStore();
    expect(store.session).toBeNull();
    tokenStorage.set({
      token: 'ext',
      expiresAt: Date.now() + 60000,
      memberId: '7',
      nickname: '外部',
    });
    expect(store.session?.token).toBe('ext');
    expect(store.isAuthenticated).toBe(true);
    tokenStorage.clear();
    expect(store.session).toBeNull();
    expect(store.isAuthenticated).toBe(false);
  });

  it('syncNickname 同步会话昵称且不动令牌', () => {
    stubUni('CODE-1', { code: 200, msg: '登录成功', data: loginVO });
    const store = useMemberStore();
    tokenStorage.set({
      token: 't-1',
      expiresAt: Date.now() + 60000,
      memberId: '7',
      nickname: '旧',
    });
    store.syncNickname('新昵称');
    expect(store.session?.nickname).toBe('新昵称');
    expect(store.session?.token).toBe('t-1');
  });

  it('loadProfile guest 态清空资料', async () => {
    stubUni('CODE-1', { code: 200, msg: '登录成功', data: loginVO });
    const store = useMemberStore();
    await store.loadProfile();
    expect(store.profile).toBeNull();
  });

  it('loadProfile 登录态拉取资料', async () => {
    stubUni('CODE-1', { code: 200, msg: '登录成功', data: loginVO });
    const store = useMemberStore();
    tokenStorage.set({
      token: 't-1',
      expiresAt: Date.now() + 60000,
      memberId: '7',
      nickname: '旧',
    });
    await store.loadProfile();
    expect(store.profile?.avatarKey).toBe('https://oss.example.com/a.png');
  });

  it('login 成功刷新资料防串显', async () => {
    stubUni('CODE-1', { code: 200, msg: '登录成功', data: loginVO });
    const store = useMemberStore();
    await store.login();
    expect(store.profile?.nickname).toBe('资料昵称');
  });

  it('logout 清空资料防头像残留', async () => {
    stubUni('CODE-1', { code: 200, msg: '登录成功', data: loginVO });
    const store = useMemberStore();
    await store.login();
    expect(store.profile).not.toBeNull();
    await store.logout();
    expect(store.profile).toBeNull();
  });
});
