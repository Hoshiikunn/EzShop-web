import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import ElementPlus, { ElMessage, ElOption, ElSelect } from 'element-plus';
import { usePermissionStore } from '@/stores/permissions';
import type { OssFilePageItem, OssFileStatus } from '@/types/api';

const { pageMock } = vi.hoisted(() => ({
  pageMock: vi.fn(),
}));

vi.mock('@/api/sys-oss-file', () => ({
  sysOssFileApi: {
    page: pageMock,
  },
}));

// 仅拦截 ElMessage 用于断言，组件保持真实实现
vi.mock('element-plus', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ElMessage: {
    error: vi.fn(),
    info: vi.fn(),
    success: vi.fn(),
  },
}));

const fileRecords: OssFilePageItem[] = [
  {
    id: '9001',
    configKey: 'aliyun-main',
    scene: 'AVATAR',
    objectKey: 'avatar/9001.png',
    mediaType: 'image/png',
    extension: 'png',
    size: 2048,
    status: 1,
    creatorName: '星井',
    createTime: '2026-12-15 10:00:00',
  },
  {
    id: '9002',
    configKey: 'aliyun-main',
    scene: 'AVATAR',
    objectKey: 'avatar/9002-old.png',
    mediaType: 'image/png',
    extension: 'png',
    size: 1024,
    status: 2,
    creatorName: '星井',
    createTime: '2026-12-14 09:00:00',
  },
];

let pinia: ReturnType<typeof createPinia>;

async function mountView() {
  const { default: OssFilesView } = await import('@/views/OssFilesView.vue');

  return mount(OssFilesView, {
    global: {
      plugins: [pinia, ElementPlus],
    },
  });
}

async function openStatusSelect(wrapper: Awaited<ReturnType<typeof mountView>>) {
  await flushPromises();
  await wrapper.findComponent(ElSelect).trigger('click');
  await flushPromises();
}

function statusOptionsOf(wrapper: Awaited<ReturnType<typeof mountView>>) {
  return wrapper.findComponent(ElSelect).findAllComponents(ElOption);
}

beforeEach(() => {
  vi.clearAllMocks();
  document.body.innerHTML = '';
  pinia = createPinia();
  setActivePinia(pinia);
  usePermissionStore().permissions = new Set(['sys:oss:file:page']);
  pageMock.mockResolvedValue({
    records: fileRecords,
    total: fileRecords.length,
    size: 10,
    current: 1,
    pages: 1,
  });
});

// OSS 文件记录页面行为定义
// 后端契约：GET /admin/sys/oss/file/page（状态仅 1 已使用 / 2 待清理，Hoshiikunn/EzShop#179）
describe('OSS 文件记录页面', () => {
  describe('文件列表', () => {
    // Given 已具备 sys:oss:file:page 权限
    // When 进入 OSS 文件记录页面
    // Then 调用分页接口并展示对象键与状态标签
    it('加载并展示文件记录', async () => {
      const wrapper = await mountView();
      await flushPromises();

      expect(pageMock).toHaveBeenCalledTimes(1);
      expect(wrapper.text()).toContain('avatar/9001.png');
      expect(wrapper.text()).toContain('已使用');
      expect(wrapper.text()).toContain('待清理');
    });

    // Given 后端已移除「0 待确认」状态
    // When 展开状态筛选下拉
    // Then 选项只剩已使用 / 待清理
    it('状态筛选不再提供待确认选项', async () => {
      const wrapper = await mountView();
      await openStatusSelect(wrapper);

      expect(statusOptionsOf(wrapper).map((option) => option.props('label'))).toEqual([
        '已使用',
        '待清理',
      ]);
    });

    // Given 历史遗留数据可能携带未知状态值
    // When 列表渲染该记录
    // Then 状态展示回退为「未知」
    it('未知状态回退展示', async () => {
      pageMock.mockResolvedValue({
        records: [{ ...fileRecords[0], status: 0 as unknown as OssFileStatus }],
        total: 1,
        size: 10,
        current: 1,
        pages: 1,
      });
      const wrapper = await mountView();
      await flushPromises();

      expect(wrapper.text()).toContain('未知');
    });

    // Given 缺少 sys:oss:file:page 权限
    // When 进入页面
    // Then 不发起分页请求
    it('无权限时不请求列表', async () => {
      usePermissionStore().permissions = new Set();
      await mountView();
      await flushPromises();

      expect(pageMock).not.toHaveBeenCalled();
    });

    // Given 分页接口返回失败（如后端状态取值校验错误）
    // When 进入页面
    // Then 展示后端返回的错误信息
    it('列表加载失败展示错误信息', async () => {
      pageMock.mockRejectedValue(new Error('状态取值只能为 1(已使用) 2(待清理)'));
      await mountView();
      await flushPromises();

      expect(vi.mocked(ElMessage.error)).toHaveBeenCalled();
    });
  });

  describe('状态筛选', () => {
    // Given 列表已加载
    // When 选择「已使用」并点击查询
    // Then 分页请求携带 status=1 且重置到第一页
    it('按状态查询提交对应取值', async () => {
      const wrapper = await mountView();
      await openStatusSelect(wrapper);

      const usedOption = statusOptionsOf(wrapper).find(
        (option) => option.props('label') === '已使用',
      );
      expect(usedOption).toBeDefined();
      await usedOption?.trigger('click');
      await flushPromises();

      expect(wrapper.findComponent(ElSelect).text()).toContain('已使用');

      await wrapper.find('form').trigger('submit');
      await flushPromises();

      expect(pageMock).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: 1, current: 1 }),
      );
    });
  });
});
