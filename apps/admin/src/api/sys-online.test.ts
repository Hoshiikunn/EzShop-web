import { beforeEach, describe, expect, it, vi } from 'vitest';

const { requestJsonMock } = vi.hoisted(() => ({
  requestJsonMock: vi.fn(),
}));

vi.mock('@/api/client', () => ({
  requestJson: requestJsonMock,
}));

import { sysOnlineApi } from '@/api/sys-online';

beforeEach(() => {
  vi.clearAllMocks();
  requestJsonMock.mockResolvedValue(null);
});

// 在线会话接口封装行为定义
// 后端契约：POST /admin/sys/online/kick 为 @RequestBody Long，仅收 JSON（Hoshiikunn/EzShop#227）
describe('sys-online api', () => {
  // Given 裸 Long body 契约
  // When 调用 kick
  // Then body 为 JSON 序列化字符串且声明 JSON Content-Type（防 urlencoded 复发）
  it('kick 以 JSON body 与 JSON Content-Type 发送', async () => {
    await sysOnlineApi.kick('2135700356674510902');

    expect(requestJsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        url: '/admin/sys/online/kick',
        method: 'post',
        data: '"2135700356674510902"',
        headers: { 'Content-Type': 'application/json' },
      }),
    );
  });

  // Given 列表契约
  // When 调用 list
  // Then 以 get 请求全量列表
  it('list 以 get 请求在线列表', async () => {
    requestJsonMock.mockResolvedValue([]);
    await sysOnlineApi.list();

    expect(requestJsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        url: '/admin/sys/online/list',
        method: 'get',
      }),
    );
  });
});
