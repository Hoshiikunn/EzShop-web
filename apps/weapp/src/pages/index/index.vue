<script setup lang="ts">
import { computed } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import EzwButton from '@/components/EzwButton.vue';
import EzwRow from '@/components/EzwRow.vue';
import { useMemberStore } from '@/stores/member';

const member = useMemberStore();
const loggedIn = computed(() => member.isAuthenticated);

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

    <view class="ezw-card">
      <text class="ezw-title">当前能力</text>
      <text class="ezw-sub card-sub">商品域契约接入中，下列状态如实标注。</text>
      <view class="rows">
        <EzwRow
          icon="check"
          icon-variant="success"
          label="微信一键登录"
          tag="可用"
          @tap="goProfile"
        />
        <EzwRow
          icon="user"
          icon-variant="success"
          label="会员会话保持与失效处理"
          tag="可用"
          @tap="goProfile"
        />
        <EzwRow icon="logout" icon-variant="success" label="退出登录" tag="可用" @tap="goProfile" />
        <EzwRow icon="package" label="商品浏览" tag="开发中" disabled />
        <EzwRow icon="cart" label="加购与结算" tag="开发中" disabled />
        <EzwRow icon="receipt" label="订单与评价" tag="开发中" disabled />
      </view>
    </view>

    <EzwButton :text="loggedIn ? '查看我的会话' : '去我的登录'" @tap="goProfile" />
    <text class="ezw-sub foot">EzShop 个人练手项目 · 演示环境</text>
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
  border-radius: 999rpx;
  background: var(--ezw-accent-tint);
  color: var(--ezw-accent);
  font-size: 22rpx;
}
.card-sub {
  margin-top: 8rpx;
}
.rows {
  margin-top: 16rpx;
}
.foot {
  text-align: center;
}
</style>
