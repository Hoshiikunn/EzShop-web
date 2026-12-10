export interface OssProviderOption {
  value: string;
  label: string;
}

export const OSS_PROVIDER_OPTIONS: OssProviderOption[] = [
  { value: 'aliyun', label: '阿里云' },
  { value: 'qcloud', label: '腾讯云' },
  { value: 'huawei', label: '华为云' },
  { value: 'qiniu', label: '七牛云' },
  { value: 'minio', label: 'MinIO' },
];
