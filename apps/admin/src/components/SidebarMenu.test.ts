import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import SidebarMenu from '@/components/SidebarMenu.vue';
import type { SidebarMenuItem } from '@/utils/dynamic-routes';

const items: SidebarMenuItem[] = [
  { id: '1', menuName: '用户管理', path: '/users', children: [] },
  {
    id: '2',
    menuName: '定时任务',
    path: 'http://127.0.0.1:8080/xxl-job-admin',
    external: true,
    children: [],
  },
];

async function mountMenu(activePath = '/users') {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:pathMatch(.*)*', component: { template: '<div />' } }],
  });
  await router.push(activePath);
  await router.isReady();

  return mount(SidebarMenu, {
    props: { items, activePath, expandedIds: new Set<string>() },
    global: { plugins: [router] },
  });
}

describe('SidebarMenu', () => {
  // Given 侧边栏包含外部菜单
  // When 渲染菜单
  // Then 外部节点为新标签链接，带外链图标与提示，不参与高亮
  it('外部菜单渲染为新标签链接', async () => {
    const wrapper = await mountMenu();
    const link = wrapper.find('a.sidebar-link-external');

    expect(link.exists()).toBe(true);
    expect(link.attributes('href')).toBe('http://127.0.0.1:8080/xxl-job-admin');
    expect(link.attributes('target')).toBe('_blank');
    expect(link.attributes('rel')).toContain('noopener');
    expect(link.attributes('title')).toBe('在新标签页打开');
    expect(link.find('svg.lucide-external-link').exists()).toBe(true);
    expect(link.text()).toContain('定时任务');
    expect(link.classes()).not.toContain('active');
    expect(link.attributes('aria-current')).toBeUndefined();
  });

  // Given 当前路由命中内部菜单
  // When 渲染菜单
  // Then 内部节点仍为路由链接并正常高亮
  it('内部菜单仍渲染路由链接并高亮', async () => {
    const wrapper = await mountMenu();
    const link = wrapper.find('a.sidebar-link:not(.sidebar-link-external)');

    expect(link.exists()).toBe(true);
    expect(link.attributes('href')).toBe('/users');
    expect(link.attributes('target')).toBeUndefined();
    expect(link.classes()).toContain('active');
    expect(link.attributes('aria-current')).toBe('page');
    expect(link.find('svg.lucide-external-link').exists()).toBe(false);
  });
});
