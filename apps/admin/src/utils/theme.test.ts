import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  THEME_SWITCH_MS,
  applyThemeDark,
  readSystemDark,
  subscribeSystemDark,
  switchThemeDark,
} from '@/utils/theme';

function stubMatchMedia(matches: Record<string, boolean>) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: matches[query] ?? false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

// jsdom 没有实现视图过渡，按需模拟：只记录回调，由测试决定何时执行
function stubViewTransition() {
  const callbacks: Array<() => Promise<void>> = [];
  const startViewTransition = vi.fn((callback: () => Promise<void>) => {
    callbacks.push(callback);

    return { finished: Promise.resolve() } as ViewTransition;
  });

  Object.defineProperty(document, 'startViewTransition', {
    value: startViewTransition,
    configurable: true,
    writable: true,
  });

  return { callbacks, startViewTransition };
}

describe('theme utils', () => {
  beforeEach(() => {
    document.documentElement.className = '';
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    Object.defineProperty(document, 'startViewTransition', {
      value: undefined,
      configurable: true,
      writable: true,
    });
  });

  it('applyThemeDark 直接套用外观并清除过渡状态', () => {
    document.documentElement.classList.add('theme-switching');

    applyThemeDark(true);

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.classList.contains('theme-switching')).toBe(false);

    applyThemeDark(false);

    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  // Given 浏览器不支持视图过渡
  // When 手动切换外观
  // Then 立即套用新外观，并在颜色过渡完整结束后才移除过渡类
  it('不支持视图过渡时使用 CSS 颜色过渡', async () => {
    stubMatchMedia({ '(prefers-color-scheme: dark)': false });
    const root = document.documentElement;
    const apply = vi.fn();

    const switching = switchThemeDark(true, apply);

    expect(root.classList.contains('dark')).toBe(true);
    expect(root.classList.contains('theme-switching')).toBe(true);
    expect(apply).toHaveBeenCalledTimes(1);

    await switching;

    vi.advanceTimersByTime(THEME_SWITCH_MS);

    expect(root.classList.contains('theme-switching')).toBe(true);

    vi.advanceTimersByTime(THEME_SWITCH_MS);

    expect(root.classList.contains('theme-switching')).toBe(false);
  });

  // Given 浏览器支持视图过渡
  // When 手动切换外观
  // Then 新外观在过渡回调执行时才套用，由浏览器完成画面过渡，不挂载过渡类
  it('支持视图过渡时在过渡回调中套用新外观', async () => {
    stubMatchMedia({ '(prefers-color-scheme: dark)': false });
    const root = document.documentElement;
    const apply = vi.fn();
    const { callbacks, startViewTransition } = stubViewTransition();

    await switchThemeDark(true, apply);

    expect(startViewTransition).toHaveBeenCalledTimes(1);
    expect(apply).not.toHaveBeenCalled();
    expect(root.classList.contains('dark')).toBe(false);

    await callbacks[0]();

    expect(apply).toHaveBeenCalledTimes(1);
    expect(root.classList.contains('dark')).toBe(true);
    expect(root.classList.contains('theme-switching')).toBe(false);
  });

  it('系统开启减少动态效果时直接切换，不做过渡', async () => {
    stubMatchMedia({ '(prefers-reduced-motion: reduce)': true });
    const apply = vi.fn();

    await switchThemeDark(true, apply);

    expect(apply).toHaveBeenCalledTimes(1);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.classList.contains('theme-switching')).toBe(false);
  });

  it('浏览器不支持 matchMedia 时按浅色处理且不报错', async () => {
    vi.stubGlobal('matchMedia', undefined);
    const listener = vi.fn();

    expect(readSystemDark()).toBe(false);
    expect(() => subscribeSystemDark(listener)()).not.toThrow();
    await expect(switchThemeDark(true, () => {})).resolves.toBeUndefined();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});
