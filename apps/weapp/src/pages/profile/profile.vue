<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, ref } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import EzwButton from '@/components/EzwButton.vue';
import EzwIconCell from '@/components/EzwIconCell.vue';
import EzwRow from '@/components/EzwRow.vue';
import { memberApi } from '@/api/member';
import { useMemberStore } from '@/stores/member';
import { prepareAvatarUpload } from '@/utils/avatar-image';
import { validateNickname } from '@/utils/nickname';
import { formatGmt8 } from '@/utils/time';

const member = useMemberStore();
const instance = getCurrentInstance();
const loggedIn = computed(() => member.isAuthenticated);
const expiresText = computed(() => (member.session ? formatGmt8(member.session.expiresAt) : ''));

const actionBusy = ref(false);
const canvasPx = ref(300);
const displayNickname = computed(() => member.profile?.nickname ?? member.session?.nickname ?? '');

onShow(async () => {
  await member.refreshSession();
  await loadProfile();
});

async function loadProfile() {
  try {
    await member.loadProfile();
  } catch (error) {
    uni.showToast({
      title: error instanceof Error ? error.message : '资料加载失败',
      icon: 'none',
    });
  }
}

function toast(title: string) {
  uni.showToast({ title, icon: 'none' });
}

async function editNickname() {
  if (actionBusy.value || !member.isAuthenticated) {
    return;
  }
  const current = displayNickname.value;
  const answered = await new Promise<{ confirm: boolean; content?: string }>((resolve) => {
    uni.showModal({
      title: '修改昵称',
      editable: true,
      placeholderText: '请输入新昵称',
      content: current,
      success: (res) => resolve({ confirm: Boolean(res.confirm), content: res.content }),
      fail: () => resolve({ confirm: false }),
    });
  });
  if (!answered.confirm) {
    return;
  }

  const next = (answered.content ?? '').trim();
  const invalid = validateNickname(next);
  if (invalid) {
    toast(invalid);
    return;
  }
  if (next === current) {
    toast('昵称未变化');
    return;
  }

  actionBusy.value = true;
  try {
    await memberApi.changeNickname(next);
    member.syncNickname(next);
    await loadProfile();
  } catch (error) {
    toast(error instanceof Error ? error.message : '昵称修改失败');
  } finally {
    actionBusy.value = false;
  }
}

async function changeAvatar() {
  if (actionBusy.value || !member.isAuthenticated) {
    return;
  }
  const chosen = await new Promise<UniApp.ChooseImageSuccessCallbackResult | null>((resolve) => {
    uni.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: resolve,
      fail: () => resolve(null),
    });
  });
  const tempFiles = chosen?.tempFiles;
  // uni 类型声明为联合且成员缺 path，按运行时结构窄化
  const file = (Array.isArray(tempFiles) ? tempFiles[0] : tempFiles) as
    { path?: string; size?: number } | undefined;
  if (!file || !file.path) {
    return;
  }
  if ((file.size ?? 0) > 2 * 1024 * 1024) {
    toast('头像不能超过 2MB');
    return;
  }
  const extension = (file.path.split('.').pop() ?? '').toLowerCase();
  if (!['jpg', 'jpeg', 'png'].includes(extension)) {
    toast('头像仅支持 jpg/jpeg/png');
    return;
  }

  actionBusy.value = true;
  try {
    const prepared = await prepareAvatarUpload(file.path, {
      canvasId: 'avatar-canvas',
      instance: instance?.proxy,
      resizeCanvas: async (px) => {
        canvasPx.value = px;
        await nextTick();
      },
    });
    if (!prepared) {
      return;
    }
    await memberApi.changeAvatar(prepared);
    await loadProfile();
  } catch (error) {
    toast(error instanceof Error ? error.message : '头像更换失败');
  } finally {
    actionBusy.value = false;
  }
}

function onAvatarTap() {
  if (loggedIn.value) {
    void changeAvatar();
  }
}

onLoad((options) => {
  // #ifdef H5
  if (import.meta.env.DEV && options?.demo === '1') {
    member.seedDemo();
  }
  // #endif
});

async function onLogin() {
  try {
    await member.login();
  } catch {
    // 失败原因经 loginError 行内直显
  }
}

async function onLogout() {
  const confirmed = await new Promise<boolean>((resolve) => {
    uni.showModal({
      title: '退出登录',
      content: '退出后需重新微信登录才能恢复会话。',
      confirmText: '退出',
      cancelText: '取消',
      confirmColor: '#b42318',
      success: (res) => resolve(Boolean(res.confirm)),
      fail: () => resolve(false),
    });
  });
  if (!confirmed) {
    return;
  }

  await member.logout();
  // 退出反馈用页面状态变化（guest 头部带 + 登录按钮），不叠即时 toast。
}
</script>

<template>
  <view class="ezw-page">
    <view class="ezw-band">
      <view class="member-head">
        <view class="member-avatar" :class="{ 'is-tappable': loggedIn }" @tap="onAvatarTap">
          <image
            v-if="loggedIn && member.profile?.avatarKey"
            class="member-avatar-img"
            :src="member.profile?.avatarKey ?? ''"
            mode="aspectFill"
          />
          <image
            v-else
            class="member-avatar-icon"
            src="/static/icons/user-paper.png"
            mode="aspectFit"
          />
          <view v-if="loggedIn" class="avatar-badge">
            <image
              class="avatar-badge-icon"
              src="/static/icons/camera-paper.png"
              mode="aspectFit"
            />
          </view>
        </view>
        <view class="member-meta">
          <text class="member-name">{{ loggedIn ? displayNickname : '未登录' }}</text>
          <text class="member-sub">
            {{ loggedIn ? `会员 ID ${member.session?.memberId}` : '微信一键登录，建立会员会话' }}
          </text>
        </view>
      </view>
    </view>

    <template v-if="!loggedIn">
      <EzwButton
        text="微信一键登录"
        loading-text="登录中…"
        :loading="member.loggingIn"
        @press="onLogin"
      />
      <text v-if="member.loginError" class="login-error" role="alert">{{ member.loginError }}</text>
      <view class="ezw-card">
        <EzwRow icon="receipt" label="我的订单" tag="开发中" disabled />
        <EzwRow icon="map-pin" label="收货地址" tag="开发中" disabled />
        <EzwRow icon="settings" label="设置" tag="开发中" disabled />
      </view>
    </template>

    <template v-else>
      <view class="ezw-card session-card">
        <text class="ezw-sub">会话有效期至</text>
        <text class="session-value">{{ expiresText }}</text>
      </view>

      <view class="ezw-card">
        <text class="ezw-title grid-title">我的订单</text>
        <view class="grid">
          <EzwIconCell icon="receipt" label="待付款" tag="开发中" disabled />
          <EzwIconCell icon="package" label="待发货" tag="开发中" disabled />
          <EzwIconCell icon="truck" label="待收货" tag="开发中" disabled />
          <EzwIconCell icon="check" label="评价" tag="开发中" disabled />
        </view>
      </view>

      <view class="ezw-card">
        <EzwRow icon="user" label="修改昵称" @press="editNickname" />
        <EzwRow icon="map-pin" label="收货地址" tag="开发中" disabled />
        <EzwRow icon="settings" label="设置" tag="开发中" disabled />
      </view>

      <EzwButton type="danger" text="退出登录" @press="onLogout" />
    </template>

    <canvas
      canvas-id="avatar-canvas"
      class="avatar-canvas"
      :style="{ width: canvasPx + 'px', height: canvasPx + 'px' }"
    />
  </view>
</template>

<style scoped>
.member-head {
  display: flex;
  align-items: center;
  gap: 24rpx;
}
.member-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 112rpx;
  height: 112rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.18);
  flex-shrink: 0;
}
.member-avatar-icon {
  width: 52rpx;
  height: 52rpx;
}
.member-avatar-img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
}
.member-avatar {
  position: relative;
}
.is-tappable {
  cursor: pointer;
}
.avatar-badge {
  position: absolute;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
}
.avatar-badge-icon {
  width: 20rpx;
  height: 20rpx;
}
.avatar-canvas {
  position: fixed;
  left: -9999px;
  top: 0;
}
.member-meta {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  min-width: 0;
}
.member-name {
  font-size: 36rpx;
  font-weight: 700;
  line-height: 1.2;
  word-break: break-all;
}
.member-sub {
  font-size: 24rpx;
  color: #ffffff;
  word-break: break-all;
}
.login-error {
  font-size: 24rpx;
  color: var(--ezw-danger);
  text-align: center;
}
.session-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
}
.session-value {
  font-size: 26rpx;
  color: var(--ezw-ink-2);
  font-variant-numeric: tabular-nums;
}
.grid-title {
  margin-bottom: 24rpx;
}
.grid {
  display: flex;
}
</style>
