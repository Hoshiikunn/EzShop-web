import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import ElementPlus, { ElRadioGroup } from 'element-plus';
import { usePermissionStore } from '@/stores/permissions';

const { addMock, roleListMock } = vi.hoisted(() => ({
  addMock: vi.fn(),
  roleListMock: vi.fn(),
}));

vi.mock('@/api/sys-user', () => ({
  sysUserApi: {
    add: addMock,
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
  const { default: CreateUserDrawer } = await import('@/components/CreateUserDrawer.vue');

  return mount(CreateUserDrawer, {
    props: { modelValue: true },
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
  roleListMock.mockResolvedValue([]);
  addMock.mockResolvedValue({ username: 'hoshi', initPassword: 'init-pass' });
});

// 创建用户抽屉行为定义
// 头像归员工自助（后端#228 决策 / #230 DTO 移除 avatarKey）：抽屉不再提供头像选择器
describe('CreateUserDrawer', () => {
  // Given 头像归员工自助
  // When 打开创建用户抽屉
  // Then 不渲染头像选择器
  it('不渲染头像选择器', async () => {
    const wrapper = await mountDrawer();
    await flushPromises();

    expect(wrapper.text()).not.toContain('头像');
  });

  // Given 填写必填字段
  // When 提交创建
  // Then payload 不含 avatarKey
  it('提交 payload 不含 avatarKey', async () => {
    const wrapper = await mountDrawer();
    await flushPromises();

    await wrapper.find('input[placeholder="请输入用户名"]').setValue('hoshi');
    await wrapper.find('input[placeholder="请输入真实姓名"]').setValue('星井');
    wrapper.findComponent(ElRadioGroup).vm.$emit('update:modelValue', 1);
    await flushPromises();

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(addMock).toHaveBeenCalledTimes(1);
    const payload = addMock.mock.calls[0][0];
    expect(payload).not.toHaveProperty('avatarKey');
    expect(payload.username).toBe('hoshi');
  });
});
