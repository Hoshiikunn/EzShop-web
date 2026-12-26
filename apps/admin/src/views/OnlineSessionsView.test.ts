import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import ElementPlus, { ElMessage } from 'element-plus';
import { usePermissionStore } from '@/stores/permissions';
import { useProfileStore } from '@/stores/profile';
import type { OnlineUserItem, ProfileInfo } from '@/types/api';

const { listMock, kickMock, confirmMock } = vi.hoisted(() => ({
  listMock: vi.fn(),
  kickMock: vi.fn(),
  confirmMock: vi.fn(),
}));

vi.mock('@/api/sys-online', () => ({
  sysOnlineApi: {
    list: listMock,
    kick: kickMock,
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
    confirm: confirmMock,
  },
}));

const onlineFixture: OnlineUserItem[] = [
  {
    userId: '1',
    username: 'admin',
    realName: '星井',
    lastLoginIp: '127.0.0.1',
    lastLoginTime: '2026-12-26 10:00:00',
  },
  {
    userId: '2',
    username: 'hoshi',
    realName: '希望',
    lastLoginIp: '10.0.0.2',
    lastLoginTime: '2026-12-26 09:00:00',
  },
];

let pinia: ReturnType<typeof createPinia>;

async function mountView() {
  const { default: OnlineSessionsView } = await import('@/views/OnlineSessionsView.vue');

  return mount(OnlineSessionsView, {
    global: {
      plugins: [pinia, ElementPlus],
    },
  });
}

function kickButtons(wrapper: Awaited<ReturnType<typeof mountView>>) {
  return wrapper.findAll('button').filter((button) => button.text().includes('强制下线'));
}

beforeEach(() => {
  vi.clearAllMocks();
  pinia = createPinia();
  setActivePinia(pinia);
  usePermissionStore().permissions = new Set(['sys:online:list', 'sys:online:kick']);
  useProfileStore().profile = { id: '1', username: 'admin' } as ProfileInfo;
  listMock.mockResolvedValue(onlineFixture);
  kickMock.mockResolvedValue(null);
  confirmMock.mockResolvedValue(undefined);
});

// 在线会话页行为定义
// 后端契约：GET /admin/sys/online/list · POST /admin/sys/online/kick（Hoshiikunn/EzShop#227）
describe('在线会话页', () => {
  // Given 具备 list 与 kick 权限
  // When 进入在线会话页
  // Then 展示在线名册与每行强制下线按钮
  it('加载并展示在线名册与下线按钮', async () => {
    const wrapper = await mountView();
    await flushPromises();

    expect(listMock).toHaveBeenCalledTimes(1);
    expect(wrapper.text()).toContain('admin');
    expect(wrapper.text()).toContain('hoshi');
    expect(wrapper.text()).toContain('127.0.0.1');
    expect(wrapper.text()).toContain('2 个在线');
    expect(kickButtons(wrapper)).toHaveLength(2);
  });

  // Given 仅具备 list 权限
  // When 进入在线会话页
  // Then 下线按钮隐藏
  it('无 kick 权限时下线按钮隐藏', async () => {
    usePermissionStore().permissions = new Set(['sys:online:list']);
    const wrapper = await mountView();
    await flushPromises();

    expect(kickButtons(wrapper)).toHaveLength(0);
  });

  // Given 无 list 权限
  // When 进入在线会话页
  // Then 不发起列表请求
  it('无 list 权限不请求列表', async () => {
    usePermissionStore().permissions = new Set();
    await mountView();
    await flushPromises();

    expect(listMock).not.toHaveBeenCalled();
  });

  // Given 当前登录用户为 admin（userId 1）
  // When 渲染名册
  // Then 自己行下线按钮禁用，他人行可用
  it('自己行禁用强制下线', async () => {
    const wrapper = await mountView();
    await flushPromises();

    const buttons = kickButtons(wrapper);
    expect(buttons[0].attributes('disabled')).toBeDefined();
    expect(buttons[1].attributes('disabled')).toBeUndefined();
  });

  // Given 二次确认通过
  // When 点击他人行强制下线
  // Then 以裸 userId 调用 kick 并刷新列表
  it('二次确认后强制下线并刷新', async () => {
    const wrapper = await mountView();
    await flushPromises();

    await kickButtons(wrapper)[1].trigger('click');
    await flushPromises();

    expect(confirmMock).toHaveBeenCalledTimes(1);
    expect(kickMock).toHaveBeenCalledWith('2');
    expect(listMock).toHaveBeenCalledTimes(2);
    expect(ElMessage.success).toHaveBeenCalledWith('已强制下线');
  });

  // Given 二次确认取消
  // When 点击强制下线
  // Then 不调用 kick
  it('取消确认不执行下线', async () => {
    confirmMock.mockRejectedValue(new Error('cancel'));
    const wrapper = await mountView();
    await flushPromises();

    await kickButtons(wrapper)[1].trigger('click');
    await flushPromises();

    expect(kickMock).not.toHaveBeenCalled();
  });
});
