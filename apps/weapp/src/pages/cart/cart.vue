<script setup lang="ts">
import EzwEmpty from '@/components/EzwEmpty.vue';

function goIndex() {
  uni.switchTab({ url: '/pages/index/index' });
}
</script>

<template>
  <view class="ezw-page">
    <view class="ezw-card">
      <EzwEmpty
        icon="cart"
        title="购物车还是空的"
        desc="加购与结算能力开发中；商品域契约落地后，这里会列出你挑好的商品。"
        action-text="去首页看看"
        @action="goIndex"
      />
    </view>
  </view>
</template>
