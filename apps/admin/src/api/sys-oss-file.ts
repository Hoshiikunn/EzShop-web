import { requestJson } from '@/api/client';
import type { OssFilePageItem, OssFilePageQuery, Page } from '@/types/api';

/**
 * OSS 文件记录接口。
 * 后端契约：GET /admin/sys/oss/file/page
 */
export const sysOssFileApi = {
  page(params: OssFilePageQuery) {
    return requestJson<Page<OssFilePageItem>>({
      url: '/admin/sys/oss/file/page',
      method: 'get',
      params,
    });
  },
};
