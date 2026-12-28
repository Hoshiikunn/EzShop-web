<script setup lang="ts">
import { computed } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import EzwButton from '@/components/EzwButton.vue';
import EzwRow from '@/components/EzwRow.vue';
import { useMemberStore } from '@/stores/member';
import { formatGmt8 } from '@/utils/time';

const member = useMemberStore();
const loggedIn = computed(() => member.isAuthenticated);
const expiresText = computed(() => (member.session ? formatGmt8(member.session.expiresAt) : ''));

onShow(() => {
  member.clearExpired();
});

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
  uni.showToast({ title: '已退出登录', icon: 'none' });
}
</script>

<template>
  <view class="ezw-page">
    <view v-if="!loggedIn" class="ezw-card login-card">
      <image class="login-glyph" src="/static/icons/user-accent.png" mode="aspectFit" />
      <text class="ezw-title">登录 EzShop 顾客端</text>
      <text class="ezw-sub login-sub">微信一键登录，建立会员会话；仅用于演示环境。</text>
      <EzwButton
        text="微信一键登录"
        loading-text="登录中…"
        :loading="member.loggingIn"
        @tap="onLogin"
      />
      <text v-if="member.loginError" class="login-error" role="alert">{{ member.loginError }}</text>
    </view>

    <view v-if="!loggedIn" class="ezw-card">
      <EzwRow icon="receipt" label="我的订单" tag="开发中" disabled />
      <EzwRow icon="map-pin" label="收货地址" tag="开发中" disabled />
      <EzwRow icon="settings" label="设置" tag="开发中" disabled />
    </view>

    <template v-else>
      <view class="ezw-card">
        <view class="member-head">
          <view class="member-avatar">
            <image
              class="member-avatar-icon"
              src="/static/icons/user-accent.png"
              mode="aspectFit"
            />
          </view>
          <view class="member-meta">
            <text class="member-name">{{ member.session?.nickname }}</text>
            <text class="ezw-sub">会员 ID {{ member.session?.memberId }}</text>
          </view>
        </view>
        <view class="member-line">
          <text class="ezw-sub">会话有效期至</text>
          <text class="member-value">{{ expiresText }}</text>
        </view>
      </view>

      <view class="ezw-card">
        <EzwRow icon="receipt" label="我的订单" tag="开发中" disabled />
        <EzwRow icon="map-pin" label="收货地址" tag="开发中" disabled />
        <EzwRow icon="settings" label="设置" tag="开发中" disabled />
      </view>

      <EzwButton type="danger" text="退出登录" @tap="onLogout" />
    </template>
  </view>
</template>

<style scoped>
.login-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
  padding: 56rpx 32rpx;
  text-align: center;
}
.login-glyph {
  width: 96rpx;
  height: 96rpx;
}
.login-sub {
  margin-bottom: 16rpx;
}
.login-error {
  font-size: 24rpx;
  color: var(--ezw-danger);
}
.member-head {
  display: flex;
  align-items: center;
  gap: 24rpx;
}
.member-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  background: var(--ezw-accent-tint);
  flex-shrink: 0;
}
.member-avatar-icon {
  width: 48rpx;
  height: 48rpx;
}
.member-meta {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
  min-width: 0;
}
.member-name {
  font-size: 32rpx;
  font-weight: 600;
  word-break: break-all;
}
.member-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  margin-top: 24rpx;
  padding-top: 24rpx;
  border-top: 2rpx solid var(--ezw-line);
}
.member-value {
  font-size: 24rpx;
  color: var(--ezw-ink-2);
  font-variant-numeric: tabular-nums;
}
</style>
