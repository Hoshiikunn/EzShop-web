<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    icon: string;
    label: string;
    tag?: string;
    disabled?: boolean;
    chevron?: boolean;
    iconVariant?: 'default' | 'muted' | 'accent' | 'success';
  }>(),
  { tag: '', disabled: false, chevron: true, iconVariant: 'default' },
);

const emit = defineEmits<{ press: [] }>();

const iconSrc = computed(() => {
  const suffix = props.disabled
    ? '-disabled'
    : props.iconVariant === 'default'
      ? ''
      : `-${props.iconVariant}`;
  return `/static/icons/${props.icon}${suffix}.png`;
});

function onTap() {
  if (!props.disabled) {
    emit('press');
  }
}
</script>

<template>
  <view
    class="ezw-row"
    :class="{ 'is-disabled': disabled }"
    :hover-class="disabled ? 'none' : 'ezw-row-hover'"
    :hover-stay-time="120"
    @tap="onTap"
  >
    <image class="ezw-row-icon" :src="iconSrc" mode="aspectFit" />
    <text class="ezw-row-label">{{ label }}</text>
    <text v-if="tag" class="ezw-row-tag" :class="{ 'is-live': tag === '可用' }">{{ tag }}</text>
    <image
      v-if="chevron && !disabled"
      class="ezw-row-chevron"
      src="/static/icons/chevron-right-muted.png"
      mode="aspectFit"
    />
  </view>
</template>

<style scoped>
.ezw-row {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 26rpx 0;
  border-bottom: 2rpx solid var(--ezw-line);
  transition: background-color 0.18s ease-out;
}
.ezw-row:last-child {
  border-bottom: none;
}
.ezw-row-hover {
  background: var(--ezw-bg);
}
.ezw-row-icon {
  width: 40rpx;
  height: 40rpx;
  flex-shrink: 0;
}
.ezw-row-label {
  flex: 1;
  font-size: 28rpx;
}
.is-disabled .ezw-row-label {
  color: var(--ezw-ink-3);
}
.ezw-row-tag {
  flex-shrink: 0;
  padding: 4rpx 16rpx;
  border-radius: var(--ezw-pill);
  font-size: 22rpx;
  background: var(--ezw-bg);
  color: var(--ezw-ink-2);
}
.ezw-row-tag.is-live {
  background: var(--ezw-success-tint);
  color: var(--ezw-success);
}
.ezw-row-chevron {
  width: 32rpx;
  height: 32rpx;
  flex-shrink: 0;
}
</style>
