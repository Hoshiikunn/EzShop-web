export interface StoredSession {
  token: string;
  expiresAt: number;
  memberId: string;
  nickname: string;
}

const SESSION_KEY = 'ezshop.weapp.session';

export const tokenStorage = {
  get(): StoredSession | null {
    try {
      const raw = uni.getStorageSync(SESSION_KEY);
      if (!raw || typeof raw !== 'string') {
        return null;
      }

      const parsed = JSON.parse(raw) as Partial<StoredSession>;
      if (
        typeof parsed.token !== 'string' ||
        typeof parsed.expiresAt !== 'number' ||
        typeof parsed.memberId !== 'string' ||
        typeof parsed.nickname !== 'string'
      ) {
        return null;
      }

      return {
        token: parsed.token,
        expiresAt: parsed.expiresAt,
        memberId: parsed.memberId,
        nickname: parsed.nickname,
      };
    } catch {
      return null;
    }
  },
  set(session: StoredSession): void {
    uni.setStorageSync(SESSION_KEY, JSON.stringify(session));
  },
  clear(): void {
    uni.removeStorageSync(SESSION_KEY);
  },
  getToken(): string | null {
    return this.get()?.token ?? null;
  },
};
