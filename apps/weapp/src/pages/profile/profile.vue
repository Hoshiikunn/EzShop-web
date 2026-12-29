<script setup lang="ts">
import { computed } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import EzwButton from '@/components/EzwButton.vue';
import EzwIconCell from '@/components/EzwIconCell.vue';
import EzwRow from '@/components/EzwRow.vue';
import { useMemberStore } from '@/stores/member';
import { formatGmt8 } from '@/utils/time';

const member = useMemberStore();
const loggedIn = computed(() => member.isAuthenticated);
const expiresText = computed(() => (member.session ? formatGmt8(member.session.expiresAt) : ''));

onShow(() => {
  void member.refreshSession();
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
  // 退出反馈用页面状态变化（guest 头部带 + 登录按钮），不叠即时 toast。
}
</script>

<template>
  <view class="ezw-page">
    <view class="ezw-band">
      <view class="member-head">
        <view class="member-avatar">
          <image class="member-avatar-icon" src="/static/icons/user-paper.png" mode="aspectFit" />
        </view>
        <view class="member-meta">
          <text class="member-name">{{ loggedIn ? member.session?.nickname : '未登录' }}</text>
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
        <EzwRow icon="map-pin" label="收货地址" tag="开发中" disabled />
        <EzwRow icon="settings" label="设置" tag="开发中" disabled />
      </view>

      <EzwButton type="danger" text="退出登录" @press="onLogout" />
    </template>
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
