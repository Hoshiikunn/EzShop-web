import { defineStore } from 'pinia';
import { memberApi } from '@/api/member';
import { tokenStorage, type StoredSession } from '@/utils/token-storage';
import { parseGmt8 } from '@/utils/time';

function wxLoginCode(): Promise<string> {
  return new Promise((resolve, reject) => {
    uni.login({
      provider: 'weixin',
      success: (res) =>
        res.code ? resolve(res.code) : reject(new Error('微信登录凭证获取失败，请重试')),
      fail: () => reject(new Error('微信登录凭证获取失败，请重试')),
    });
  });
}

export const useMemberStore = defineStore('member', {
  state: () => ({
    session: tokenStorage.get() as StoredSession | null,
    loggingIn: false,
    loginError: '',
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.session && state.session.expiresAt > Date.now()),
  },
  actions: {
    async login() {
      if (this.loggingIn) {
        return;
      }

      this.loggingIn = true;
      this.loginError = '';

      try {
        const code = await wxLoginCode();
        const vo = await memberApi.login(code);
        const expiresAt = parseGmt8(vo.expiresAt);
        if (!expiresAt) {
          throw new Error('登录响应缺少有效过期时间');
        }

        const session: StoredSession = {
          token: vo.token,
          expiresAt,
          memberId: vo.memberId,
          nickname: vo.nickname,
        };
        tokenStorage.set(session);
        this.session = session;
      } catch (error) {
        this.loginError = error instanceof Error ? error.message : '登录失败，请重试';
        throw error;
      } finally {
        this.loggingIn = false;
      }
    },
    async logout() {
      try {
        await memberApi.logout();
      } finally {
        this.clear();
      }
    },
    clear() {
      tokenStorage.clear();
      this.session = null;
      this.loginError = '';
    },
    clearExpired() {
      if (this.session && this.session.expiresAt <= Date.now()) {
        this.clear();
      }
    },
  },
});
