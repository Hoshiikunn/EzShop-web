export interface OssProviderOption {
  value: string;
  label: string;
  /** 后端 OSS 客户端是否已接入该服务商 */
  enabled: boolean;
}

export const OSS_PROVIDER_OPTIONS: OssProviderOption[] = [
  { value: 'aliyun', label: '阿里云', enabled: true },
  { value: 'qcloud', label: '腾讯云', enabled: false },
  { value: 'huawei', label: '华为云', enabled: false },
  { value: 'qiniu', label: '七牛云', enabled: false },
  { value: 'minio', label: 'MinIO', enabled: false },
];

export const DEFAULT_OSS_PROVIDER = 'aliyun';

export function getOssProviderLabel(provider: string): string {
  return (
    OSS_PROVIDER_OPTIONS.find((option) => option.value === provider)?.label ?? provider
  );
}
