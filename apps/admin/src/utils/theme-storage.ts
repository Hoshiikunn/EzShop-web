export type ThemePreference = 'light' | 'dark';

// 与 index.html 中应用挂载前的外观预加载脚本共用同一个键
const THEME_KEY = 'ezshop.admin.theme';

function isThemePreference(value: string | null): value is ThemePreference {
  return value === 'light' || value === 'dark';
}

export const themeStorage = {
  /** 用户手动选择的外观，未选择过时返回 null（跟随系统） */
  getPreference(): ThemePreference | null {
    try {
      const value = localStorage.getItem(THEME_KEY);

      return isThemePreference(value) ? value : null;
    } catch {
      return null;
    }
  },
  setPreference(preference: ThemePreference): void {
    try {
      localStorage.setItem(THEME_KEY, preference);
    } catch {
      // 浏览器禁用本地存储时仍可切换外观，只是刷新后不再保留
    }
  },
};
