<script setup lang="ts">
import EzwButton from '@/components/EzwButton.vue';

withDefaults(
  defineProps<{
    icon: string;
    title: string;
    desc: string;
    actionText?: string;
    actionDisabled?: boolean;
  }>(),
  { actionText: '', actionDisabled: false },
);

const emit = defineEmits<{ action: [] }>();
</script>

<template>
  <view class="ezw-notice">
    <view class="ezw-notice-emblem">
      <image class="ezw-notice-icon" :src="`/static/icons/${icon}-accent.png`" mode="aspectFit" />
    </view>
    <text class="ezw-notice-title">{{ title }}</text>
    <text class="ezw-notice-desc">{{ desc }}</text>
    <view v-if="actionText" class="ezw-notice-action">
      <EzwButton :text="actionText" :disabled="actionDisabled" @press="emit('action')" />
    </view>
  </view>
</template>

<style scoped>
.ezw-notice {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20rpx;
  padding: 64rpx 32rpx;
  text-align: center;
}
.ezw-notice-emblem {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 160rpx;
  height: 160rpx;
  border-radius: 50%;
  background: var(--ezw-accent-tint);
}
.ezw-notice-icon {
  width: 72rpx;
  height: 72rpx;
}
.ezw-notice-title {
  font-size: 36rpx;
  font-weight: 700;
  line-height: 1.3;
}
.ezw-notice-desc {
  font-size: 26rpx;
  color: var(--ezw-ink-2);
  max-width: 520rpx;
}
.ezw-notice-action {
  width: 400rpx;
  margin-top: 16rpx;
}
</style>
