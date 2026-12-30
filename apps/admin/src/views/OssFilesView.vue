<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { BrushCleaning, Eye, RefreshCw, Search, Trash2 } from '@lucide/vue';
import { sysOssFileApi } from '@/api/sys-oss-file';
import type {
  OssFilePageItem,
  OssFilePageQuery,
  OssFileStatus,
  OssUploaderType,
} from '@/types/api';
import { formatDateTime, formatFileSize } from '@/utils/format';
import { usePermissionStore } from '@/stores/permissions';

const files = ref<OssFilePageItem[]>([]);
const total = ref(0);
const tableLoading = ref(false);
const permissionStore = usePermissionStore();

const canQueryOssFiles = computed(() => permissionStore.hasPermission('sys:oss:file:page'));
const canDeleteOssFiles = computed(() => permissionStore.hasPermission('sys:oss:file:delete'));
const canCleanOssFiles = computed(() => permissionStore.hasPermission('sys:oss:file:clean'));
const canPreviewOssFiles = computed(() => permissionStore.hasPermission('sys:oss:file:preview'));

const selectedFiles = ref<OssFilePageItem[]>([]);
const deleting = ref(false);
const cleaning = ref(false);
const previewVisible = ref(false);
const previewFile = ref<OssFilePageItem | null>(null);
const previewUrl = ref('');
const previewLoading = ref(false);
const previewError = ref('');
let previewRequestId = 0;

const mediaTypeLabels: Record<string, string> = {
  IMAGE: '图片',
  AUDIO: '音频',
  VIDEO: '视频',
};

const previewFileName = computed(() => {
  const objectKey = previewFile.value?.objectKey ?? '';
  return objectKey ? objectKey.substring(objectKey.lastIndexOf('/') + 1) : '-';
});

const previewFileType = computed(() => {
  const file = previewFile.value;
  if (!file) {
    return '-';
  }
  const label = mediaTypeLabels[file.mediaType ?? ''] ?? file.mediaType ?? '未知';
  return file.extension ? `${label}（${file.extension}）` : label;
});

const previewMediaKind = computed(() => {
  const mediaType = previewFile.value?.mediaType;
  return mediaType === 'IMAGE' || mediaType === 'VIDEO' || mediaType === 'AUDIO'
    ? mediaType
    : 'OTHER';
});
const selectedCount = computed(() => selectedFiles.value.length);
const batchDeleteDisabled = computed(() => deleting.value || selectedCount.value === 0);

const pagination = reactive({
  current: 1,
  size: 10,
});

const filters = reactive({
  scene: '',
  status: undefined as OssFileStatus | undefined,
  uploaderType: undefined as OssUploaderType | undefined,
  creator: '',
  objectKey: '',
  createTimeRange: null as [string, string] | null,
});

const statusOptions = [
  { value: 1, label: '已使用', tag: 'success' },
  { value: 2, label: '待清理', tag: 'danger' },
] as const;

const uploaderOptions = [
  { value: 1, label: '后台' },
  { value: 2, label: '会员' },
] as const;

function statusLabel(status?: OssFileStatus | null): string {
  return statusOptions.find((option) => option.value === status)?.label ?? '未知';
}

function statusTagType(status?: OssFileStatus | null): 'success' | 'danger' | 'info' {
  return statusOptions.find((option) => option.value === status)?.tag ?? 'info';
}

function uploaderLabel(type?: OssUploaderType | null): string {
  return type === 2 ? '会员' : '后台';
}

function uploaderTagType(type?: OssUploaderType | null): 'warning' | 'info' {
  return type === 2 ? 'warning' : 'info';
}

function normalizeOptionalStatus(value: OssFileStatus | undefined): OssFileStatus | undefined {
  return value === 1 || value === 2 ? value : undefined;
}

function normalizeDateRange(value: [string, string] | null): [string, string] | undefined {
  if (!value || value.length !== 2) {
    return undefined;
  }

  const [begin, end] = value;

  return begin && end ? [begin, end] : undefined;
}

function buildParams(): OssFilePageQuery {
  const params: OssFilePageQuery = {
    current: pagination.current,
    size: pagination.size,
  };

  if (filters.scene.trim()) {
    params.scene = filters.scene.trim();
  }

  const status = normalizeOptionalStatus(filters.status);

  if (status !== undefined) {
    params.status = status;
  }

  if (filters.creator.trim()) {
    params.creator = filters.creator.trim();
  }

  const uploaderType = normalizeOptionalUploaderType(filters.uploaderType);

  if (uploaderType !== undefined) {
    params.uploaderType = uploaderType;
  }

  if (filters.objectKey.trim()) {
    params.objectKey = filters.objectKey.trim();
  }

  const createTimeRange = normalizeDateRange(filters.createTimeRange);

  if (createTimeRange) {
    [params.createTimeBegin, params.createTimeEnd] = createTimeRange;
  }

  return params;
}

async function loadFiles() {
  if (!canQueryOssFiles.value) {
    return;
  }

  tableLoading.value = true;

  try {
    const page = await sysOssFileApi.page(buildParams());
    files.value = page.records;
    total.value = page.total;
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '文件记录加载失败');
  } finally {
    tableLoading.value = false;
  }
}

async function searchFiles() {
  pagination.current = 1;
  await loadFiles();
}

async function resetFilters() {
  filters.scene = '';
  filters.status = undefined;
  filters.uploaderType = undefined;
  filters.creator = '';
  filters.objectKey = '';
  filters.createTimeRange = null;
  pagination.current = 1;
  await loadFiles();
}

function handleSizeChange(size: number) {
  pagination.size = size;
  pagination.current = 1;
  void loadFiles();
}

function handleCurrentChange(current: number) {
  pagination.current = current;
  void loadFiles();
}

function handleSelectionChange(rows: OssFilePageItem[]) {
  selectedFiles.value = rows;
}

function buildDeleteConfirmMessage(): string {
  const count = selectedCount.value;

  return count === 1
    ? '确定要删除选中的 1 条文件记录吗？文件将标记为待清理，由系统定时清理。'
    : `确定要删除选中的 ${count} 条文件记录吗？文件将标记为待清理，由系统定时清理。`;
}

async function confirmDeleteSelectedFiles() {
  if (!canDeleteOssFiles.value || selectedCount.value === 0) {
    return;
  }

  try {
    await ElMessageBox.confirm(buildDeleteConfirmMessage(), '删除文件记录', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning',
    });
  } catch {
    return;
  }

  deleting.value = true;

  try {
    await sysOssFileApi.batchDelete(selectedFiles.value.map((file) => file.id));
    ElMessage.success(
      selectedCount.value === 1 ? '文件记录已删除' : `已删除 ${selectedCount.value} 条文件记录`,
    );
    selectedFiles.value = [];
    await loadFiles();
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '文件记录删除失败');
  } finally {
    deleting.value = false;
  }
}

async function confirmManualClean() {
  if (!canCleanOssFiles.value || cleaning.value) {
    return;
  }

  try {
    await ElMessageBox.confirm(
      '确定要立即清理所有「待清理」文件吗？清理后文件将被永久删除。',
      '手动清理',
      {
        confirmButtonText: '清理',
        cancelButtonText: '取消',
        type: 'warning',
      },
    );
  } catch {
    return;
  }

  cleaning.value = true;

  try {
    const result = await sysOssFileApi.clean();
    if (result.failedCount > 0) {
      ElMessage.warning(
        `清理完成：成功 ${result.cleanedCount} 个，${result.failedCount} 个失败待重试`,
      );
    } else {
      ElMessage.success(`清理完成，共清理 ${result.cleanedCount} 个文件`);
    }
    await loadFiles();
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '文件清理失败');
  } finally {
    cleaning.value = false;
  }
}

async function openPreview(row: OssFilePageItem) {
  if (!canPreviewOssFiles.value) {
    return;
  }

  const requestId = ++previewRequestId;
  previewFile.value = row;
  previewUrl.value = '';
  previewError.value = '';
  previewVisible.value = true;
  previewLoading.value = true;

  try {
    const url = await sysOssFileApi.previewUrl(row.id);
    if (requestId === previewRequestId) {
      previewUrl.value = url;
    }
  } catch (error) {
    if (requestId === previewRequestId) {
      const message = error instanceof Error ? error.message : '文件预览失败';
      previewError.value = message;
      ElMessage.error(message);
    }
  } finally {
    if (requestId === previewRequestId) {
      previewLoading.value = false;
    }
  }
}

function normalizeOptionalUploaderType(
  value: OssUploaderType | undefined,
): OssUploaderType | undefined {
  return value === 1 || value === 2 ? value : undefined;
}

onMounted(() => {
  void loadFiles();
});
</script>

<template>
  <section class="oss-files-page">
    <div class="panel filter-panel">
      <el-form inline class="filter-form" @submit.prevent="searchFiles">
        <el-form-item label="上传场景">
          <el-input
            v-model="filters.scene"
            placeholder="精确匹配"
            clearable
            maxlength="32"
            class="filter-input"
          />
        </el-form-item>

        <el-form-item label="状态">
          <el-select v-model="filters.status" placeholder="全部" clearable class="filter-select">
            <el-option
              v-for="option in statusOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="上传者类型">
          <el-select
            v-model="filters.uploaderType"
            placeholder="全部"
            clearable
            class="filter-select"
          >
            <el-option
              v-for="option in uploaderOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="上传人 ID">
          <el-input
            v-model="filters.creator"
            placeholder="精确匹配"
            clearable
            maxlength="20"
            class="filter-input"
          />
        </el-form-item>

        <el-form-item label="对象键">
          <el-input
            v-model="filters.objectKey"
            placeholder="模糊搜索"
            clearable
            maxlength="255"
            class="filter-input"
          />
        </el-form-item>

        <el-form-item label="上传时间">
          <el-date-picker
            v-model="filters.createTimeRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>

        <el-form-item>
          <button class="action-button primary" type="submit">
            <Search :size="16" />
            查询
          </button>
          <button class="action-button" type="button" @click="resetFilters">
            <RefreshCw :size="16" />
            重置
          </button>
        </el-form-item>
      </el-form>
    </div>

    <div class="panel table-panel">
      <div class="table-header">
        <h2>文件记录列表</h2>
        <div v-if="canDeleteOssFiles || canCleanOssFiles" class="header-actions">
          <button
            v-if="canCleanOssFiles"
            class="action-button"
            type="button"
            :disabled="cleaning"
            @click="confirmManualClean"
          >
            <BrushCleaning :size="16" />
            手动清理
          </button>
          <button
            v-if="canDeleteOssFiles"
            class="danger-button"
            type="button"
            :disabled="batchDeleteDisabled"
            @click="confirmDeleteSelectedFiles"
          >
            <Trash2 :size="16" />
            删除所选{{ selectedCount ? `（${selectedCount}）` : '' }}
          </button>
        </div>
      </div>

      <el-table
        v-loading="tableLoading"
        :data="files"
        row-key="id"
        class="oss-file-table"
        @selection-change="handleSelectionChange"
      >
        <el-table-column v-if="canDeleteOssFiles" type="selection" width="44" />
        <el-table-column prop="id" label="文件 ID" min-width="190" show-overflow-tooltip />
        <el-table-column prop="configKey" label="配置键" min-width="110" show-overflow-tooltip />
        <el-table-column prop="scene" label="上传场景" min-width="100" show-overflow-tooltip />
        <el-table-column prop="objectKey" label="对象键" min-width="240" show-overflow-tooltip />
        <el-table-column prop="mediaType" label="介质类型" min-width="100" show-overflow-tooltip />
        <el-table-column prop="extension" label="扩展名" min-width="80" />
        <el-table-column prop="size" label="文件大小" min-width="100">
          <template #default="{ row }">
            {{ formatFileSize(row.size) }}
          </template>
        </el-table-column>
        <el-table-column label="状态" min-width="90">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)" effect="light">
              {{ statusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="上传人" min-width="150">
          <template #default="{ row }">
            <span class="uploader-cell is-center">
              <span class="uploader-name">{{ row.creatorName || '-' }}</span>
              <el-tag size="small" :type="uploaderTagType(row.uploaderType)" effect="light">
                {{ uploaderLabel(row.uploaderType) }}
              </el-tag>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="上传时间" min-width="170">
          <template #default="{ row }">
            {{ formatDateTime(row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column v-if="canPreviewOssFiles" label="操作" min-width="90">
          <template #default="{ row }">
            <button class="table-action" type="button" @click="openPreview(row)">
              <Eye :size="14" />
              预览
            </button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-row">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <el-drawer v-model="previewVisible" title="文件预览" size="480px" destroy-on-close>
      <div v-if="previewFile" class="preview-body">
        <div v-loading="previewLoading" class="preview-media">
          <template v-if="previewUrl && !previewLoading">
            <img
              v-if="previewMediaKind === 'IMAGE'"
              :src="previewUrl"
              class="preview-image"
              alt="文件预览"
            />
            <video
              v-else-if="previewMediaKind === 'VIDEO'"
              :src="previewUrl"
              controls
              class="preview-video"
            ></video>
            <audio
              v-else-if="previewMediaKind === 'AUDIO'"
              :src="previewUrl"
              controls
              class="preview-audio"
            ></audio>
            <p v-else class="preview-state">该介质类型暂不支持预览</p>
          </template>
          <p v-else-if="previewError" class="preview-state">{{ previewError }}</p>
        </div>

        <dl class="detail-list">
          <div>
            <dt>文件名</dt>
            <dd class="break-all">{{ previewFileName }}</dd>
          </div>
          <div>
            <dt>对象键</dt>
            <dd class="break-all">{{ previewFile.objectKey || '-' }}</dd>
          </div>
          <div>
            <dt>文件类型</dt>
            <dd>{{ previewFileType }}</dd>
          </div>
          <div>
            <dt>文件大小</dt>
            <dd>{{ formatFileSize(previewFile.size) }}</dd>
          </div>
          <div>
            <dt>配置键</dt>
            <dd>{{ previewFile.configKey || '-' }}</dd>
          </div>
          <div>
            <dt>上传场景</dt>
            <dd>{{ previewFile.scene || '-' }}</dd>
          </div>
          <div>
            <dt>上传人</dt>
            <dd class="uploader-cell">
              <span class="uploader-name">{{ previewFile.creatorName || '-' }}</span>
              <el-tag size="small" :type="uploaderTagType(previewFile.uploaderType)" effect="light">
                {{ uploaderLabel(previewFile.uploaderType) }}
              </el-tag>
            </dd>
          </div>
          <div>
            <dt>上传时间</dt>
            <dd>{{ formatDateTime(previewFile.createTime) }}</dd>
          </div>
          <div>
            <dt>状态</dt>
            <dd>
              <el-tag :type="statusTagType(previewFile.status)" effect="light">
                {{ statusLabel(previewFile.status) }}
              </el-tag>
            </dd>
          </div>
        </dl>
      </div>
    </el-drawer>
  </section>
</template>

<style scoped>
.uploader-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 列表内容统一居中（issue #97）；flex 容器不吃 text-align，需显式 justify */
.uploader-cell.is-center {
  justify-content: center;
}

.uploader-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.oss-files-page {
  display: grid;
  gap: 18px;
}

.panel {
  border: 1px solid var(--ez-line);
  border-radius: 14px;
  background: var(--ez-surface);
}

.filter-panel {
  padding: 20px 20px 2px;
}

.filter-form :deep(.el-form-item) {
  margin-bottom: 18px;
}

.filter-input {
  width: 190px;
}

.filter-select {
  width: 130px;
}

.action-button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 32px;
  padding: 0 13px;
  border: 1px solid var(--ez-line);
  border-radius: 7px;
  color: var(--ez-ink-soft);
  background: var(--ez-surface);
  cursor: pointer;
  transition:
    color 0.2s ease,
    border-color 0.2s ease;
}

.action-button.primary {
  margin-right: 8px;
  color: #fff;
  border-color: var(--ez-primary);
  background: var(--ez-primary);
}

.action-button:hover:not(:disabled) {
  color: var(--ez-accent);
  border-color: var(--ez-accent-line);
}

.action-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-button.primary:hover {
  color: #fff;
  background: var(--ez-primary-dark);
}

.table-panel {
  padding: 8px 20px 20px;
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

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.danger-button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 32px;
  padding: 0 13px;
  border: 1px solid var(--ez-danger-line);
  border-radius: 7px;
  color: var(--ez-danger);
  background: var(--ez-surface);
  cursor: pointer;
  transition:
    color 0.2s ease,
    border-color 0.2s ease,
    background 0.2s ease;
}

.danger-button:hover:not(:disabled) {
  color: #fff;
  border-color: var(--ez-danger-fill);
  background: var(--ez-danger-fill);
}

.danger-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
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

.table-action:hover:not(:disabled) {
  border-color: var(--ez-accent-line);
  background: var(--ez-surface-hover);
}

.table-action:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.preview-body {
  display: grid;
  gap: 16px;
}

.preview-media {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 160px;
  padding: 12px;
  border: 1px solid var(--ez-line);
  border-radius: 8px;
  background: var(--ez-surface-soft);
}

.preview-image {
  max-width: 100%;
  max-height: 360px;
  object-fit: contain;
  border-radius: 6px;
}

.preview-video {
  width: 100%;
  max-height: 360px;
}

.preview-audio {
  width: 100%;
}

.preview-state {
  margin: 0;
  color: var(--ez-muted);
  font-size: 13px;
}

.detail-list {
  margin: 0;
  padding: 2px 12px;
}

.detail-list div {
  display: grid;
  grid-template-columns: 90px minmax(0, 1fr);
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

.pagination-row {
  display: flex;
  justify-content: flex-end;
  padding-top: 16px;
}

@media (max-width: 760px) {
  .filter-input,
  .filter-select {
    width: 100%;
  }

  .pagination-row {
    justify-content: center;
  }
}
</style>
