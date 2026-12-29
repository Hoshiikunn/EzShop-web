<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    icon: string;
    label: string;
    tag?: string;
    disabled?: boolean;
    variant?: 'default' | 'accent' | 'success';
  }>(),
  { tag: '', disabled: false, variant: 'default' },
);

const emit = defineEmits<{ press: [] }>();

const iconSrc = computed(() => {
  const suffix = props.disabled
    ? '-disabled'
    : props.variant === 'default'
      ? ''
      : `-${props.variant}`;
  return `/static/icons/${props.icon}${suffix}.png`;
});

const circleClass = computed(() =>
  props.disabled ? 'is-off' : props.variant === 'success' ? 'is-live' : 'is-warm',
);

function onTap() {
  if (!props.disabled) {
    emit('press');
  }
}
</script>

<template>
  <view
    class="ezw-cell"
    :class="{ 'is-disabled': disabled }"
    :hover-class="disabled ? 'none' : 'ezw-cell-hover'"
    :hover-stay-time="120"
    @tap="onTap"
  >
    <view class="ezw-cell-circle" :class="circleClass">
      <image class="ezw-cell-icon" :src="iconSrc" mode="aspectFit" />
    </view>
    <text class="ezw-cell-label">{{ label }}</text>
    <text v-if="tag" class="ezw-cell-tag" :class="{ 'is-live': tag === '可用' }">{{ tag }}</text>
  </view>
</template>

<style scoped>
.ezw-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
  flex: 1;
  min-width: 0;
  padding: 8rpx 0;
  border-radius: var(--ezw-radius-sm);
  transition: background-color 0.18s ease-out;
}
.ezw-cell-hover {
  background: var(--ezw-bg);
}
.ezw-cell-circle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
}
.is-warm {
  background: var(--ezw-accent-tint);
}
.is-live {
  background: var(--ezw-success-tint);
}
.is-off {
  background: var(--ezw-bg);
}
.ezw-cell-icon {
  width: 44rpx;
  height: 44rpx;
}
.ezw-cell-label {
  font-size: 24rpx;
  color: var(--ezw-ink);
}
.is-disabled .ezw-cell-label {
  color: var(--ezw-ink-3);
}
.ezw-cell-tag {
  font-size: 20rpx;
  color: var(--ezw-ink-2);
}
.ezw-cell-tag.is-live {
  color: var(--ezw-success);
}
</style>
