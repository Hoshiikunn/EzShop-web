<script setup lang="ts">
import EzwNotice from '@/components/EzwNotice.vue';

function goIndex() {
  uni.switchTab({ url: '/pages/index/index' });
}
</script>

<template>
  <view class="ezw-page">
    <view class="ezw-card">
      <EzwNotice
        icon="cart"
        title="购物车暂未开放，敬请期待"
        desc="加购与结算能力开发中；开市后这里会列出你挑好的商品。"
        action-text="去首页看看"
        @action="goIndex"
      />
    </view>
  </view>
</template>
