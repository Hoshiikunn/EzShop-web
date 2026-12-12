import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { applyThemeDark, readSystemDark, subscribeSystemDark } from '@/utils/theme';

describe('theme utils', () => {
  beforeEach(() => {
    document.documentElement.className = '';
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('applyThemeDark 套用指定的外观', () => {
    applyThemeDark(true);

    expect(document.documentElement.classList.contains('dark')).toBe(true);

    applyThemeDark(false);

    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('浏览器不支持 matchMedia 时按浅色处理且不报错', () => {
    vi.stubGlobal('matchMedia', undefined);
    const listener = vi.fn();

    expect(readSystemDark()).toBe(false);
    expect(() => subscribeSystemDark(listener)()).not.toThrow();
  });
});
