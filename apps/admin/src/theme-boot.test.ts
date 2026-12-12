import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// index.html 中应用挂载前执行的外观预加载脚本
const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
const bootScript = html.match(/<script>\s*([\s\S]*?)<\/script>/)?.[1] ?? '';

function stubMatchMedia(systemDark: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(prefers-color-scheme: dark)' && systemDark,
  }));
}

describe('theme boot script', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('读取到 index.html 中的预加载脚本', () => {
    expect(bootScript).toContain("localStorage.getItem('ezshop.admin.theme')");
  });

  // Given 用户没有手动选择过外观，系统为深色
  // When 页面开始加载
  // Then 应用挂载前 html 已带上 dark 类
  it('未手动选择时跟随系统外观', () => {
    stubMatchMedia(true);

    new Function(bootScript)();

    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('系统为浅色且未手动选择时保持浅色', () => {
    stubMatchMedia(false);

    new Function(bootScript)();

    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  // Given 用户手动选择了浅色，系统为深色
  // When 页面开始加载
  // Then 仍使用浅色
  it('手动选择优先于系统外观', () => {
    localStorage.setItem('ezshop.admin.theme', 'light');
    stubMatchMedia(true);

    new Function(bootScript)();

    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('手动选择深色时即使系统为浅色也使用深色', () => {
    localStorage.setItem('ezshop.admin.theme', 'dark');
    stubMatchMedia(false);

    new Function(bootScript)();

    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});
