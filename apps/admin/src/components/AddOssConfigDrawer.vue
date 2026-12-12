<script setup lang="ts">
import { nextTick, reactive, ref, watch } from 'vue';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { sysOssApi } from '@/api/sys-oss';
import type { OssConfigSavePayload } from '@/types/api';
import { DEFAULT_OSS_PROVIDER, OSS_PROVIDER_OPTIONS } from '@/utils/oss-providers';

type OssConfigForm = {
  configName: string;
  configKey: string;
  provider: string;
  endpoint: string;
  region: string;
  bucketName: string;
  prefix: string;
  domain: string;
  accessKey: string;
  secretKey: string;
  remark: string;
};

const visible = defineModel<boolean>({
  required: true,
});

const emit = defineEmits<{
  created: [];
}>();

const formRef = ref<FormInstance>();
const submitting = ref(false);

const form = reactive<OssConfigForm>({
  configName: '',
  configKey: '',
  provider: DEFAULT_OSS_PROVIDER,
  endpoint: '',
  region: '',
  bucketName: '',
  prefix: '',
  domain: '',
  accessKey: '',
  secretKey: '',
  remark: '',
});

const rules: FormRules<OssConfigForm> = {
  configName: [
    { required: true, message: '请输入配置名称', trigger: 'blur' },
    { max: 50, message: '配置名称长度不可超过 50 字符', trigger: 'blur' },
  ],
  configKey: [
    { required: true, message: '请输入配置键', trigger: 'blur' },
    {
      pattern: /^[a-z][a-z0-9-]{1,63}$/,
      message: '配置键需以小写字母开头，只能包含小写字母、数字、短横线',
      trigger: 'blur',
    },
  ],
  provider: [
    { required: true, message: '请选择服务商', trigger: 'change' },
  ],
  endpoint: [
    { required: true, message: '请输入接入域名', trigger: 'blur' },
    {
      pattern: /^https?:\/\/\S+$/,
      message: '接入域名需以 http:// 或 https:// 开头',
      trigger: 'blur',
    },
  ],
  region: [{ max: 64, message: '地域长度不可超过 64 字符', trigger: 'blur' }],
  bucketName: [
    { required: true, message: '请输入存储桶名称', trigger: 'blur' },
    {
      pattern: /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/,
      message: '存储桶名称需为 3-63 位小写字母、数字或短横线，且以字母或数字开头结尾',
      trigger: 'blur',
    },
  ],
  prefix: [{ max: 255, message: '对象键前缀长度不可超过 255 字符', trigger: 'blur' }],
  domain: [
    {
      pattern: /^https?:\/\/\S+$/,
      message: '访问域名需以 http:// 或 https:// 开头',
      trigger: 'blur',
    },
  ],
  accessKey: [
    { required: true, message: '请输入 AccessKey', trigger: 'blur' },
    { max: 128, message: 'AccessKey 长度不可超过 128 字符', trigger: 'blur' },
  ],
  secretKey: [
    { required: true, message: '请输入 SecretKey', trigger: 'blur' },
    { max: 255, message: 'SecretKey 长度不可超过 255 字符', trigger: 'blur' },
  ],
  remark: [{ max: 255, message: '备注长度不可超过 255 字符', trigger: 'blur' }],
};

function resetForm() {
  form.configName = '';
  form.configKey = '';
  form.provider = DEFAULT_OSS_PROVIDER;
  form.endpoint = '';
  form.region = '';
  form.bucketName = '';
  form.prefix = '';
  form.domain = '';
  form.accessKey = '';
  form.secretKey = '';
  form.remark = '';
  void nextTick(() => {
    formRef.value?.clearValidate();
  });
}

function buildPayload(): OssConfigSavePayload {
  return {
    configName: form.configName.trim(),
    configKey: form.configKey.trim(),
    provider: form.provider.trim(),
    endpoint: form.endpoint.trim(),
    region: form.region.trim() || undefined,
    bucketName: form.bucketName.trim(),
    prefix: form.prefix.trim() || undefined,
    domain: form.domain.trim() || undefined,
    accessKey: form.accessKey.trim(),
    secretKey: form.secretKey,
    remark: form.remark.trim() || undefined,
  };
}

async function submitForm() {
  if (submitting.value) {
    return;
  }

  const valid = await formRef.value?.validate().catch(() => false);

  if (!valid) {
    return;
  }

  submitting.value = true;

  try {
    await sysOssApi.add(buildPayload());
    emit('created');
    ElMessage.success('OSS 配置添加成功');
    visible.value = false;
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : 'OSS 配置添加失败');
  } finally {
    submitting.value = false;
  }
}

watch(visible, (value) => {
  if (!value) {
    resetForm();
  }
});
</script>

<template>
  <el-drawer v-model="visible" title="添加 OSS 配置" size="560px">
    <el-form
      ref="formRef"
      class="oss-config-form"
      label-position="top"
      :model="form"
      :rules="rules"
      @submit.prevent="submitForm"
    >
      <el-form-item label="配置名称" prop="configName">
        <el-input
          v-model="form.configName"
          maxlength="50"
          placeholder="请输入配置名称"
          autocomplete="off"
        />
      </el-form-item>

      <el-form-item label="配置键" prop="configKey">
        <el-input
          v-model="form.configKey"
          maxlength="64"
          placeholder="例如：aliyun-main"
          autocomplete="off"
        />
      </el-form-item>

      <el-form-item label="服务商" prop="provider">
        <el-select v-model="form.provider" class="provider-select" placeholder="请选择服务商">
          <el-option
            v-for="option in OSS_PROVIDER_OPTIONS"
            :key="option.value"
            :label="option.label"
            :value="option.value"
            :disabled="!option.enabled"
          >
            <span class="provider-option">
              <span>{{ option.label }}</span>
              <span v-if="!option.enabled" class="provider-option-note">暂未支持</span>
            </span>
          </el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="接入域名" prop="endpoint">
        <el-input
          v-model="form.endpoint"
          maxlength="255"
          placeholder="例如：https://oss-cn-hangzhou.aliyuncs.com"
          autocomplete="off"
        />
      </el-form-item>

      <el-form-item label="地域" prop="region">
        <el-input
          v-model="form.region"
          maxlength="64"
          placeholder="选填，例如：cn-hangzhou"
          autocomplete="off"
        />
      </el-form-item>

      <el-form-item label="存储桶名称" prop="bucketName">
        <el-input
          v-model="form.bucketName"
          maxlength="63"
          placeholder="例如：ezshop-prod"
          autocomplete="off"
        />
      </el-form-item>

      <el-form-item label="对象键前缀" prop="prefix">
        <el-input
          v-model="form.prefix"
          maxlength="255"
          placeholder="选填，例如：ezshop/"
          autocomplete="off"
        />
      </el-form-item>

      <el-form-item label="访问域名" prop="domain">
        <el-input
          v-model="form.domain"
          maxlength="255"
          placeholder="选填，需以 http:// 或 https:// 开头"
          autocomplete="off"
        />
      </el-form-item>

      <el-form-item label="AccessKey" prop="accessKey">
        <el-input
          v-model="form.accessKey"
          maxlength="128"
          placeholder="请输入 AccessKey"
          autocomplete="off"
        />
      </el-form-item>

      <el-form-item label="SecretKey" prop="secretKey">
        <el-input
          v-model="form.secretKey"
          type="password"
          show-password
          maxlength="255"
          placeholder="请输入 SecretKey"
          autocomplete="new-password"
        />
      </el-form-item>

      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="form.remark"
          type="textarea"
          :rows="3"
          maxlength="255"
          show-word-limit
          placeholder="选填，请输入备注"
        />
      </el-form-item>

      <div class="form-actions">
        <button class="ghost-button" type="button" @click="visible = false">取消</button>
        <button class="primary-button" type="submit" :disabled="submitting">
          {{ submitting ? '正在提交' : '添加配置' }}
        </button>
      </div>
    </el-form>
  </el-drawer>
</template>

<style scoped>
.oss-config-form {
  display: grid;
  gap: 4px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 8px;
}

.ghost-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 38px;
  padding: 0 16px;
  border: 1px solid var(--ez-line);
  border-radius: 8px;
  color: var(--ez-ink-soft);
  background: var(--ez-surface);
  cursor: pointer;
}

.ghost-button:hover {
  color: var(--ez-accent);
  border-color: var(--ez-accent-line);
  background: var(--ez-surface-hover);
}

.primary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 38px;
  padding: 0 16px;
  border: 1px solid var(--ez-primary);
  border-radius: 8px;
  color: #fff;
  background: var(--ez-primary);
  font-weight: 650;
  cursor: pointer;
  transition:
    background 0.2s ease,
    border-color 0.2s ease;
}

.primary-button:hover:not(:disabled) {
  border-color: var(--ez-primary-dark);
  background: var(--ez-primary-dark);
}

.primary-button:disabled {
  opacity: 0.72;
  cursor: not-allowed;
}

.provider-select {
  width: 100%;
}

.provider-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
}

.provider-option-note {
  color: var(--ez-muted);
  font-size: 12px;
}

@media (max-width: 640px) {
  .form-actions {
    flex-direction: column-reverse;
  }

  .form-actions button {
    width: 100%;
  }
}
</style>
