import { describe, expect, it } from 'vitest';
import type { MenuTreeNode } from '@/types/api';
import { buildMenuRoutes, buildSidebarTree, collectActiveMenuIds } from '@/utils/dynamic-routes';

function node(overrides: Partial<MenuTreeNode>): MenuTreeNode {
  return {
    id: '1',
    pid: '0',
    menuName: '节点',
    menuType: 'C',
    visible: 1,
    children: [],
    ...overrides,
  };
}

describe('动态菜单路由', () => {
  // Given 菜单树包含外部菜单（openStyle=1）
  // When 构建动态路由
  // Then 外部菜单不注册路由，内部菜单正常注册
  it('外部菜单不注册路由', () => {
    const routes = buildMenuRoutes([
      node({
        id: '9',
        menuName: '定时任务',
        path: 'http://127.0.0.1:8080/xxl-job-admin',
        openStyle: 1,
      }),
      node({ id: '2', menuName: '用户管理', path: 'users', component: 'UsersView' }),
    ]);

    expect(routes).toHaveLength(1);
    expect(routes[0].path).toBe('/users');
    expect(routes[0].name).toBe('menu-2');
  });

  // Given 目录嵌套内部菜单与外部菜单
  // When 构建动态路由
  // Then 仅内部子菜单按父级路径注册
  it('目录递归时外部子菜单同样跳过', () => {
    const routes = buildMenuRoutes([
      node({
        id: '10',
        menuName: '系统管理',
        menuType: 'M',
        path: 'system',
        children: [
          node({ id: '11', menuName: '角色管理', path: 'roles' }),
          node({
            id: '12',
            menuName: '定时任务',
            path: 'https://example.com/console',
            openStyle: 1,
          }),
        ],
      }),
    ]);

    expect(routes.map((route) => route.path)).toEqual(['/system/roles']);
  });
});

describe('侧边栏树', () => {
  // Given 外部菜单挂在目录下
  // When 构建侧边栏树
  // Then 外部节点保留完整 URL，不拼接父级路径，并标记 external
  it('外部菜单保留完整 URL 且不拼接父级路径', () => {
    const tree = buildSidebarTree([
      node({
        id: '10',
        menuName: '系统管理',
        menuType: 'M',
        path: 'system',
        children: [
          node({
            id: '12',
            menuName: '定时任务',
            path: 'https://example.com/console',
            openStyle: 1,
          }),
        ],
      }),
    ]);

    expect(tree).toHaveLength(1);
    const child = tree[0].children[0];
    expect(child.path).toBe('https://example.com/console');
    expect(child.external).toBe(true);
  });

  // Given 内部菜单挂在目录下
  // When 构建侧边栏树
  // Then 沿用父级路径拼接，external 为 false
  it('内部菜单沿用父级路径拼接', () => {
    const tree = buildSidebarTree([
      node({
        id: '10',
        menuName: '系统管理',
        menuType: 'M',
        path: 'system',
        children: [node({ id: '11', menuName: '角色管理', path: 'roles' })],
      }),
    ]);

    const child = tree[0].children[0];
    expect(child.path).toBe('/system/roles');
    expect(child.external).toBe(false);
  });

  // Given 隐藏菜单、权限节点与无路径外部菜单
  // When 构建侧边栏树
  // Then 均不进入侧边栏
  it('隐藏菜单、权限节点与无路径外部菜单不进侧边栏', () => {
    const tree = buildSidebarTree([
      node({ id: '2', menuName: '隐藏菜单', path: 'hidden', visible: 0 }),
      node({ id: '3', menuName: '权限点', menuType: 'F', perms: 'sys:user:add' }),
      node({ id: '4', menuName: '空外链', path: '  ', openStyle: 1 }),
    ]);

    expect(tree).toEqual([]);
  });
});

describe('当前菜单高亮', () => {
  // Given 侧边栏同时包含内部与外部菜单
  // When 按当前路由收集高亮节点
  // Then 仅内部菜单参与高亮，外部菜单永不命中
  it('外部菜单不参与路由高亮', () => {
    const tree = buildSidebarTree([
      node({ id: '2', menuName: '用户管理', path: 'users' }),
      node({
        id: '9',
        menuName: '定时任务',
        path: 'https://example.com/console',
        openStyle: 1,
      }),
    ]);

    expect(collectActiveMenuIds(tree, '/users')).toEqual(['2']);
    expect(collectActiveMenuIds(tree, '/')).toEqual([]);
  });
});
