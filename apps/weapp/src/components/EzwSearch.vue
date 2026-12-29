<script setup lang="ts">
withDefaults(defineProps<{ placeholder?: string }>(), {
  placeholder: '商品搜索暂未开放',
});
</script>

<template>
  <view class="ezw-search">
    <image class="ezw-search-icon" src="/static/icons/search-muted.png" mode="aspectFit" />
    <text class="ezw-search-text">{{ placeholder }}</text>
  </view>
</template>

<style scoped>
.ezw-search {
  display: flex;
  align-items: center;
  gap: 16rpx;
  height: 72rpx;
  padding: 0 28rpx;
  background: var(--ezw-surface);
  border: 2rpx solid var(--ezw-line);
  border-radius: var(--ezw-pill);
}
.ezw-search-icon {
  width: 32rpx;
  height: 32rpx;
  flex-shrink: 0;
}
.ezw-search-text {
  font-size: 26rpx;
  color: var(--ezw-ink-2);
}
</style>
