import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import ElementPlus from 'element-plus';
import { usePermissionStore } from '@/stores/permissions';
import type { UserPageItem } from '@/types/api';

const { pageMock, infoMock, resetPasswordMock } = vi.hoisted(() => ({
  pageMock: vi.fn(),
  infoMock: vi.fn(),
  resetPasswordMock: vi.fn(),
}));

vi.mock('@/api/sys-user', () => ({
  sysUserApi: {
    page: pageMock,
    info: infoMock,
    resetPassword: resetPasswordMock,
    add: vi.fn(),
    update: vi.fn(),
    status: vi.fn(),
    delete: vi.fn(),
    batchDelete: vi.fn(),
  },
}));

vi.mock('@/api/sys-role', () => ({
  sysRoleApi: {
    list: vi.fn().mockResolvedValue([]),
  },
}));

// 仅拦截 ElMessage / ElMessageBox 用于断言，组件保持真实实现
vi.mock('element-plus', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ElMessage: {
    error: vi.fn(),
    info: vi.fn(),
    success: vi.fn(),
    warning: vi.fn(),
  },
  ElMessageBox: {
    confirm: vi.fn(),
  },
}));

const userRecord: UserPageItem = {
  id: '1',
  username: 'hoshi',
  realName: '星井',
  status: 1,
  isSuperAdmin: 0,
  createTime: '2026-12-01 10:00:00',
};

let pinia: ReturnType<typeof createPinia>;

async function mountView() {
  const { default: UsersView } = await import('@/views/UsersView.vue');

  return mount(UsersView, {
    global: {
      plugins: [pinia, ElementPlus],
    },
  });
}

async function openDetail(wrapper: Awaited<ReturnType<typeof mountView>>) {
  await flushPromises();
  await wrapper.find('.el-table__row').trigger('click');
  await flushPromises();
}

beforeEach(() => {
  vi.clearAllMocks();
  document.body.innerHTML = '';
  pinia = createPinia();
  setActivePinia(pinia);
  usePermissionStore().permissions = new Set(['sys:user:query', 'sys:user:info']);
  pageMock.mockResolvedValue({
    records: [userRecord],
    total: 1,
    size: 10,
    current: 1,
    pages: 1,
  });
  infoMock.mockResolvedValue({ ...userRecord, roles: [] });
});

// 用户管理页面行为定义
// 后端契约：重置密码权限标识为 sys:user:reset:password（Hoshiikunn/EzShop SysUserController）
describe('用户管理页面', () => {
  describe('重置密码按钮权限', () => {
    // Given 角色持有后端冒号串权限 sys:user:reset:password
    // When 打开用户详情抽屉
    // Then 重置密码按钮可见
    it('冒号权限标识下重置密码按钮可见', async () => {
      usePermissionStore().permissions.add('sys:user:reset:password');
      const wrapper = await mountView();
      await openDetail(wrapper);

      expect(infoMock).toHaveBeenCalledWith('1');
      expect(wrapper.find('.reset-password-action').exists()).toBe(true);
    });

    // Given 角色只持有旧的连字符串权限 sys:user:reset-password
    // When 打开用户详情抽屉
    // Then 重置密码按钮不可见（与后端授权口径一致）
    it('连字符权限标识不再命中重置密码按钮', async () => {
      usePermissionStore().permissions.add('sys:user:reset-password');
      const wrapper = await mountView();
      await openDetail(wrapper);

      expect(wrapper.find('.reset-password-action').exists()).toBe(false);
    });
  });
});
