import { requestJson } from '@/api/client';
import type {
  OssConfigItem,
  OssConfigSavePayload,
  OssConfigUpdatePayload,
} from '@/types/api';

/**
 * OSS 配置接口。
 * 后端契约：GET /admin/sys/oss/config/list · GET /admin/sys/oss/config/{id}
 */
export const sysOssApi = {
  list() {
    return requestJson<OssConfigItem[]>({
      url: '/admin/sys/oss/config/list',
      method: 'get',
    });
  },
  info(id: string) {
    return requestJson<OssConfigItem>({
      url: `/admin/sys/oss/config/${id}`,
      method: 'get',
    });
  },
  add(payload: OssConfigSavePayload) {
    return requestJson<null>({
      url: '/admin/sys/oss/config/add',
      method: 'post',
      data: payload,
    });
  },
  update(payload: OssConfigUpdatePayload) {
    return requestJson<null>({
      url: '/admin/sys/oss/config/update',
      method: 'put',
      data: payload,
    });
  },
};
