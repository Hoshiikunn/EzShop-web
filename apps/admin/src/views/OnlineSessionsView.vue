<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { RefreshCw, UserX } from '@lucide/vue';
import { sysOnlineApi } from '@/api/sys-online';
import { usePermissionStore } from '@/stores/permissions';
import { useProfileStore } from '@/stores/profile';
import type { OnlineUserItem } from '@/types/api';
import { formatDateTime } from '@/utils/format';

const permissionStore = usePermissionStore();
const profileStore = useProfileStore();

const canListOnline = computed(() => permissionStore.hasPermission('sys:online:list'));
const canKickOnline = computed(() => permissionStore.hasPermission('sys:online:kick'));

const onlineUsers = ref<OnlineUserItem[]>([]);
const listLoading = ref(false);
const kickingId = ref<string | null>(null);
let loadToken = 0;

const selfId = computed(() => profileStore.profile?.id ?? null);

function isSelf(row: OnlineUserItem) {
  return selfId.value !== null && row.userId === selfId.value;
}

async function loadOnline() {
  if (!canListOnline.value) {
    return;
  }

  const requestToken = ++loadToken;
  listLoading.value = true;

  try {
    const data = await sysOnlineApi.list();

    if (requestToken !== loadToken) {
      return;
    }

    onlineUsers.value = data;
  } catch (error) {
    if (requestToken !== loadToken) {
      return;
    }

    onlineUsers.value = [];
    ElMessage.error(error instanceof Error ? error.message : '在线会话加载失败');
  } finally {
    if (requestToken === loadToken) {
      listLoading.value = false;
    }
  }
}

async function handleKick(row: OnlineUserItem) {
  if (!canKickOnline.value || isSelf(row) || kickingId.value) {
    return;
  }

  try {
    await ElMessageBox.confirm(
      `确定强制下线 ${row.username} 吗？下线后其会话立即失效，需重新登录。`,
      '强制下线',
      {
        confirmButtonText: '强制下线',
        cancelButtonText: '取消',
        type: 'warning',
      },
    );
  } catch {
    return;
  }

  kickingId.value = row.userId;

  try {
    await sysOnlineApi.kick(row.userId);
    ElMessage.success('已强制下线');
    await loadOnline();
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '强制下线失败');
  } finally {
    kickingId.value = null;
  }
}

onMounted(() => {
  void loadOnline();
});
</script>

<template>
  <section class="online-page">
    <div class="panel">
      <div class="panel-head">
        <div>
          <h3>在线会话</h3>
          <p>当前在线的后台会话；强制下线会立即失效其登录令牌。</p>
        </div>
        <div class="head-actions">
          <span class="count">{{ onlineUsers.length }} 个在线</span>
          <button
            class="ghost-button"
            type="button"
            :disabled="listLoading || !canListOnline"
            @click="loadOnline"
          >
            <RefreshCw :size="15" />
            刷新
          </button>
        </div>
      </div>

      <el-table v-loading="listLoading" :data="onlineUsers" empty-text="暂无在线会话">
        <el-table-column prop="username" label="用户名" min-width="140" />
        <el-table-column label="姓名" min-width="120">
          <template #default="{ row }">{{ row.realName || '-' }}</template>
        </el-table-column>
        <el-table-column label="最后登录 IP" min-width="140">
          <template #default="{ row }">{{ row.lastLoginIp || '-' }}</template>
        </el-table-column>
        <el-table-column label="最后登录时间" min-width="170">
          <template #default="{ row }">{{ formatDateTime(row.lastLoginTime) }}</template>
        </el-table-column>
        <el-table-column v-if="canKickOnline" label="操作" min-width="120">
          <template #default="{ row }">
            <el-button
              type="danger"
              size="small"
              plain
              :disabled="isSelf(row) || kickingId === row.userId"
              :title="isSelf(row) ? '不能强制下线自己' : undefined"
              @click="handleKick(row)"
            >
              <UserX :size="14" />
              强制下线
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </section>
</template>

<style scoped>
.online-page {
  display: grid;
  gap: 22px;
}

.panel {
  padding: 22px;
  border: 1px solid var(--ez-line);
  border-radius: 16px;
  background: var(--ez-surface);
}

.panel-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.panel-head h3 {
  margin: 0;
  font-size: 18px;
}

.panel-head p {
  margin: 5px 0 0;
  color: var(--ez-muted);
  font-size: 13px;
}

.head-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.count {
  color: var(--ez-muted);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.ghost-button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 34px;
  padding: 0 14px;
  border: 1px solid var(--ez-line);
  border-radius: 8px;
  color: var(--ez-ink-soft);
  background: var(--ez-surface);
  font-size: 13px;
  cursor: pointer;
  transition:
    color 0.2s ease,
    border-color 0.2s ease,
    background 0.2s ease;
}

.ghost-button:hover:not(:disabled) {
  color: var(--ez-accent);
  border-color: var(--ez-accent-line);
  background: var(--ez-surface-hover);
}

.ghost-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.ghost-button:focus-visible {
  outline: 2px solid var(--ez-accent);
  outline-offset: 2px;
}

@media (max-width: 720px) {
  .panel-head {
    flex-direction: column;
  }
}
</style>
