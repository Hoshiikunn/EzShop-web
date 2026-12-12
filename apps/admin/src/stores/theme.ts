import { defineStore } from 'pinia';
import { themeStorage } from '@/utils/theme-storage';
import type { ThemePreference } from '@/utils/theme-storage';
import {
  applyThemeDark,
  readSystemDark,
  subscribeSystemDark,
  switchThemeDark,
} from '@/utils/theme';

let unsubscribeSystem: (() => void) | null = null;

export const useThemeStore = defineStore('theme', {
  state: () => ({
    /** 用户手动选择的外观，null 表示跟随系统 */
    preference: themeStorage.getPreference() as ThemePreference | null,
    systemDark: readSystemDark(),
  }),
  getters: {
    isDark: (state) => (state.preference ? state.preference === 'dark' : state.systemDark),
  },
  actions: {
    init() {
      applyThemeDark(this.isDark);

      // 重复调用时先取消旧订阅，避免累积监听器
      unsubscribeSystem?.();
      unsubscribeSystem = subscribeSystemDark((systemDark) => {
        this.systemDark = systemDark;

        if (!this.preference) {
          applyThemeDark(systemDark);
        }
      });
    },
    toggle() {
      const isDark = !this.isDark;

      themeStorage.setPreference(isDark ? 'dark' : 'light');

      return switchThemeDark(isDark, () => {
        this.preference = isDark ? 'dark' : 'light';
      });
    },
  },
});
