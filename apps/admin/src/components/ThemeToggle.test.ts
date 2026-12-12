import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import ElementPlus from 'element-plus';
import ThemeToggle from '@/components/ThemeToggle.vue';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = '';
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  setActivePinia(createPinia());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ThemeToggle', () => {
  // Given 当前为浅色外观
  // When 点击外观切换按钮
  // Then 页面切换为深色，按钮提示变为切换到浅色
  it('浅色外观下点击后切换到深色', async () => {
    const wrapper = mount(ThemeToggle, {
      global: {
        plugins: [ElementPlus],
      },
    });
    const button = wrapper.find('button');

    expect(button.attributes('aria-label')).toBe('切换到深色模式');
    expect(wrapper.find('svg.lucide-moon').exists()).toBe(true);

    await button.trigger('click');

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('ezshop.admin.theme')).toBe('dark');
    expect(button.attributes('aria-label')).toBe('切换到浅色模式');
    expect(wrapper.find('svg.lucide-sun').exists()).toBe(true);
  });

  // Given 用户之前手动选择了深色
  // When 点击外观切换按钮
  // Then 页面切换为浅色，并保存新的选择
  it('深色外观下点击后切换到浅色', async () => {
    localStorage.setItem('ezshop.admin.theme', 'dark');
    const wrapper = mount(ThemeToggle, {
      global: {
        plugins: [ElementPlus],
      },
    });

    await wrapper.find('button').trigger('click');

    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('ezshop.admin.theme')).toBe('light');
  });
});
