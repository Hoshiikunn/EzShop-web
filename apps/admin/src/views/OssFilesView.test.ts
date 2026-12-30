import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import ElementPlus, {
  ElDrawer,
  ElFormItem,
  ElInput,
  ElMessage,
  ElOption,
  ElSelect,
  ElTable,
  ElTag,
} from 'element-plus';
import { usePermissionStore } from '@/stores/permissions';
import type { OssFilePageItem, OssFileStatus } from '@/types/api';

const { pageMock, batchDeleteMock, cleanMock, previewUrlMock, confirmMock } = vi.hoisted(() => ({
  pageMock: vi.fn(),
  batchDeleteMock: vi.fn(),
  cleanMock: vi.fn(),
  previewUrlMock: vi.fn(),
  confirmMock: vi.fn(),
}));

vi.mock('@/api/sys-oss-file', () => ({
  sysOssFileApi: {
    page: pageMock,
    batchDelete: batchDeleteMock,
    clean: cleanMock,
    previewUrl: previewUrlMock,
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

const fileRecords: OssFilePageItem[] = [
  {
    id: '9001',
    configKey: 'aliyun-main',
    scene: 'AVATAR',
    objectKey: 'avatar/9001.png',
    mediaType: 'IMAGE',
    extension: 'png',
    size: 2048,
    status: 1,
    uploaderType: 1,
    creatorName: '星井',
    createTime: '2026-12-15 10:00:00',
  },
  {
    id: '9002',
    configKey: 'aliyun-main',
    scene: 'AVATAR',
    objectKey: 'avatar/9002-old.png',
    mediaType: 'IMAGE',
    extension: 'png',
    size: 1024,
    status: 2,
    creatorName: '星井',
    createTime: '2026-12-14 09:00:00',
  },
  {
    id: '9003',
    configKey: 'aliyun-main',
    scene: 'MEMBER_AVATAR',
    objectKey: 'app/member/avatar/9003.png',
    mediaType: 'IMAGE',
    extension: 'png',
    size: 4096,
    status: 1,
    uploaderType: 2,
    creatorName: '微信用户',
    createTime: '2026-12-29 10:00:00',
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

function selectFileRow(wrapper: Awaited<ReturnType<typeof mountView>>, row: OssFilePageItem) {
  const table = wrapper.findComponent(ElTable);
  (
    table.vm as unknown as {
      toggleRowSelection: (row: OssFilePageItem, selected: boolean) => void;
    }
  ).toggleRowSelection(row, true);
}

function cleanButtonOf(wrapper: Awaited<ReturnType<typeof mountView>>) {
  return wrapper.findAll('button').find((button) => button.text().includes('手动清理'));
}

function previewButtonsOf(wrapper: Awaited<ReturnType<typeof mountView>>) {
  return wrapper.findAll('button').filter((button) => button.text().includes('预览'));
}

beforeEach(() => {
  vi.clearAllMocks();
  document.body.innerHTML = '';
  pinia = createPinia();
  setActivePinia(pinia);
  usePermissionStore().permissions = new Set([
    'sys:oss:file:page',
    'sys:oss:file:delete',
    'sys:oss:file:clean',
    'sys:oss:file:preview',
  ]);
  confirmMock.mockResolvedValue(undefined);
  batchDeleteMock.mockResolvedValue(null);
  cleanMock.mockResolvedValue({ cleanedCount: 2, failedCount: 0 });
  previewUrlMock.mockResolvedValue('https://oss.example.com/signed.png');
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
// · POST /admin/sys/oss/file/batch/delete（标记待清理，Hoshiikunn/EzShop#180）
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

      expect(pageMock).toHaveBeenLastCalledWith(expect.objectContaining({ status: 1, current: 1 }));
    });
  });

  describe('上传者类型筛选', () => {
    async function selectUploaderType(
      wrapper: Awaited<ReturnType<typeof mountView>>,
      label: string,
    ) {
      const select = wrapper.findAllComponents(ElSelect)[1];
      await select.trigger('click');
      await flushPromises();
      const option = select
        .findAllComponents(ElOption)
        .find((item) => item.props('label') === label);
      await option?.trigger('click');
      await flushPromises();
    }

    async function setCreator(wrapper: Awaited<ReturnType<typeof mountView>>, value: string) {
      const item = wrapper
        .findAllComponents(ElFormItem)
        .find((formItem) => formItem.props('label') === '上传人 ID');
      await item?.findComponent(ElInput).setValue(value);
    }

    // Given 后端 #249 支持 uploaderType 与 creator 组合消歧
    // When 选会员并填上传人 ID 后查询
    // Then 分页请求携带 uploaderType=2 与 creator
    it('类型与上传人 ID 组合传参消歧', async () => {
      const wrapper = await mountView();
      await flushPromises();

      await selectUploaderType(wrapper, '会员');
      await setCreator(wrapper, '777');
      await wrapper.find('form').trigger('submit');
      await flushPromises();

      expect(pageMock).toHaveBeenLastCalledWith(
        expect.objectContaining({ uploaderType: 2, creator: '777', current: 1 }),
      );
    });

    // Given 类型保持全部
    // When 查询
    // Then 不传 uploaderType 保持兼容
    it('选全部不传 uploaderType', async () => {
      const wrapper = await mountView();
      await flushPromises();

      await wrapper.find('form').trigger('submit');
      await flushPromises();

      const arg = pageMock.mock.calls.at(-1)?.[0];
      expect(arg).not.toHaveProperty('uploaderType');
    });

    // Given 已选类型并填 ID
    // When 点击重置
    // Then 类型与 ID 均清空且不传
    it('重置清空类型与上传人 ID', async () => {
      const wrapper = await mountView();
      await flushPromises();

      await selectUploaderType(wrapper, '会员');
      await setCreator(wrapper, '777');
      await wrapper.find('form').trigger('submit');
      await flushPromises();

      const resetButton = wrapper
        .findAll('button')
        .find((button) => button.text().includes('重置'));
      await resetButton?.trigger('click');
      await flushPromises();

      const arg = pageMock.mock.calls.at(-1)?.[0];
      expect(arg).not.toHaveProperty('uploaderType');
      expect(arg).not.toHaveProperty('creator');
    });
  });

  describe('批量删除', () => {
    // Given 缺少 sys:oss:file:delete 权限
    // When 进入页面
    // Then 不渲染批删入口与勾选列
    it('无删除权限时隐藏批删入口', async () => {
      usePermissionStore().permissions = new Set(['sys:oss:file:page']);
      const wrapper = await mountView();
      await flushPromises();

      expect(wrapper.find('.header-actions').exists()).toBe(false);
      expect(wrapper.find('.danger-button').exists()).toBe(false);
    });

    // Given 已具备删除权限但未勾选任何文件
    // When 进入页面
    // Then 删除按钮禁用
    it('未勾选时删除按钮禁用', async () => {
      const wrapper = await mountView();
      await flushPromises();

      const button = wrapper.find('.danger-button');
      expect(button.exists()).toBe(true);
      expect(button.attributes('disabled')).toBeDefined();
    });

    // Given 已勾选一条文件记录
    // When 点击删除并确认
    // Then 提交所选 ID、提示成功并刷新列表
    it('勾选后批量删除提交所选 ID', async () => {
      const wrapper = await mountView();
      await flushPromises();

      selectFileRow(wrapper, fileRecords[0]);
      await flushPromises();

      const button = wrapper.find('.danger-button');
      expect(button.text()).toContain('（1）');
      await button.trigger('click');
      await flushPromises();

      expect(batchDeleteMock).toHaveBeenCalledWith(['9001']);
      expect(vi.mocked(ElMessage.success)).toHaveBeenCalled();
      expect(pageMock).toHaveBeenCalledTimes(2);
    });

    // Given 已勾选文件但在确认框取消
    // When 点击删除
    // Then 不发起删除请求
    it('取消确认不发起删除', async () => {
      confirmMock.mockRejectedValue(new Error('cancel'));
      const wrapper = await mountView();
      await flushPromises();

      selectFileRow(wrapper, fileRecords[0]);
      await flushPromises();
      await wrapper.find('.danger-button').trigger('click');
      await flushPromises();

      expect(batchDeleteMock).not.toHaveBeenCalled();
    });

    // Given 后端返回部分文件不存在（301007）
    // When 确认删除
    // Then 展示后端错误信息
    it('删除失败展示后端错误信息', async () => {
      batchDeleteMock.mockRejectedValue(new Error('部分文件不存在或已被清理，请刷新后重试'));
      const wrapper = await mountView();
      await flushPromises();

      selectFileRow(wrapper, fileRecords[0]);
      await flushPromises();
      await wrapper.find('.danger-button').trigger('click');
      await flushPromises();

      expect(vi.mocked(ElMessage.error)).toHaveBeenCalledWith(
        '部分文件不存在或已被清理，请刷新后重试',
      );
    });
  });

  describe('手动对账清理', () => {
    // Given 缺少 sys:oss:file:clean 权限
    // When 进入页面
    // Then 不渲染手动清理入口
    it('无清理权限时隐藏手动清理入口', async () => {
      usePermissionStore().permissions = new Set(['sys:oss:file:page', 'sys:oss:file:delete']);
      const wrapper = await mountView();
      await flushPromises();

      expect(cleanButtonOf(wrapper)).toBeUndefined();
    });

    // Given 清理全部成功
    // When 点击手动清理并确认
    // Then 调用清理接口、提示成功并刷新列表
    it('手动清理提交请求并展示成功结果', async () => {
      cleanMock.mockResolvedValue({ cleanedCount: 3, failedCount: 0 });
      const wrapper = await mountView();
      await flushPromises();

      await cleanButtonOf(wrapper)?.trigger('click');
      await flushPromises();

      expect(cleanMock).toHaveBeenCalledTimes(1);
      expect(cleanMock).toHaveBeenCalledWith();
      expect(vi.mocked(ElMessage.success)).toHaveBeenCalledWith('清理完成，共清理 3 个文件');
      expect(pageMock).toHaveBeenCalledTimes(2);
    });

    // Given 部分文件清理失败
    // When 确认清理
    // Then 以警告提示成功数与失败待重试数
    it('部分失败展示警告与待重试数', async () => {
      cleanMock.mockResolvedValue({ cleanedCount: 1, failedCount: 2 });
      const wrapper = await mountView();
      await flushPromises();

      await cleanButtonOf(wrapper)?.trigger('click');
      await flushPromises();

      expect(vi.mocked(ElMessage.warning)).toHaveBeenCalledWith(
        '清理完成：成功 1 个，2 个失败待重试',
      );
    });

    // Given 在确认框取消
    // When 点击手动清理
    // Then 不发起清理请求
    it('取消确认不发起清理', async () => {
      confirmMock.mockRejectedValue(new Error('cancel'));
      const wrapper = await mountView();
      await flushPromises();

      await cleanButtonOf(wrapper)?.trigger('click');
      await flushPromises();

      expect(cleanMock).not.toHaveBeenCalled();
    });

    // Given 清理接口返回失败
    // When 确认清理
    // Then 展示后端错误信息
    it('清理失败展示后端错误信息', async () => {
      cleanMock.mockRejectedValue(new Error('清理失败，请稍后重试'));
      const wrapper = await mountView();
      await flushPromises();

      await cleanButtonOf(wrapper)?.trigger('click');
      await flushPromises();

      expect(vi.mocked(ElMessage.error)).toHaveBeenCalledWith('清理失败，请稍后重试');
    });
  });

  describe('文件预览', () => {
    // Given 缺少 sys:oss:file:preview 权限
    // When 进入页面
    // Then 不渲染预览操作列
    it('无预览权限时隐藏操作列', async () => {
      usePermissionStore().permissions = new Set([
        'sys:oss:file:page',
        'sys:oss:file:delete',
        'sys:oss:file:clean',
      ]);
      const wrapper = await mountView();
      await flushPromises();

      expect(previewButtonsOf(wrapper)).toHaveLength(0);
    });

    // Given 文件为图片介质（mediaType 为后端枚举名 IMAGE）
    // When 点击预览
    // Then 右侧抽屉展示图片与文件元信息
    it('图片文件预览在抽屉展示', async () => {
      const wrapper = await mountView();
      await flushPromises();

      await previewButtonsOf(wrapper)[0]?.trigger('click');
      await flushPromises();

      expect(previewUrlMock).toHaveBeenCalledWith('9001');
      expect(wrapper.findComponent(ElDrawer).exists()).toBe(true);
      expect(wrapper.find('.preview-image').attributes('src')).toBe(
        'https://oss.example.com/signed.png',
      );
      expect(wrapper.text()).toContain('9001.png');
      expect(wrapper.text()).toContain('2 KB');
      expect(wrapper.text()).toContain('图片（png）');
    });

    // Given 文件为视频介质
    // When 点击预览
    // Then 右侧抽屉内联播放视频
    it('视频文件预览在抽屉播放', async () => {
      pageMock.mockResolvedValue({
        records: [
          { ...fileRecords[0], id: '9003', mediaType: 'VIDEO', objectKey: 'video/9003.mp4' },
        ],
        total: 1,
        size: 10,
        current: 1,
        pages: 1,
      });
      const wrapper = await mountView();
      await flushPromises();

      await previewButtonsOf(wrapper)[0]?.trigger('click');
      await flushPromises();

      expect(previewUrlMock).toHaveBeenCalledWith('9003');
      expect(wrapper.findComponent(ElDrawer).exists()).toBe(true);
      expect(wrapper.find('.preview-video').attributes('src')).toBe(
        'https://oss.example.com/signed.png',
      );
    });

    // Given 文件为音频介质
    // When 点击预览
    // Then 右侧抽屉内联播放音频
    it('音频文件预览在抽屉播放', async () => {
      pageMock.mockResolvedValue({
        records: [
          { ...fileRecords[0], id: '9004', mediaType: 'AUDIO', objectKey: 'audio/9004.mp3' },
        ],
        total: 1,
        size: 10,
        current: 1,
        pages: 1,
      });
      const wrapper = await mountView();
      await flushPromises();

      await previewButtonsOf(wrapper)[0]?.trigger('click');
      await flushPromises();

      expect(wrapper.findComponent(ElDrawer).exists()).toBe(true);
      expect(wrapper.find('.preview-audio').attributes('src')).toBe(
        'https://oss.example.com/signed.png',
      );
    });

    // Given 文件介质类型未知
    // When 点击预览
    // Then 抽屉内提示暂不支持预览
    it('未知介质提示暂不支持', async () => {
      pageMock.mockResolvedValue({
        records: [{ ...fileRecords[0], id: '9005', mediaType: 'OTHER' }],
        total: 1,
        size: 10,
        current: 1,
        pages: 1,
      });
      const wrapper = await mountView();
      await flushPromises();

      await previewButtonsOf(wrapper)[0]?.trigger('click');
      await flushPromises();

      expect(wrapper.findComponent(ElDrawer).exists()).toBe(true);
      expect(wrapper.text()).toContain('该介质类型暂不支持预览');
    });

    // Given 预览签名接口返回失败
    // When 点击预览
    // Then 展示后端错误信息
    it('预览失败展示后端错误信息', async () => {
      previewUrlMock.mockRejectedValue(new Error('文件记录不存在'));
      const wrapper = await mountView();
      await flushPromises();

      await previewButtonsOf(wrapper)[0]?.trigger('click');
      await flushPromises();

      expect(vi.mocked(ElMessage.error)).toHaveBeenCalledWith('文件记录不存在');
    });
  });

  describe('上传者身份', () => {
    // Given 分页 VO 含 uploaderType（1 后台 / 2 会员，Hoshiikunn/EzShop#244）
    // When 进入列表
    // Then 身份标签按值渲染，缺省按后台
    it('列表按 uploaderType 展示身份标签，缺省按后台', async () => {
      const wrapper = await mountView();
      await flushPromises();

      const tags = wrapper.findAllComponents(ElTag).map((tag) => tag.text());
      expect(tags.filter((text) => text === '会员')).toHaveLength(1);
      expect(tags.filter((text) => text === '后台')).toHaveLength(2);
      expect(wrapper.findComponent(ElTable).text()).toContain('微信用户');
    });

    // Given 会员上传的记录
    // When 打开预览抽屉
    // Then 展示会员身份标签与会员昵称
    it('预览抽屉展示会员身份与昵称', async () => {
      const wrapper = await mountView();
      await flushPromises();

      await previewButtonsOf(wrapper)[2]?.trigger('click');
      await flushPromises();

      const drawer = wrapper.findComponent(ElDrawer);
      expect(drawer.exists()).toBe(true);
      expect(drawer.text()).toContain('微信用户');
      expect(drawer.text()).toContain('会员');
    });
  });
});
