<script setup lang="ts">
import { nextTick, reactive, ref, watch } from 'vue';
import {
  ElMessage,
  ElMessageBox,
  type FormInstance,
  type FormRules,
  type InputInstance,
} from 'element-plus';
import { sysOssApi } from '@/api/sys-oss';
import type { OssConfigCredentialPayload, OssConfigItem } from '@/types/api';

type CredentialForm = {
  accessKey: string;
  secretKey: string;
};

type CredentialFocusField = 'accessKey' | 'secretKey';

const props = defineProps<{
  ossConfigId: string | null;
  focusField?: CredentialFocusField | null;
}>();

const visible = defineModel<boolean>({
  required: true,
});

const emit = defineEmits<{
  updated: [configId: string];
}>();

const formRef = ref<FormInstance>();
const accessKeyInputRef = ref<InputInstance>();
const secretKeyInputRef = ref<InputInstance>();
const loading = ref(false);
const submitting = ref(false);
const configName = ref('');
const currentAccessKey = ref('');
let loadConfigToken = 0;

const form = reactive<CredentialForm>({
  accessKey: '',
  secretKey: '',
});

const credentialError = ref('');

watch(
  () => [form.accessKey, form.secretKey],
  () => {
    credentialError.value = '';
  },
);

const rules: FormRules<CredentialForm> = {
  accessKey: [{ max: 128, message: 'AccessKey长度不可超过 128 字符', trigger: 'blur' }],
  secretKey: [{ max: 255, message: 'SecretKey长度不可超过 255 字符', trigger: 'blur' }],
};

function resetForm() {
  form.accessKey = '';
  form.secretKey = '';
  void nextTick(() => {
    formRef.value?.clearValidate();
  });
}

function fillContext(config: OssConfigItem) {
  configName.value = config.configName ?? '';
  currentAccessKey.value = config.accessKey ?? '';
}

async function loadConfig(configId: string) {
  const requestToken = ++loadConfigToken;
  loading.value = true;

  try {
    const config = await sysOssApi.info(configId);

    if (requestToken !== loadConfigToken) {
      return;
    }

    fillContext(config);
  } catch (error) {
    if (requestToken !== loadConfigToken) {
      return;
    }

    visible.value = false;
    ElMessage.error(error instanceof Error ? error.message : 'OSS 配置详情加载失败');
  } finally {
    if (requestToken === loadConfigToken) {
      loading.value = false;
    }
  }
}

async function focusInitialField() {
  await nextTick();

  if (props.focusField === 'secretKey') {
    secretKeyInputRef.value?.focus();
  } else {
    accessKeyInputRef.value?.focus();
  }
}

function handleDrawerOpened() {
  void focusInitialField();
}

function buildPayload(ossConfigId: string): OssConfigCredentialPayload {
  return {
    id: ossConfigId,
    accessKey: form.accessKey.trim() || undefined,
    secretKey: form.secretKey.trim() || undefined,
  };
}

async function submitForm() {
  const ossConfigId = props.ossConfigId;

  if (submitting.value || loading.value || !ossConfigId) {
    return;
  }

  if (!form.accessKey.trim() && !form.secretKey.trim()) {
    credentialError.value = '请至少填写一项要更换的凭证';
    return;
  }

  const valid = await formRef.value?.validate().catch(() => false);

  if (!valid) {
    return;
  }

  try {
    await ElMessageBox.confirm(
      '更换后新凭证立即生效，请确保相关服务已同步更新。确定要更换吗？',
      '更换凭证',
      {
        confirmButtonText: '确认更换',
        cancelButtonText: '取消',
        type: 'warning',
      },
    );
  } catch {
    return;
  }

  submitting.value = true;

  try {
    await sysOssApi.changeCredential(buildPayload(ossConfigId));
    ElMessage.success('凭证更换成功');
    emit('updated', ossConfigId);
    visible.value = false;
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '凭证更换失败');
  } finally {
    submitting.value = false;
  }
}

watch(visible, (value) => {
  if (value && props.ossConfigId) {
    void loadConfig(props.ossConfigId);
  } else {
    resetForm();
    configName.value = '';
    currentAccessKey.value = '';
    credentialError.value = '';
  }
});
</script>

<template>
  <el-drawer v-model="visible" title="更换凭证" size="480px" @opened="handleDrawerOpened">
    <div class="credential-context">
      <div class="context-row">
        <span class="context-label">配置名称</span>
        <span class="context-value">{{ configName || '-' }}</span>
      </div>
      <div class="context-row">
        <span class="context-label">当前 AccessKey</span>
        <span class="context-value">{{ currentAccessKey || '-' }}</span>
      </div>
    </div>

    <el-form
      ref="formRef"
      v-loading="loading"
      class="credential-form"
      label-position="top"
      :model="form"
      :rules="rules"
      @submit.prevent="submitForm"
    >
      <el-form-item label="AccessKey" prop="accessKey" :error="credentialError">
        <el-input
          ref="accessKeyInputRef"
          v-model="form.accessKey"
          maxlength="128"
          placeholder="留空则不更换 AccessKey"
          autocomplete="off"
        />
      </el-form-item>

      <el-form-item label="SecretKey" prop="secretKey">
        <el-input
          ref="secretKeyInputRef"
          v-model="form.secretKey"
          show-password
          maxlength="255"
          placeholder="留空则不更换 SecretKey"
          autocomplete="new-password"
        />
      </el-form-item>

      <div class="form-actions">
        <button class="ghost-button" type="button" @click="visible = false">取消</button>
        <button class="primary-button" type="submit" :disabled="submitting || loading">
          {{ submitting || loading ? '正在更换' : '确认更换' }}
        </button>
      </div>
    </el-form>
  </el-drawer>
</template>

<style scoped>
.credential-context {
  display: grid;
  gap: 8px;
  margin-bottom: 14px;
  padding: 12px;
  border: 1px solid var(--ez-line);
  border-radius: 8px;
  background: var(--ez-surface-soft);
}

.context-row {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  gap: 10px;
  font-size: 13px;
}

.context-label {
  color: var(--ez-muted);
}

.context-value {
  min-width: 0;
  overflow-wrap: anywhere;
}

.credential-form {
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

@media (max-width: 640px) {
  .form-actions {
    flex-direction: column-reverse;
  }

  .form-actions button {
    width: 100%;
  }
}
</style>
