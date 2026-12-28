import { tokenStorage, type StoredSession } from '@/utils/token-storage';

const SESSION_KEY = 'ezshop.weapp.session';

function stubStorage() {
  const map = new Map<string, string>();
  vi.stubGlobal('uni', {
    getStorageSync: (key: string) => map.get(key) ?? '',
    setStorageSync: (key: string, value: string) => map.set(key, value),
    removeStorageSync: (key: string) => map.delete(key),
  });
  return map;
}

const session: StoredSession = {
  token: 'token-1',
  expiresAt: Date.UTC(2026, 11, 28, 12, 0, 0),
  memberId: '9007199254740993',
  nickname: '微信用户',
};

describe('tokenStorage', () => {
  beforeEach(() => {
    stubStorage();
  });

  it('写入后可完整读回', () => {
    tokenStorage.set(session);
    expect(tokenStorage.get()).toEqual(session);
    expect(tokenStorage.getToken()).toBe('token-1');
  });

  it('clear 后读回 null', () => {
    tokenStorage.set(session);
    tokenStorage.clear();
    expect(tokenStorage.get()).toBeNull();
    expect(tokenStorage.getToken()).toBeNull();
  });

  it('损坏或缺字段的存储读回 null', () => {
    const map = stubStorage();
    map.set(SESSION_KEY, '{bad json');
    expect(tokenStorage.get()).toBeNull();
    map.set(SESSION_KEY, JSON.stringify({ token: 'x' }));
    expect(tokenStorage.get()).toBeNull();
  });
});
