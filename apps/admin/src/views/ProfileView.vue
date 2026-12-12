<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { Camera, RefreshCw } from 'lucide-vue-next';
import { useRouter } from 'vue-router';
import { profileApi } from '@/api/profile';
import { useAuthStore } from '@/stores/auth';
import { useProfileStore } from '@/stores/profile';
import UserAvatar from '@/components/UserAvatar.vue';
import AvatarEditorDialog from '@/components/AvatarEditorDialog.vue';
import type { ProfileChangePasswordPayload, ProfileChangeUsernamePayload } from '@/types/api';
import { formatDateTime } from '@/utils/format';

const router = useRouter();
const authStore = useAuthStore();
const profileStore = useProfileStore();
const { profile, profileLoading, profileError } = storeToRefs(profileStore);
const usernameFormRef = ref<FormInstance>();
const passwordFormRef = ref<FormInstance>();

const roles = ref<string[]>([]);
const rolesLoading = ref(false);
const rolesError = ref('');
const passwordSubmitting = ref(false);
const usernameSubmitting = ref(false);
const avatarInputRef = ref<HTMLInputElement>();
const avatarUploading = ref(false);
const avatarEditorVisible = ref(false);
const avatarEditingFile = ref<File | null>(null);

const usernameForm = reactive({
  newUsername: '',
});

const usernameRules: FormRules<typeof usernameForm> = {
  newUsername: [
    { required: true, message: '请输入新用户名', trigger: 'blur' },
    {
      pattern: /^[a-zA-Z][a-zA-Z0-9_]{3,19}$/,
      message: '用户名需以字母开头，长度 4-20 位，只能包含字母、数字和下划线',
      trigger: 'blur',
    },
  ],
};

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
});

const passwordRules: FormRules<typeof passwordForm> = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    {
      pattern: /^(?=.*[A-Za-z])(?=.*\d)\S{8,64}$/,
      message: '新密码必须为 8-64 位，包含字母和数字，且不能包含空白字符',
      trigger: 'blur',
    },
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (_rule: unknown, value: string, callback: (error?: Error) => void) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入的新密码不一致'));
        } else {
          callback();
        }
      },
      trigger: 'blur',
    },
  ],
};

watch(
  () => passwordForm.newPassword,
  () => {
    if (passwordForm.confirmPassword) {
      void passwordFormRef.value?.validateField('confirmPassword').catch(() => undefined);
    }
  },
);

const displayName = computed(() => {
  const name = profile.value?.realName || profile.value?.username;

  return name || '-';
});

function text(value?: string | null): string {
  return value?.trim() || '-';
}

function genderText(value?: 0 | 1 | null): string {
  if (value !== 0 && value !== 1) {
    return '-';
  }

  return value === 0 ? '女' : '男';
}

function time(value?: string | number | Date | null): string {
  return formatDateTime(value);
}

async function loadRoles() {
  rolesLoading.value = true;
  rolesError.value = '';

  try {
    roles.value = await profileApi.roles();
  } catch (error) {
    roles.value = [];
    rolesError.value =
      error instanceof Error ? error.message || '角色列表加载失败' : '角色列表加载失败';
    ElMessage.error(rolesError.value);
  } finally {
    rolesLoading.value = false;
  }
}

async function retryProfile() {
  await Promise.allSettled([profileStore.fetchProfile(true), loadRoles()]);
}

function triggerAvatarSelect() {
  if (avatarUploading.value) {
    return;
  }

  avatarInputRef.value?.click();
}

function handleAvatarChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';

  if (!file) {
    return;
  }

  if (file.type !== 'image/jpeg' && file.type !== 'image/png') {
    ElMessage.warning('仅支持 JPG / PNG 图片');
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    ElMessage.warning('头像大小不能超过 2MB');
    return;
  }

  avatarEditingFile.value = file;
  avatarEditorVisible.value = true;
}

function handleAvatarEditorConfirm(file: File) {
  void uploadAvatar(file);
}

async function uploadAvatar(file: File) {
  avatarUploading.value = true;

  try {
    await profileApi.changeAvatar(file);
    ElMessage.success('头像已更换');
    await profileStore.fetchProfile(true);
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '头像更换失败');
  } finally {
    avatarUploading.value = false;
  }
}

async function submitUsername() {
  if (usernameSubmitting.value) {
    return;
  }

  const valid = await usernameFormRef.value?.validate().catch(() => false);

  if (!valid) {
    return;
  }

  const newUsername = usernameForm.newUsername.trim();

  if (newUsername === profile.value?.username) {
    ElMessage.info('用户名未变化');
    return;
  }

  usernameSubmitting.value = true;

  try {
    await profileApi.changeUsername({
      newUsername,
    } satisfies ProfileChangeUsernamePayload);

    ElMessage.success('用户名修改成功');
    usernameForm.newUsername = '';
    usernameFormRef.value?.clearValidate();
    await profileStore.fetchProfile(true);
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '用户名修改失败');
  } finally {
    usernameSubmitting.value = false;
  }
}

async function submitPassword() {
  if (passwordSubmitting.value) {
    return;
  }

  const valid = await passwordFormRef.value?.validate().catch(() => false);

  if (!valid) {
    return;
  }

  passwordSubmitting.value = true;

  try {
    await profileApi.changePassword({
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword,
    } satisfies ProfileChangePasswordPayload);

    ElMessage.success('密码修改成功，请重新登录');
    authStore.clearLocalSession();
    await router.replace('/login');
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '密码修改失败');
  } finally {
    passwordSubmitting.value = false;
  }
}

onMounted(() => {
  void Promise.allSettled([profileStore.fetchProfile(true), loadRoles()]);
});
</script>

<template>
  <section class="profile-page">
    <div v-loading="profileLoading" class="panel profile-panel">
      <template v-if="profile">
        <div class="profile-header">
          <button
            class="avatar-action"
            type="button"
            aria-label="更换头像"
            :disabled="avatarUploading"
            @click="triggerAvatarSelect"
          >
            <UserAvatar
              :src="profile.avatarKey"
              :name="profile.realName || profile.username"
              :size="68"
              alt="当前用户头像"
            />
            <span class="avatar-overlay" :class="{ 'is-uploading': avatarUploading }">
              <Camera :size="18" />
              <span>{{ avatarUploading ? '上传中' : '更换头像' }}</span>
            </span>
          </button>
          <input
            ref="avatarInputRef"
            class="avatar-file-input"
            type="file"
            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
            @change="handleAvatarChange"
          />
          <AvatarEditorDialog
            v-model="avatarEditorVisible"
            :file="avatarEditingFile"
            @confirm="handleAvatarEditorConfirm"
          />

          <div class="profile-heading">
            <h2>{{ displayName }}</h2>
            <p>{{ profile.username }}</p>
          </div>
        </div>

        <dl class="profile-list">
          <div>
            <dt>用户 ID</dt>
            <dd>{{ profile.id }}</dd>
          </div>
          <div>
            <dt>用户名</dt>
            <dd>{{ text(profile.username) }}</dd>
          </div>
          <div>
            <dt>真实姓名</dt>
            <dd>{{ text(profile.realName) }}</dd>
          </div>
          <div>
            <dt>性别</dt>
            <dd>{{ genderText(profile.gender) }}</dd>
          </div>
          <div>
            <dt>手机号</dt>
            <dd>{{ text(profile.mobile) }}</dd>
          </div>
          <div>
            <dt>邮箱</dt>
            <dd>{{ text(profile.email) }}</dd>
          </div>
          <div>
            <dt>最后登录 IP</dt>
            <dd>{{ text(profile.lastLoginIp) }}</dd>
          </div>
          <div>
            <dt>最后登录时间</dt>
            <dd>{{ time(profile.lastLoginTime) }}</dd>
          </div>
          <div>
            <dt>账号创建时间</dt>
            <dd>{{ time(profile.createTime) }}</dd>
          </div>
        </dl>
      </template>

      <div v-else-if="profileError" class="profile-error">
        <p>{{ profileError }}</p>
        <button type="button" @click="retryProfile">
          <RefreshCw :size="15" />
          重新加载
        </button>
      </div>
    </div>

    <div class="panel username-panel">
      <div class="username-head">
        <h2>修改用户名</h2>
        <p>修改成功后顶栏名称会同步更新。</p>
      </div>

      <el-form
        ref="usernameFormRef"
        class="username-form"
        label-position="top"
        :model="usernameForm"
        :rules="usernameRules"
        @submit.prevent="submitUsername"
      >
        <el-form-item label="新用户名" prop="newUsername">
          <el-input
            v-model="usernameForm.newUsername"
            maxlength="20"
            autocomplete="username"
            placeholder="4-20 位，以字母开头"
          />
        </el-form-item>

        <div class="username-actions">
          <button type="submit" :disabled="usernameSubmitting">
            {{ usernameSubmitting ? '正在提交' : '修改用户名' }}
          </button>
        </div>
      </el-form>
    </div>

    <div v-loading="rolesLoading" class="panel roles-panel">
      <div class="roles-head">
        <h2>已绑定角色</h2>
      </div>

      <div v-if="rolesError" class="roles-error">
        <p>{{ rolesError }}</p>
        <button type="button" @click="loadRoles">
          <RefreshCw :size="15" />
          重新加载
        </button>
      </div>

      <div v-else-if="roles.length === 0" class="roles-empty">暂无有效角色</div>

      <div v-else class="roles-tags">
        <span v-for="(role, index) in roles" :key="`${role}-${index}`" class="role-tag">
          {{ role }}
        </span>
      </div>
    </div>

    <div class="panel password-panel">
      <div class="password-head">
        <h2>修改密码</h2>
        <p>修改成功后需要重新登录。</p>
      </div>

      <el-form
        ref="passwordFormRef"
        class="password-form"
        label-position="top"
        :model="passwordForm"
        :rules="passwordRules"
        @submit.prevent="submitPassword"
      >
        <el-form-item label="原密码" prop="oldPassword">
          <el-input
            v-model="passwordForm.oldPassword"
            type="password"
            show-password
            autocomplete="current-password"
            placeholder="请输入原密码"
          />
        </el-form-item>

        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="passwordForm.newPassword"
            type="password"
            show-password
            maxlength="64"
            autocomplete="new-password"
            placeholder="8-64 位，包含字母和数字"
          />
        </el-form-item>

        <el-form-item label="确认新密码" prop="confirmPassword">
          <el-input
            v-model="passwordForm.confirmPassword"
            type="password"
            show-password
            maxlength="64"
            autocomplete="new-password"
            placeholder="请再次输入新密码"
          />
        </el-form-item>

        <div class="password-actions">
          <button type="submit" :disabled="passwordSubmitting">
            {{ passwordSubmitting ? '正在提交' : '修改密码' }}
          </button>
        </div>
      </el-form>
    </div>
  </section>
</template>

<style scoped>
.profile-page {
  display: grid;
  gap: 22px;
}

.panel {
  min-height: 180px;
  padding: 24px;
  border: 1px solid var(--ez-line);
  border-radius: 16px;
  background: var(--ez-surface);
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-bottom: 22px;
  border-bottom: 1px solid var(--ez-line);
}

.avatar-action {
  position: relative;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  cursor: pointer;
}

.avatar-action:disabled {
  cursor: default;
}

.avatar-action:focus-visible {
  outline: 2px solid var(--ez-primary);
  outline-offset: 3px;
}

.avatar-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  border-radius: 50%;
  color: #fff;
  font-size: 12px;
  background: rgba(38, 50, 77, 0.6);
  opacity: 0;
  transition: opacity 0.18s ease;
}

.avatar-action:hover .avatar-overlay,
.avatar-action:focus-visible .avatar-overlay,
.avatar-overlay.is-uploading {
  opacity: 1;
}

.avatar-file-input {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

.profile-heading h2 {
  margin: 0;
  font-size: 24px;
}

.profile-heading p {
  margin: 5px 0 0;
  color: var(--ez-muted);
  font-size: 13px;
}

.profile-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px 40px;
  margin: 22px 0 0;
}

.profile-list div {
  display: grid;
  grid-template-columns: 110px minmax(0, 1fr);
  gap: 12px;
  min-height: 42px;
  align-items: center;
  padding: 9px 0;
  border-bottom: 1px solid var(--ez-line);
}

.profile-list dt {
  color: var(--ez-muted);
}

.profile-list dd {
  margin: 0;
  min-width: 0;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.username-head h2 {
  margin: 0;
  font-size: 18px;
}

.username-head p {
  margin: 5px 0 16px;
  color: var(--ez-muted);
  font-size: 13px;
}

.username-form {
  max-width: 420px;
}

.username-actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 8px;
}

.username-actions button {
  display: inline-flex;
  align-items: center;
  height: 34px;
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

.username-actions button:hover:not(:disabled) {
  border-color: var(--ez-primary-dark);
  background: var(--ez-primary-dark);
}

.username-actions button:disabled {
  opacity: 0.72;
  cursor: not-allowed;
}

.profile-error,
.roles-error {
  display: grid;
  justify-items: center;
  gap: 12px;
  color: var(--ez-muted);
}

.profile-error p,
.roles-error p {
  margin: 0;
  color: var(--ez-danger);
}

.profile-error button,
.roles-error button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border: 1px solid var(--ez-line);
  border-radius: 7px;
  color: var(--ez-accent);
  background: var(--ez-surface);
  cursor: pointer;
}

.profile-error button:hover,
.roles-error button:hover {
  color: var(--ez-accent);
  background: var(--ez-surface-hover);
}

.roles-head h2 {
  margin: 0 0 12px;
  font-size: 18px;
}

.roles-head p {
  margin: 5px 0 16px;
  color: var(--ez-muted);
  font-size: 13px;
}

.roles-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.role-tag {
  display: inline-flex;
  align-items: center;
  height: 30px;
  padding: 0 12px;
  border-radius: 999px;
  color: var(--ez-accent);
  background: var(--ez-accent-bg);
  font-size: 13px;
  font-weight: 600;
}

.roles-empty {
  display: grid;
  min-height: 84px;
  align-content: center;
  color: var(--ez-muted);
}

.password-head h2 {
  margin: 0;
  font-size: 18px;
}

.password-head p {
  margin: 5px 0 16px;
  color: var(--ez-muted);
  font-size: 13px;
}

.password-form {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0 20px;
}

.password-actions {
  grid-column: 1 / -1;
  display: flex;
  justify-content: flex-end;
  padding-top: 8px;
}

.password-actions button {
  display: inline-flex;
  align-items: center;
  height: 34px;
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

.password-actions button:hover:not(:disabled) {
  border-color: var(--ez-primary-dark);
  background: var(--ez-primary-dark);
}

.password-actions button:disabled {
  opacity: 0.72;
  cursor: not-allowed;
}

@media (max-width: 720px) {
  .profile-list {
    grid-template-columns: 1fr;
  }

  .password-form {
    grid-template-columns: 1fr;
  }

  .password-actions {
    justify-content: stretch;
  }

  .password-actions button {
    width: 100%;
  }
}
</style>
