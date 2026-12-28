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
  <view class="ezw-empty">
    <image class="ezw-empty-icon" :src="`/static/icons/${icon}-muted.png`" mode="aspectFit" />
    <text class="ezw-empty-title">{{ title }}</text>
    <text class="ezw-empty-desc">{{ desc }}</text>
    <view v-if="actionText" class="ezw-empty-action">
      <EzwButton
        :text="actionText"
        type="secondary"
        :disabled="actionDisabled"
        @tap="emit('action')"
      />
    </view>
  </view>
</template>

<style scoped>
.ezw-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
  padding: 72rpx 32rpx;
  text-align: center;
}
.ezw-empty-icon {
  width: 120rpx;
  height: 120rpx;
}
.ezw-empty-title {
  font-size: 30rpx;
  font-weight: 600;
}
.ezw-empty-desc {
  font-size: 24rpx;
  color: var(--ezw-ink-2);
  max-width: 480rpx;
}
.ezw-empty-action {
  width: 320rpx;
  margin-top: 16rpx;
}
</style>
