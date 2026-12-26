import { requestJson } from '@/api/client';
import type { OnlineUserItem, UserId } from '@/types/api';

/**
 * 在线会话接口。
 * 后端契约：GET /admin/sys/online/list（sys:online:list，全量数组、无分页）
 * · POST /admin/sys/online/kick（sys:online:kick + @OperLog，裸 Long body）
 * 守卫：101003 禁踢自己 / 101004 禁踢超管；目标不存在静默幂等（Hoshiikunn/EzShop#227 / #223）。
 */
export const sysOnlineApi = {
  list() {
    return requestJson<OnlineUserItem[]>({
      url: '/admin/sys/online/list',
      method: 'get',
    });
  },
  kick(userId: UserId) {
    return requestJson<null>({
      url: '/admin/sys/online/kick',
      method: 'post',
      // 裸字符串 body 会被 axios 默认按 urlencoded 发送，后端 @RequestBody 仅收 JSON：
      // 显式 JSON 序列化（带引号的 JSON string，Jackson 可 coerce 为 Long）+ 声明 Content-Type。
      data: JSON.stringify(userId),
      headers: { 'Content-Type': 'application/json' },
    });
  },
};
