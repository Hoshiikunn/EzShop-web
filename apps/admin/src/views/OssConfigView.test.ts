import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import ElementPlus, { ElMessage } from 'element-plus';
import { usePermissionStore } from '@/stores/permissions';

const { listMock, infoMock } = vi.hoisted(() => ({
  listMock: vi.fn(),
  infoMock: vi.fn(),
}));

vi.mock('@/api/sys-oss', () => ({
  sysOssApi: {
    list: listMock,
    info: infoMock,
  },
}));

// 仅拦截 ElMessage 用于断言，组件保持真实实现
vi.mock('element-plus', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ElMessage: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

const configList = [
  {
    id: '1',
    configName: '阿里云主存储',
    configKey: 'aliyun-main',
    provider: 'aliyun',
    endpoint: 'https://oss-cn-hangzhou.aliyuncs.com',
    region: 'cn-hangzhou',
    bucketName: 'ezshop-prod',
    prefix: 'ezshop/',
    domain: 'https://cdn.ezshop.dev',
    accessKey: 'LTAI5tEzShopMain',
    isDefault: 1,
    status: 1,
    remark: '主存储配置',
    createTime: '2026-12-01 10:00:00',
    updateTime: '2026-12-01 10:00:00',
  },
  {
    id: '2',
    configName: '腾讯云备份',
    configKey: 'tencent-backup',
    provider: 'tencent',
    endpoint: 'https://cos.ap-guangzhou.tencentcloudapi.com',
    region: 'ap-guangzhou',
    bucketName: 'ezshop-backup',
    prefix: 'backup/',
    domain: 'https://backup.ezshop.dev',
    accessKey: 'TencentEzShopBackup',
    isDefault: 0,
    status: 0,
    remark: '备份存储配置',
    createTime: '2026-12-01 11:00:00',
    updateTime: '2026-12-01 11:00:00',
  },
];

let pinia: ReturnType<typeof createPinia>;

async function mountView() {
  // @ts-ignore 待实现的页面组件（TDD 红灯阶段）
  const { default: OssConfigView } = await import('@/views/OssConfigView.vue');

  return mount(OssConfigView, {
    global: {
      plugins: [pinia, ElementPlus],
    },
  });
}

async function findDetailButtons(wrapper: Awaited<ReturnType<typeof mountView>>) {
  await flushPromises();

  return wrapper.findAll('button').filter((button) => button.text().includes('详情'));
}

beforeEach(() => {
  vi.clearAllMocks();
  pinia = createPinia();
  setActivePinia(pinia);
  usePermissionStore().permissions = new Set([
    'sys:oss:config:list',
    'sys:oss:config:info',
  ]);
  listMock.mockResolvedValue(configList);
  infoMock.mockResolvedValue(configList[0]);
});

// OSS 配置管理页面行为定义（TDD，页面实现前先行约定行为）
// 后端契约：GET /admin/sys/oss/config/list · GET /admin/sys/oss/config/{id}
describe('OSS 配置管理页面', () => {
  describe('配置列表', () => {
    // Given 已具备 sys:oss:config:list 权限
    // When 进入 OSS 配置管理页面
    // Then 调用配置列表接口，以列表形式展示配置名称 / 服务商 / 接入域名 / 存储桶等字段
    it('加载并展示配置列表', async () => {
      const wrapper = await mountView();
      await flushPromises();

      expect(listMock).toHaveBeenCalledTimes(1);
      expect(wrapper.text()).toContain('阿里云主存储');
      expect(wrapper.text()).toContain('腾讯云备份');
      expect(wrapper.text()).toContain('https://oss-cn-hangzhou.aliyuncs.com');
      expect(wrapper.text()).toContain('ezshop-prod');
    });

    // Given 列表接口返回空数据
    // When 进入 OSS 配置管理页面
    // Then 展示空状态，不报错
    it('空列表展示空状态', async () => {
      listMock.mockResolvedValue([]);
      const wrapper = await mountView();
      await flushPromises();

      expect(wrapper.text()).not.toContain('阿里云主存储');
    });

    // Given 缺少 sys:oss:config:list 权限
    // When 进入 OSS 配置管理页面
    // Then 列表接口不发起请求
    it('无权限时不请求列表', async () => {
      usePermissionStore().permissions = new Set();
      await mountView();
      await flushPromises();

      expect(listMock).not.toHaveBeenCalled();
    });

    // Given 列表接口返回失败
    // When 进入 OSS 配置管理页面
    // Then 展示后端返回的错误信息
    it('列表加载失败展示错误信息', async () => {
      listMock.mockRejectedValue(new Error('获取配置列表失败'));
      await mountView();
      await flushPromises();

      expect(vi.mocked(ElMessage.error)).toHaveBeenCalled();
    });
  });

  describe('配置详情', () => {
    // Given 已具备 sys:oss:config:info 权限且列表已展示配置
    // When 点击某条配置的详情入口
    // Then 调用配置详情接口，展示完整配置字段
    it('查看配置详情', async () => {
      const wrapper = await mountView();
      const detailButtons = await findDetailButtons(wrapper);

      expect(detailButtons.length).toBeGreaterThan(0);
      await detailButtons[0].trigger('click');
      await flushPromises();

      expect(infoMock).toHaveBeenCalledWith('1');
      expect(wrapper.text()).toContain('https://cdn.ezshop.dev');
    });

    // Given 缺少 sys:oss:config:info 权限
    // When 打开列表页面
    // Then 详情入口不渲染，详情接口不发起请求
    it('无权限时隐藏详情入口', async () => {
      usePermissionStore().permissions = new Set(['sys:oss:config:list']);
      const wrapper = await mountView();
      const detailButtons = await findDetailButtons(wrapper);

      expect(detailButtons.length).toBe(0);
      expect(infoMock).not.toHaveBeenCalled();
    });
  });
});
