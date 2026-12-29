import { ref } from 'vue';

export interface StoredSession {
  token: string;
  expiresAt: number;
  memberId: string;
  nickname: string;
}

const SESSION_KEY = 'ezshop.weapp.session';

// 响应式镜像：Pinia getters 有 computed 缓存，纯读 storage 无响应式依赖会永不失效；
// 读写经此 ref 触发失效。变更检查避免 getter 内赋值自激循环。
const current = ref<StoredSession | null>(null);

function read(): StoredSession | null {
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
}

export const tokenStorage = {
  get(): StoredSession | null {
    const parsed = read();
    if (JSON.stringify(parsed) !== JSON.stringify(current.value)) {
      current.value = parsed;
    }
    return parsed;
  },
  set(session: StoredSession): void {
    uni.setStorageSync(SESSION_KEY, JSON.stringify(session));
    current.value = session;
  },
  clear(): void {
    uni.removeStorageSync(SESSION_KEY);
    current.value = null;
  },
  getToken(): string | null {
    return this.get()?.token ?? null;
  },
};
