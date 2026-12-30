<script setup lang="ts">
import { computed } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import EzwIconCell from '@/components/EzwIconCell.vue';
import EzwNotice from '@/components/EzwNotice.vue';
import EzwSearch from '@/components/EzwSearch.vue';
import { useMemberStore } from '@/stores/member';

const member = useMemberStore();
const appVersion = __APP_VERSION__;
const loggedIn = computed(() => member.isAuthenticated);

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

function goProfile() {
  uni.switchTab({ url: '/pages/profile/profile' });
}
</script>

<template>
  <view class="ezw-page">
    <view class="brand">
      <text class="brand-name">EzShop</text>
      <text class="brand-tag">顾客端</text>
    </view>

    <EzwSearch />

    <view class="ezw-card">
      <EzwNotice
        icon="store"
        title="首页暂未开放，敬请期待"
        desc="商品域契约接入后开市；当前可先微信登录，建立会员会话。"
        :action-text="loggedIn ? '查看我的会话' : '去我的登录'"
        @action="goProfile"
      />
    </view>

    <view class="ezw-card">
      <text class="ezw-title grid-title">逛市集</text>
      <view class="grid">
        <EzwIconCell icon="user" variant="success" label="会员会话" tag="可用" @press="goProfile" />
        <EzwIconCell icon="package" label="商品浏览" tag="开发中" disabled />
        <EzwIconCell icon="cart" label="加购结算" tag="开发中" disabled />
        <EzwIconCell icon="receipt" label="订单评价" tag="开发中" disabled />
      </view>
    </view>

    <text class="ezw-sub foot">EzShop 个人练手项目 · 演示环境 · v{{ appVersion }}</text>
  </view>
</template>

<style scoped>
.brand {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 8rpx 8rpx 0;
}
.brand-name {
  font-size: 44rpx;
  font-weight: 700;
  line-height: 1.2;
}
.brand-tag {
  padding: 4rpx 16rpx;
  border-radius: var(--ezw-pill);
  background: var(--ezw-accent-tint);
  color: var(--ezw-accent);
  font-size: 22rpx;
}
.grid-title {
  margin-bottom: 24rpx;
}
.grid {
  display: flex;
}
.foot {
  text-align: center;
}
</style>
