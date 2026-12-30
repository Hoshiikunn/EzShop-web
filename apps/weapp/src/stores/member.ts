import { defineStore } from 'pinia';
import { memberApi } from '@/api/member';
import { silentRelogin } from '@/utils/request';
import { tokenStorage, type StoredSession } from '@/utils/token-storage';
import type { AppMemberProfileVO } from '@/types/api';
import { parseGmt8 } from '@/utils/time';
import { wxLoginCode } from '@/utils/wx-login';

export const useMemberStore = defineStore('member', {
  state: () => ({
    loggingIn: false,
    loginError: '',
    profile: null as AppMemberProfileVO | null,
  }),
  getters: {
    // 会话以 storage 为唯一事实源：401 静默重登换令牌后无需同步 state
    session: () => tokenStorage.get(),
    isAuthenticated: () => {
      const session = tokenStorage.get();
      return Boolean(session && session.expiresAt > Date.now());
    },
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
        try {
          await this.loadProfile();
        } catch {
          // 资料拉取失败不阻断登录，回页 onShow 重试并提示
        }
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
        this.profile = null;
      }
    },
    clear() {
      tokenStorage.clear();
      this.loginError = '';
      this.profile = null;
    },
    /** 拉取会员资料；guest 态清空，防跨会话头像/昵称残留 */
    async loadProfile() {
      if (!this.isAuthenticated) {
        this.profile = null;
        return;
      }
      this.profile = await memberApi.profile();
    },
    /** 改昵称成功后同步会话昵称，保持头部带与资料一致 */
    syncNickname(nickname: string) {
      const session = tokenStorage.get();
      if (session) {
        tokenStorage.set({ ...session, nickname });
      }
    },
    /** 启动/回页时：会话过期则静默重登，失败才回 guest；从未登录不打扰 */
    async refreshSession() {
      const session = tokenStorage.get();
      if (!session || session.expiresAt > Date.now()) {
        return;
      }
      await silentRelogin();
    },
    /** 仅 DEV + H5 预览登录态用的假会话，昵称自带「演示」标注，不请求后端 */
    seedDemo() {
      const session: StoredSession = {
        token: 'demo-token',
        expiresAt: Date.now() + 8 * 3600 * 1000,
        memberId: '1000000000000000001',
        nickname: '演示会员',
      };
      tokenStorage.set(session);
    },
  },
});
