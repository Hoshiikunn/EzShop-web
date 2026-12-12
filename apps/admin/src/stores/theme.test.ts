import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useThemeStore } from '@/stores/theme';

const DARK_QUERY = '(prefers-color-scheme: dark)';

type SystemListener = (event: { matches: boolean }) => void;

let systemDark = false;
const systemListeners = new Set<SystemListener>();

beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = '';
  systemDark = false;
  systemListeners.clear();
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === DARK_QUERY && systemDark,
    addEventListener: (_type: string, listener: SystemListener) => {
      systemListeners.add(listener);
    },
    removeEventListener: (_type: string, listener: SystemListener) => {
      systemListeners.delete(listener);
    },
  }));
  setActivePinia(createPinia());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function changeSystemDark(dark: boolean) {
  systemDark = dark;

  for (const listener of systemListeners) {
    listener({ matches: dark });
  }
}

describe('theme store', () => {
  // Given 用户没有手动选择过外观，系统为浅色
  // When 初始化外观
  // Then 页面保持浅色
  it('默认跟随系统的浅色外观', () => {
    const store = useThemeStore();

    store.init();

    expect(store.isDark).toBe(false);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  // Given 用户没有手动选择过外观，系统为深色
  // When 初始化外观
  // Then 页面使用深色
  it('系统为深色时默认使用深色外观', () => {
    systemDark = true;
    const store = useThemeStore();

    store.init();

    expect(store.isDark).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  // Given 用户没有手动选择过外观
  // When 系统外观切换为深色
  // Then 页面同步切换为深色
  it('未手动选择时跟随系统外观变化', () => {
    const store = useThemeStore();

    store.init();
    changeSystemDark(true);

    expect(store.isDark).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  // Given 系统为深色
  // When 用户手动切换为浅色
  // Then 保存该选择并立即套用浅色
  it('手动切换后保存选择并覆盖系统外观', () => {
    systemDark = true;
    const store = useThemeStore();

    store.init();
    store.toggle();

    expect(store.isDark).toBe(false);
    expect(localStorage.getItem('ezshop.admin.theme')).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  // Given 用户已手动选择浅色
  // When 系统外观再次变化
  // Then 保持用户选择的外观
  it('手动选择后不再跟随系统外观变化', () => {
    systemDark = true;
    const store = useThemeStore();

    store.init();
    store.toggle();
    changeSystemDark(false);
    changeSystemDark(true);

    expect(store.isDark).toBe(false);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  // Given 用户之前手动选择了深色，当前系统为浅色
  // When 重新打开页面
  // Then 恢复为深色外观
  it('重新打开页面时恢复手动选择的外观', () => {
    localStorage.setItem('ezshop.admin.theme', 'dark');
    const store = useThemeStore();

    store.init();

    expect(store.isDark).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});
