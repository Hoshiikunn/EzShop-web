import { requestJson } from '@/api/client';
import type { DashboardStats } from '@/types/api';

/**
 * 仪表盘统计接口。
 * 后端契约：GET /admin/dashboard/stats（Hoshiikunn/EzShop#224 / #222）
 * 无权限注解，登录态由 Shiro 过滤器保证；计数为空表时后端 COALESCE 兜 0。
 */
export const sysDashboardApi = {
  stats() {
    return requestJson<DashboardStats>({
      url: '/admin/dashboard/stats',
      method: 'get',
    });
  },
};
