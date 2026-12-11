import { requestJson } from '@/api/client';
import type {
  OssConfigCredentialPayload,
  OssConfigItem,
  OssConfigSavePayload,
  OssConfigStatusPayload,
  OssConfigUpdatePayload,
} from '@/types/api';

/**
 * OSS 配置接口。
 * 后端契约：GET /admin/sys/oss/config/list · GET /admin/sys/oss/config/{id} ·
 * PUT /admin/sys/oss/config/credential · POST /admin/sys/oss/config/change/status ·
 * GET /admin/sys/oss/config/check/{id}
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
  changeCredential(payload: OssConfigCredentialPayload) {
    return requestJson<null>({
      url: '/admin/sys/oss/config/credential',
      method: 'put',
      data: payload,
    });
  },
  changeStatus(payload: OssConfigStatusPayload) {
    return requestJson<null>({
      url: '/admin/sys/oss/config/change/status',
      method: 'post',
      data: payload,
    });
  },
  remove(id: string) {
    return requestJson<null>({
      url: `/admin/sys/oss/config/${id}`,
      method: 'delete',
    });
  },
  check(id: string) {
    return requestJson<null>({
      url: `/admin/sys/oss/config/check/${id}`,
      method: 'get',
      timeout: 30000,
    });
  },
};
