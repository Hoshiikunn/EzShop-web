import { beforeEach, describe, expect, it } from 'vitest';
import { themeStorage } from '@/utils/theme-storage';

describe('themeStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('未手动选择过外观时不返回偏好', () => {
    expect(themeStorage.getPreference()).toBeNull();
  });

  it('保存并读取手动选择的外观', () => {
    themeStorage.setPreference('dark');

    expect(localStorage.getItem('ezshop.admin.theme')).toBe('dark');
    expect(themeStorage.getPreference()).toBe('dark');
  });

  it('忽略无效的已存值', () => {
    localStorage.setItem('ezshop.admin.theme', 'blue');

    expect(themeStorage.getPreference()).toBeNull();
  });
});
