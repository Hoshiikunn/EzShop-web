<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    text: string;
    type?: 'primary' | 'secondary' | 'danger';
    loading?: boolean;
    loadingText?: string;
    disabled?: boolean;
  }>(),
  { type: 'primary', loading: false, loadingText: '处理中…', disabled: false },
);

// 事件名避开原生 tap：mp 端原生 tap 会冒泡穿过组件边界，与自定义同名事件叠加导致双触发
const emit = defineEmits<{ press: [] }>();

function onTap() {
  if (props.disabled || props.loading) {
    return;
  }
  emit('press');
}
</script>

<template>
  <button
    class="ezw-btn"
    :class="[`is-${type}`, { 'is-loading': loading, 'is-disabled': disabled }]"
    :disabled="disabled || loading"
    :hover-class="disabled || loading ? 'none' : 'ezw-btn-hover'"
    :hover-stay-time="120"
    @tap="onTap"
  >
    <text>{{ loading ? loadingText : text }}</text>
  </button>
</template>

<style scoped>
.ezw-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 88rpx;
  border: none;
  border-radius: var(--ezw-pill);
  font-size: 30rpx;
  font-weight: 600;
  line-height: 1;
  transition:
    background-color 0.18s ease-out,
    opacity 0.18s ease-out;
}
.ezw-btn::after {
  border: none;
}
.is-primary {
  background: var(--ezw-accent);
  color: #ffffff;
}
.is-secondary {
  background: var(--ezw-surface);
  color: var(--ezw-ink);
  border: 2rpx solid var(--ezw-line);
}
.is-danger {
  background: var(--ezw-danger-tint);
  color: var(--ezw-danger);
}
.ezw-btn-hover.is-primary {
  background: var(--ezw-accent-press);
}
.ezw-btn-hover.is-secondary {
  background: var(--ezw-bg);
}
.ezw-btn-hover.is-danger {
  background: #fbd9d5;
}
.is-loading {
  opacity: 0.8;
}
.is-disabled {
  opacity: 0.55;
}
</style>
