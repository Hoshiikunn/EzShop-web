import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import ElementPlus, { ElMessage } from 'element-plus';
import type { DashboardStats } from '@/types/api';

const { statsMock } = vi.hoisted(() => ({
  statsMock: vi.fn(),
}));

vi.mock('@/api/sys-dashboard', () => ({
  sysDashboardApi: {
    stats: statsMock,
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

const statsFixture: DashboardStats = {
  userTotal: 128,
  userEnabled: 120,
  todayLoginTotal: 6,
  todayLoginSuccess: 5,
  ossFileTotal: 42,
  ossFilePendingClean: 3,
  loginTrend: [
    { date: '2026-12-20', total: 3, success: 2 },
    { date: '2026-12-21', total: 0, success: 0 },
    { date: '2026-12-22', total: 5, success: 4 },
    { date: '2026-12-23', total: 2, success: 1 },
    { date: '2026-12-24', total: 0, success: 0 },
    { date: '2026-12-25', total: 4, success: 3 },
    { date: '2026-12-26', total: 6, success: 5 },
  ],
};

let pinia: ReturnType<typeof createPinia>;

async function mountView() {
  const { default: DashboardView } = await import('@/views/DashboardView.vue');

  return mount(DashboardView, {
    global: {
      plugins: [pinia, ElementPlus],
    },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  localStorage.setItem('ezshop.admin.token', 'test-token');
  localStorage.setItem('ezshop.admin.expiresAt', String(Date.now() + 3600_000));
  pinia = createPinia();
  setActivePinia(pinia);
  statsMock.mockResolvedValue(statsFixture);
});

// 仪表盘行为定义
// 后端契约：GET /admin/dashboard/stats（Hoshiikunn/EzShop#224，无权限注解、登录可见）
describe('仪表盘', () => {
  // Given 统计接口返回概览计数与 7 日趋势
  // When 进入仪表盘
  // Then 展示计数、副计数与 14 根趋势柱、7 个日期标签
  it('加载并展示概览计数与登录趋势', async () => {
    const wrapper = await mountView();
    await flushPromises();

    expect(statsMock).toHaveBeenCalledTimes(1);
    expect(wrapper.text()).toContain('128');
    expect(wrapper.text()).toContain('启用 120');
    expect(wrapper.text()).toContain('42');
    expect(wrapper.text()).toContain('待清理 3');
    expect(wrapper.findAll('rect.bar')).toHaveLength(14);
    expect(wrapper.text()).toContain('12-26');
    expect(wrapper.find('table.sr-only').exists()).toBe(true);
  });

  // Given 统计接口失败并携带后端 msg
  // When 进入仪表盘
  // Then 直显后端错误文案，计数回退占位符
  it('接口失败直显后端错误文案', async () => {
    statsMock.mockRejectedValue(new Error('统计服务暂不可用'));
    const wrapper = await mountView();
    await flushPromises();

    expect(ElMessage.error).toHaveBeenCalledWith('统计服务暂不可用');
    expect(wrapper.text()).toContain('-');
    expect(wrapper.find('.trend-empty').exists()).toBe(true);
  });

  // Given 趋势全为零（缺日补零）
  // When 进入仪表盘
  // Then 零值柱高度为 0 且刻度兜底为 4，不报错
  it('零数据趋势渲染零高度柱', async () => {
    statsMock.mockResolvedValue({
      ...statsFixture,
      loginTrend: statsFixture.loginTrend.map((item) => ({ ...item, total: 0, success: 0 })),
    });
    const wrapper = await mountView();
    await flushPromises();

    const bars = wrapper.findAll('rect.bar');
    expect(bars).toHaveLength(14);
    expect(bars.every((bar) => bar.attributes('height') === '0')).toBe(true);
    expect(wrapper.text()).toContain('4');
  });
});
