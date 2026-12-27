import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import ElementPlus from 'element-plus';
import { usePermissionStore } from '@/stores/permissions';

const { infoMock, updateMock, roleListMock } = vi.hoisted(() => ({
  infoMock: vi.fn(),
  updateMock: vi.fn(),
  roleListMock: vi.fn(),
}));

vi.mock('@/api/sys-user', () => ({
  sysUserApi: {
    info: infoMock,
    update: updateMock,
  },
}));

vi.mock('@/api/sys-role', () => ({
  sysRoleApi: {
    list: roleListMock,
  },
}));

// 仅拦截 ElMessage 用于断言，组件保持真实实现
vi.mock('element-plus', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ElMessage: {
    error: vi.fn(),
    info: vi.fn(),
    success: vi.fn(),
    warning: vi.fn(),
  },
}));

let pinia: ReturnType<typeof createPinia>;

async function mountDrawer() {
  const { default: EditUserDrawer } = await import('@/components/EditUserDrawer.vue');

  return mount(EditUserDrawer, {
    props: { modelValue: true, userId: '1' },
    global: {
      plugins: [pinia, ElementPlus],
    },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  pinia = createPinia();
  setActivePinia(pinia);
  usePermissionStore().permissions = new Set(['sys:role:list']);
  infoMock.mockResolvedValue({
    id: '1',
    username: 'hoshi',
    realName: '星井',
    gender: 1,
    avatarKey: 'https://oss.example.com/avatar/1.png',
    mobile: '',
    email: '',
    roles: [],
  });
  roleListMock.mockResolvedValue([]);
  updateMock.mockResolvedValue(null);
});

// 编辑用户抽屉行为定义
// 头像归员工自助（后端#228 决策 / #230 DTO 移除 avatarKey）：抽屉不再提供头像选择器
describe('EditUserDrawer', () => {
  // Given 详情 VO 仍返回头像签名 URL（仅展示用）
  // When 打开编辑用户抽屉
  // Then 不渲染头像选择器
  it('不渲染头像选择器', async () => {
    const wrapper = await mountDrawer();
    await flushPromises();

    expect(wrapper.text()).not.toContain('头像');
  });

  // Given 回填完成
  // When 提交编辑
  // Then payload 不含 avatarKey（头像写入仅留个人中心一条路）
  it('提交 payload 不含 avatarKey', async () => {
    const wrapper = await mountDrawer();
    await flushPromises();

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(updateMock).toHaveBeenCalledTimes(1);
    const payload = updateMock.mock.calls[0][0];
    expect(payload).not.toHaveProperty('avatarKey');
    expect(payload.id).toBe('1');
  });
});
