<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Eye, Info, Pencil, Plus, Trash2 } from 'lucide-vue-next';
import { sysOssApi } from '@/api/sys-oss';
import type { OssConfigItem, OssConfigStatusPayload } from '@/types/api';
import AddOssConfigDrawer from '@/components/AddOssConfigDrawer.vue';
import EditOssConfigDrawer from '@/components/EditOssConfigDrawer.vue';
import ChangeOssConfigCredentialDrawer from '@/components/ChangeOssConfigCredentialDrawer.vue';
import { formatDateTime } from '@/utils/format';
import { getOssProviderLabel } from '@/utils/oss-providers';
import { usePermissionStore } from '@/stores/permissions';

const configs = ref<OssConfigItem[]>([]);
const tableLoading = ref(false);
const permissionStore = usePermissionStore();

const canQueryOssConfig = computed(() =>
  permissionStore.hasPermission('sys:oss:config:list'),
);
const canViewOssConfigDetail = computed(() =>
  permissionStore.hasPermission('sys:oss:config:info'),
);
const canAddOssConfig = computed(() =>
  permissionStore.hasPermission('sys:oss:config:add'),
);
const canUpdateOssConfig = computed(() =>
  permissionStore.hasPermission('sys:oss:config:update'),
);
const canChangeOssCredential = computed(() =>
  permissionStore.hasPermission('sys:oss:config:credential'),
);
const canChangeOssStatus = computed(() =>
  permissionStore.hasPermission('sys:oss:config:status'),
);
const canDeleteOssConfig = computed(() =>
  permissionStore.hasPermission('sys:oss:config:delete'),
);

const addOssConfigVisible = ref(false);
const editOssConfigVisible = ref(false);
const editOssConfigId = ref<string | null>(null);
const credentialVisible = ref(false);
const credentialConfigId = ref<string | null>(null);
const credentialFocusField = ref<'accessKey' | 'secretKey' | null>(null);
const statusChangingId = ref<string | null>(null);
const deletingId = ref<string | null>(null);
const checkingId = ref<string | null>(null);

const detailVisible = ref(false);
const detailLoading = ref(false);
const detail = ref<OssConfigItem | null>(null);
let detailRequestToken = 0;

async function loadConfigs() {
  if (!canQueryOssConfig.value) {
    return;
  }

  tableLoading.value = true;

  try {
    configs.value = await sysOssApi.list();
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : 'OSS 配置列表加载失败');
  } finally {
    tableLoading.value = false;
  }
}

async function openDetail(row: OssConfigItem) {
  if (!canViewOssConfigDetail.value) {
    return;
  }

  const requestToken = ++detailRequestToken;
  detail.value = null;
  detailVisible.value = true;
  detailLoading.value = true;

  try {
    const detailData = await sysOssApi.info(row.id);

    if (requestToken !== detailRequestToken) {
      return;
    }

    detail.value = detailData;
  } catch (error) {
    if (requestToken !== detailRequestToken) {
      return;
    }

    detail.value = null;
    detailVisible.value = false;
    ElMessage.error(error instanceof Error ? error.message : 'OSS 配置详情加载失败');
  } finally {
    if (requestToken === detailRequestToken) {
      detailLoading.value = false;
    }
  }
}

function openEditor(row: OssConfigItem) {
  editOssConfigId.value = row.id;
  editOssConfigVisible.value = true;
}

async function handleOssConfigUpdated(configId: string) {
  await loadConfigs();

  if (detailVisible.value && detail.value?.id === configId) {
    try {
      detail.value = await sysOssApi.info(configId);
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : 'OSS 配置详情刷新失败');
    }
  }
}

function openCredentialDrawer(field: 'accessKey' | 'secretKey') {
  if (!canChangeOssCredential.value || !detail.value) {
    return;
  }

  credentialConfigId.value = detail.value.id;
  credentialFocusField.value = field;
  credentialVisible.value = true;
}

async function handleCredentialUpdated(configId: string) {
  if (detailVisible.value && detail.value?.id === configId) {
    try {
      detail.value = await sysOssApi.info(configId);
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : 'OSS 配置详情刷新失败');
    }
  }
}

async function checkConnectivity() {
  const configId = detail.value?.id;

  if (checkingId.value || !configId) {
    return;
  }

  checkingId.value = configId;

  try {
    await sysOssApi.check(configId);
    ElMessage.success('连通性测试通过');
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '连通性测试失败');
  } finally {
    checkingId.value = null;
  }
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function beforeStatusChange(config: OssConfigItem): Promise<boolean> {
  if (statusChangingId.value) {
    return false;
  }

  const status: 0 | 1 = config.status === 1 ? 0 : 1;

  if (status === 0) {
    try {
      await ElMessageBox.confirm(
        `确定要禁用配置「${config.configName}」吗？禁用后该配置将无法用于文件上传。`,
        '禁用配置',
        {
          confirmButtonText: '禁用',
          cancelButtonText: '取消',
          type: 'warning',
        },
      );
    } catch {
      return false;
    }
  }

  return true;
}

async function changeStatus(config: OssConfigItem, status: 0 | 1) {
  if (!canChangeOssStatus.value || statusChangingId.value) {
    return;
  }

  statusChangingId.value = config.id;

  try {
    await sysOssApi.changeStatus({ id: config.id, status } satisfies OssConfigStatusPayload);
    ElMessage.success(status === 1 ? '配置已启用' : '配置已禁用');
    await loadConfigs();

    if (detailVisible.value && detail.value?.id === config.id) {
      detail.value = await sysOssApi.info(config.id);
    }
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '配置状态变更失败');
  } finally {
    statusChangingId.value = null;
  }
}

async function deleteConfig(config: OssConfigItem) {
  if (!canDeleteOssConfig.value || deletingId.value) {
    return;
  }

  try {
    const configName = escapeHtmlText(config.configName ?? '');
    const configKey = escapeHtmlText(config.configKey ?? '');

    await ElMessageBox.prompt(
      `即将删除配置「${configName}」，删除后不可恢复，已上传的文件将无法正常访问。确认删除请输入该配置的配置键 <span style="color: var(--ez-danger)">${configKey}</span>`,
      '删除配置',
      {
        confirmButtonText: '确认删除',
        cancelButtonText: '取消',
        type: 'warning',
        dangerouslyUseHTMLString: true,
        inputPlaceholder: '请输入配置键',
        inputValidator: (value: string) => {
          const typed = value?.trim();

          if (!typed) {
            return '请输入配置键';
          }

          return typed === config.configKey?.trim() ? true : '配置键不一致，请重新输入';
        },
      },
    );
  } catch {
    return;
  }

  deletingId.value = config.id;

  try {
    await sysOssApi.remove(config.id);
    ElMessage.success('配置已删除');

    if (detailVisible.value && detail.value?.id === config.id) {
      detailVisible.value = false;
      detail.value = null;
    }

    await loadConfigs();
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '配置删除失败');
  } finally {
    deletingId.value = null;
  }
}

onMounted(() => {
  void loadConfigs();
});
</script>

<template>
  <section class="oss-config-page">
    <div class="panel table-panel">
      <div class="table-header">
        <h2>OSS 配置列表</h2>
        <div v-if="canAddOssConfig" class="header-actions">
          <button class="create-button" type="button" @click="addOssConfigVisible = true">
            <Plus :size="16" />
            添加配置
          </button>
        </div>
      </div>

      <el-table
        v-loading="tableLoading"
        :data="configs"
        row-key="id"
        class="oss-config-table"
        @row-click="openDetail"
      >
        <template #empty>
          <el-empty description="暂无配置" :image-size="72" />
        </template>
        <el-table-column prop="id" label="配置 ID" min-width="170" />
        <el-table-column
          prop="configName"
          label="配置名称"
          min-width="130"
          show-overflow-tooltip
        />
        <el-table-column
          prop="configKey"
          label="配置键"
          min-width="120"
          show-overflow-tooltip
        />
        <el-table-column prop="provider" label="服务商" min-width="100">
          <template #default="{ row }">
            <el-tag effect="light">{{ getOssProviderLabel(row.provider) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column
          prop="endpoint"
          label="接入域名"
          min-width="180"
          show-overflow-tooltip
        />
        <el-table-column prop="region" label="地域" min-width="100" show-overflow-tooltip />
        <el-table-column
          prop="bucketName"
          label="存储桶名称"
          min-width="130"
          show-overflow-tooltip
        />
        <el-table-column label="状态" width="90" align="center">
          <template #default="{ row }">
            <div class="status-cell" @click.stop>
              <el-switch
                v-if="canChangeOssStatus"
                :model-value="row.status"
                :active-value="1"
                :inactive-value="0"
                class="oss-status-switch"
                :before-change="() => beforeStatusChange(row)"
                :loading="statusChangingId === row.id"
                :disabled="statusChangingId === row.id"
                @change="(value: 0 | 1) => changeStatus(row, value)"
              />
              <el-tag v-else :type="row.status === 1 ? 'success' : 'danger'" effect="light">
                {{ row.status === 1 ? '启用' : '禁用' }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="updateTime" label="更新时间" min-width="160">
          <template #default="{ row }">
            {{ formatDateTime(row.updateTime) }}
          </template>
        </el-table-column>
        <el-table-column
          v-if="canViewOssConfigDetail || canUpdateOssConfig || canDeleteOssConfig"
          label="操作"
          width="240"
          align="center"
          header-align="center"
          fixed="right"
        >
          <template #default="{ row }">
            <div class="action-grid">
              <button
                v-if="canViewOssConfigDetail"
                class="table-action"
                type="button"
                @click.stop="openDetail(row)"
              >
                <Eye :size="15" />
                <span>详情</span>
              </button>
              <button
                v-if="canUpdateOssConfig"
                class="table-action"
                type="button"
                @click.stop="openEditor(row)"
              >
                <Pencil :size="15" />
                <span>编辑</span>
              </button>
              <button
                v-if="canDeleteOssConfig"
                class="table-action delete-action"
                type="button"
                :disabled="deletingId === row.id"
                @click.stop="deleteConfig(row)"
              >
                <Trash2 :size="15" />
                <span>删除</span>
              </button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-drawer v-model="detailVisible" title="OSS 配置详情" size="480px">
      <div v-loading="detailLoading" class="detail-body">
        <div v-if="detail" class="detail-section">
          <div class="section-header">
            <span class="section-title">
              <Info :size="14" />
              配置信息
            </span>
            <button
              class="check-button"
              type="button"
              :disabled="checkingId === detail.id"
              @click="checkConnectivity"
            >
              {{ checkingId === detail.id ? '测试中' : '连通性测试' }}
            </button>
          </div>
          <dl class="detail-list">
            <div>
              <dt>配置 ID</dt>
              <dd>{{ detail.id }}</dd>
            </div>
            <div>
              <dt>配置名称</dt>
              <dd>{{ detail.configName || '-' }}</dd>
            </div>
            <div>
              <dt>配置键</dt>
              <dd>{{ detail.configKey || '-' }}</dd>
            </div>
            <div>
              <dt>服务商</dt>
              <dd>{{ getOssProviderLabel(detail.provider || '') || '-' }}</dd>
            </div>
            <div>
              <dt>接入域名</dt>
              <dd class="break-all">{{ detail.endpoint || '-' }}</dd>
            </div>
            <div>
              <dt>地域</dt>
              <dd>{{ detail.region || '-' }}</dd>
            </div>
            <div>
              <dt>存储桶名称</dt>
              <dd>{{ detail.bucketName || '-' }}</dd>
            </div>
            <div>
              <dt>对象键前缀</dt>
              <dd>{{ detail.prefix || '-' }}</dd>
            </div>
            <div>
              <dt>访问域名</dt>
              <dd class="break-all">{{ detail.domain || '-' }}</dd>
            </div>
            <div>
              <dt>AccessKey</dt>
              <dd class="credential-row">
                <span class="credential-value break-all">{{ detail.accessKey || '-' }}</span>
                <button
                  v-if="canChangeOssCredential"
                  class="credential-change"
                  type="button"
                  @click="openCredentialDrawer('accessKey')"
                >
                  更换
                </button>
              </dd>
            </div>
            <div>
              <dt>SecretKey</dt>
              <dd class="credential-row">
                <span class="credential-value break-all">{{ detail.secretKey || '-' }}</span>
                <button
                  v-if="canChangeOssCredential"
                  class="credential-change"
                  type="button"
                  @click="openCredentialDrawer('secretKey')"
                >
                  更换
                </button>
              </dd>
            </div>
            <div>
              <dt>状态</dt>
              <dd>{{ detail.status === 1 ? '启用' : '禁用' }}</dd>
            </div>
            <div>
              <dt>备注</dt>
              <dd class="break-all">{{ detail.remark || '-' }}</dd>
            </div>
            <div>
              <dt>创建时间</dt>
              <dd>{{ formatDateTime(detail.createTime) }}</dd>
            </div>
            <div>
              <dt>更新时间</dt>
              <dd>{{ formatDateTime(detail.updateTime) }}</dd>
            </div>
          </dl>
        </div>
      </div>
    </el-drawer>

    <AddOssConfigDrawer v-model="addOssConfigVisible" @created="loadConfigs" />
    <EditOssConfigDrawer
      v-model="editOssConfigVisible"
      :oss-config-id="editOssConfigId"
      @updated="handleOssConfigUpdated"
    />
    <ChangeOssConfigCredentialDrawer
      v-model="credentialVisible"
      :oss-config-id="credentialConfigId"
      :focus-field="credentialFocusField"
      @updated="handleCredentialUpdated"
    />
  </section>
</template>

<style scoped>
.oss-config-page {
  display: grid;
  gap: 18px;
}

.panel {
  border: 1px solid var(--ez-line);
  border-radius: 14px;
  background: var(--ez-surface);
}

.table-panel {
  padding: 8px 20px 20px;
}

.oss-config-table :deep(tbody tr) {
  cursor: pointer;
}

.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 0;
}

.table-header h2 {
  margin: 0;
  font-size: 18px;
}

.table-action {
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
  gap: 5px;
  height: 28px;
  padding: 0 9px;
  border: 1px solid var(--ez-line);
  border-radius: 6px;
  color: var(--ez-accent);
  background: var(--ez-surface);
  cursor: pointer;
}

.table-action:hover {
  border-color: var(--ez-accent-line);
  background: var(--ez-surface-hover);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.create-button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 32px;
  padding: 0 13px;
  border: 1px solid var(--ez-primary);
  border-radius: 7px;
  color: #fff;
  background: var(--ez-primary);
  cursor: pointer;
  transition:
    background 0.2s ease,
    border-color 0.2s ease;
}

.create-button:hover {
  border-color: var(--ez-primary-dark);
  background: var(--ez-primary-dark);
}

.detail-body {
  display: grid;
  gap: 14px;
}

.detail-section {
  border: 1px solid var(--ez-line);
  border-radius: 8px;
  overflow: hidden;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-bottom: 1px solid var(--ez-line);
  background: var(--ez-surface-soft);
}

.section-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
}

.check-button {
  flex-shrink: 0;
  margin-left: auto;
  height: 26px;
  padding: 0 9px;
  border: 1px solid var(--ez-line);
  border-radius: 6px;
  color: var(--ez-accent);
  background: var(--ez-surface);
  cursor: pointer;
  font-size: 12px;
}

.check-button:hover:not(:disabled) {
  border-color: var(--ez-accent-line);
  background: var(--ez-surface-hover);
}

.check-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.detail-list {
  margin: 0;
  padding: 2px 12px;
}

.detail-list div {
  display: grid;
  grid-template-columns: 100px minmax(0, 1fr);
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--ez-line);
}

.detail-list div:last-child {
  border-bottom: 0;
}

.detail-list dt {
  color: var(--ez-muted);
}

.detail-list dd {
  margin: 0;
  min-width: 0;
}

.break-all {
  overflow-wrap: anywhere;
}

.credential-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.credential-value {
  flex: 1;
  min-width: 0;
}

.credential-change {
  flex-shrink: 0;
  height: 26px;
  padding: 0 9px;
  border: 1px solid var(--ez-line);
  border-radius: 6px;
  color: var(--ez-accent);
  background: var(--ez-surface);
  cursor: pointer;
  font-size: 12px;
}

.credential-change:hover {
  border-color: var(--ez-accent-line);
  background: var(--ez-surface-hover);
}

.status-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.oss-status-switch {
  --el-switch-on-color: #22c55e;
  --el-switch-off-color: #ef4444;
}

.action-grid {
  display: flex;
  justify-content: center;
}

.table-action.delete-action {
  color: var(--ez-danger);
}

.table-action.delete-action:hover:not(:disabled) {
  border-color: var(--ez-danger-line);
  color: var(--ez-danger);
  background: var(--ez-danger-bg);
}

.table-action:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

</style>
