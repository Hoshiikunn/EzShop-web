<script setup lang="ts">
import { computed } from 'vue';
import { Moon, Sun } from 'lucide-vue-next';
import { useThemeStore } from '@/stores/theme';

const themeStore = useThemeStore();
const isDark = computed(() => themeStore.isDark);
const actionLabel = computed(() => (isDark.value ? '切换到浅色模式' : '切换到深色模式'));
</script>

<template>
  <el-tooltip :content="actionLabel" placement="bottom">
    <button
      class="theme-toggle"
      type="button"
      :aria-label="actionLabel"
      @click="themeStore.toggle()"
    >
      <!-- 图标表示点击后会切换到的外观：浅色时显示月亮，深色时显示太阳 -->
      <Sun v-if="isDark" :size="17" />
      <Moon v-else :size="17" />
    </button>
  </el-tooltip>
</template>

<style scoped>
.theme-toggle {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  padding: 0;
  border: 1px solid var(--ez-line);
  border-radius: 9px;
  color: var(--ez-ink-soft);
  background: var(--ez-surface);
  cursor: pointer;
  transition:
    color 0.2s ease,
    border-color 0.2s ease,
    background 0.2s ease;
}

.theme-toggle:hover {
  color: var(--ez-accent);
  border-color: var(--ez-accent-line);
  background: var(--ez-surface-hover);
}

.theme-toggle:focus-visible {
  outline: 2px solid var(--ez-primary);
  outline-offset: 2px;
}

/*
 * 切换时按钮不随整页淡入淡出，而是单独过渡（旧图标转出、新图标转入），
 * 对应的动画定义在全局样式 main.css 的 ::view-transition-*(theme-toggle) 中。
 */
.theme-toggle {
  view-transition-name: theme-toggle;
}
</style>
