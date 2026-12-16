import { requestJson } from '@/api/client';
import type {
  OssFileCleanInfo,
  OssFileId,
  OssFilePageItem,
  OssFilePageQuery,
  Page,
} from '@/types/api';

/**
 * OSS 文件记录接口。
 * 后端契约：GET /admin/sys/oss/file/page · POST /admin/sys/oss/file/batch/delete
 * · POST /admin/sys/oss/file/clean
 * · GET /admin/sys/oss/file/{id}/preview-url
 */
export const sysOssFileApi = {
  page(params: OssFilePageQuery) {
    return requestJson<Page<OssFilePageItem>>({
      url: '/admin/sys/oss/file/page',
      method: 'get',
      params,
    });
  },
  batchDelete(fileIds: OssFileId[]) {
    return requestJson<null>({
      url: '/admin/sys/oss/file/batch/delete',
      method: 'post',
      data: fileIds,
    });
  },
  clean() {
    return requestJson<OssFileCleanInfo>({
      url: '/admin/sys/oss/file/clean',
      method: 'post',
    });
  },
  previewUrl(id: OssFileId) {
    return requestJson<string>({
      url: `/admin/sys/oss/file/${id}/preview-url`,
      method: 'get',
    });
  },
};
