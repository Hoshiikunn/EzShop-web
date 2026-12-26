<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch, type Component } from 'vue';
import {
  BookmarkCheck,
  Camera,
  ChevronLeft,
  ChevronRight,
  FolderClock,
  MousePointerClick,
  Network,
  Settings2,
  ShieldCheck,
  SunMoon,
} from '@lucide/vue';

interface ShowcasePill {
  label: string;
  icon: Component;
}

interface ShowcaseSlide {
  title: string;
  subtitle: string;
  pills: ShowcasePill[];
}

const slides: ShowcaseSlide[] = [
  {
    title: '动态导航，权限到按钮',
    subtitle: '菜单树驱动路由与侧边栏，按钮按权限标识显隐。',
    pills: [
      { label: '动态菜单', icon: Network },
      { label: '页面权限', icon: ShieldCheck },
      { label: '按钮权限', icon: MousePointerClick },
    ],
  },
  {
    title: 'OSS 文件，全生命周期治理',
    subtitle: '上传登记、待清理标记、对账清理与签名链接。',
    pills: [
      { label: '配置管理', icon: Settings2 },
      { label: '头像上传', icon: Camera },
      { label: '文件治理', icon: FolderClock },
    ],
  },
  {
    title: '浅色深色，跟随系统',
    subtitle: '手动切换并记忆选择，启动内联脚本防闪烁。',
    pills: [
      { label: '深色模式', icon: SunMoon },
      { label: '防闪烁', icon: ShieldCheck },
      { label: '选择记忆', icon: BookmarkCheck },
    ],
  },
];

const AUTO_ADVANCE_MS = 6000;

const current = ref(0);
const fillKey = ref(0);
const hovered = ref(false);
const focused = ref(false);
const hidden = ref(false);
const compact = ref(false);
let timer: number | null = null;

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const paused = computed(() => hovered.value || focused.value || hidden.value || compact.value);

const compactQuery = window.matchMedia('(max-width: 880px)');

function go(index: number) {
  current.value = (index + slides.length) % slides.length;
  fillKey.value += 1;
  schedule();
}

function schedule() {
  if (timer) {
    window.clearTimeout(timer);
    timer = null;
  }

  if (reducedMotion() || paused.value) {
    return;
  }

  timer = window.setTimeout(() => go(current.value + 1), AUTO_ADVANCE_MS);
}

function handleVisibility() {
  hidden.value = document.hidden;
}

function handleCompact(event: MediaQueryListEvent) {
  compact.value = event.matches;
}

watch(paused, (value) => {
  if (value) {
    if (timer) {
      window.clearTimeout(timer);
      timer = null;
    }

    return;
  }

  fillKey.value += 1;
  schedule();
});

onMounted(() => {
  compact.value = compactQuery.matches;
  compactQuery.addEventListener('change', handleCompact);
  document.addEventListener('visibilitychange', handleVisibility);
  schedule();
});

onBeforeUnmount(() => {
  if (timer) {
    window.clearTimeout(timer);
  }

  compactQuery.removeEventListener('change', handleCompact);
  document.removeEventListener('visibilitychange', handleVisibility);
});
</script>

<template>
  <div
    class="showcase"
    :class="{ 'is-paused': paused }"
    aria-roledescription="carousel"
    aria-label="产品能力"
    @pointerenter="hovered = true"
    @pointerleave="hovered = false"
    @focusin="focused = true"
    @focusout="focused = false"
  >
    <Transition name="slide" mode="out-in">
      <div :key="current" class="slide">
        <svg class="art" viewBox="0 0 320 210" aria-hidden="true">
          <ellipse cx="160" cy="188" rx="104" ry="14" fill="#0e1330" opacity="0.5" />

          <g v-if="current === 0">
            <rect x="140" y="62" width="140" height="104" rx="10" fill="#8ea2ff" opacity="0.35" />
            <rect x="96" y="34" width="150" height="112" rx="10" fill="#ffffff" />
            <rect x="96" y="34" width="44" height="112" rx="10" fill="#8ea2ff" opacity="0.28" />
            <rect x="106" y="48" width="24" height="6" rx="3" fill="#2b53c8" opacity="0.7" />
            <rect x="106" y="64" width="24" height="5" rx="2.5" fill="#2b53c8" opacity="0.35" />
            <rect x="106" y="78" width="24" height="5" rx="2.5" fill="#2b53c8" opacity="0.35" />
            <rect x="106" y="92" width="24" height="5" rx="2.5" fill="#2b53c8" opacity="0.35" />
            <rect x="152" y="48" width="76" height="8" rx="4" fill="#2b53c8" opacity="0.6" />
            <rect x="152" y="66" width="60" height="6" rx="3" fill="#26324d" opacity="0.2" />
            <rect x="152" y="80" width="70" height="6" rx="3" fill="#26324d" opacity="0.2" />
            <rect x="152" y="100" width="40" height="14" rx="7" fill="#5eead4" opacity="0.8" />
            <rect x="52" y="118" width="46" height="34" rx="8" fill="#ffffff" opacity="0.92" />
            <circle cx="66" cy="135" r="5" fill="#5eead4" />
            <rect x="76" y="131" width="14" height="4" rx="2" fill="#26324d" opacity="0.3" />
            <path
              d="M98 135 C120 135 128 118 140 112"
              stroke="#8ea2ff"
              stroke-width="1.5"
              stroke-dasharray="3 5"
              fill="none"
            />
          </g>

          <g v-else-if="current === 1">
            <circle
              cx="160"
              cy="92"
              r="52"
              fill="none"
              stroke="#8ea2ff"
              stroke-opacity="0.55"
              stroke-width="1.5"
              stroke-dasharray="4 7"
            />
            <circle cx="160" cy="40" r="11" fill="#ffffff" />
            <circle cx="160" cy="40" r="4" fill="#5eead4" />
            <circle cx="205" cy="118" r="11" fill="#ffffff" />
            <circle cx="205" cy="118" r="4" fill="#8ea2ff" />
            <circle cx="115" cy="118" r="11" fill="#ffffff" />
            <circle cx="115" cy="118" r="4" fill="#2b53c8" />
            <rect x="140" y="72" width="40" height="40" rx="9" fill="#ffffff" />
            <ellipse cx="160" cy="74" rx="20" ry="6" fill="#8ea2ff" opacity="0.5" />
            <rect x="148" y="86" width="24" height="4" rx="2" fill="#26324d" opacity="0.25" />
            <rect x="148" y="96" width="18" height="4" rx="2" fill="#26324d" opacity="0.25" />
            <rect x="228" y="128" width="62" height="42" rx="8" fill="#ffffff" opacity="0.92" />
            <rect x="238" y="140" width="34" height="5" rx="2.5" fill="#2b53c8" opacity="0.6" />
            <rect x="238" y="152" width="42" height="4" rx="2" fill="#26324d" opacity="0.2" />
            <path
              d="M216 124 C224 128 226 132 228 138"
              stroke="#5eead4"
              stroke-width="1.5"
              stroke-dasharray="3 5"
              fill="none"
            />
          </g>

          <g v-else>
            <circle cx="160" cy="88" r="46" fill="#ffffff" />
            <path d="M160 42 A46 46 0 0 1 160 134 Z" fill="#171d3a" />
            <circle cx="146" cy="70" r="3" fill="#ffffff" opacity="0.9" />
            <circle cx="138" cy="92" r="2" fill="#ffffff" opacity="0.65" />
            <circle cx="150" cy="108" r="2.4" fill="#ffffff" opacity="0.8" />
            <circle cx="176" cy="76" r="7" fill="#5eead4" opacity="0.9" />
            <rect x="118" y="150" width="84" height="22" rx="11" fill="#ffffff" opacity="0.92" />
            <circle cx="188" cy="161" r="8" fill="#2b53c8" />
            <rect x="130" y="158" width="34" height="6" rx="3" fill="#26324d" opacity="0.25" />
            <rect x="56" y="58" width="42" height="30" rx="8" fill="#ffffff" opacity="0.85" />
            <circle cx="77" cy="73" r="6" fill="#8ea2ff" />
            <rect x="222" y="58" width="42" height="30" rx="8" fill="#171d3a" opacity="0.8" />
            <circle cx="243" cy="73" r="6" fill="#ffffff" opacity="0.85" />
          </g>
        </svg>

        <h2 class="slide-title">{{ slides[current].title }}</h2>
        <p class="slide-subtitle">{{ slides[current].subtitle }}</p>

        <ul class="chips">
          <li v-for="pill in slides[current].pills" :key="pill.label">
            <component :is="pill.icon" :size="14" />
            {{ pill.label }}
          </li>
        </ul>
      </div>
    </Transition>

    <div class="controls">
      <button type="button" class="control-button" aria-label="上一项" @click="go(current - 1)">
        <ChevronLeft :size="16" />
      </button>

      <div class="segments">
        <button
          v-for="(slide, index) in slides"
          :key="slide.title"
          type="button"
          class="segment"
          :class="{ active: index === current }"
          :aria-label="`第 ${index + 1} 项`"
          :aria-current="index === current ? 'true' : undefined"
          @click="go(index)"
        >
          <span v-if="index === current" :key="fillKey" class="segment-fill"></span>
        </button>
      </div>

      <button type="button" class="control-button" aria-label="下一项" @click="go(current + 1)">
        <ChevronRight :size="16" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.showcase {
  display: grid;
  justify-items: center;
  gap: 22px;
  flex: 1;
  align-content: center;
}

.slide {
  display: grid;
  justify-items: center;
  gap: 12px;
  text-align: center;
}

.art {
  width: min(340px, 72%);
  height: auto;
}

.slide-title {
  margin: 6px 0 0;
  color: #ffffff;
  font-size: clamp(22px, 2.4vw, 30px);
  font-weight: 700;
  letter-spacing: 0.01em;
}

.slide-subtitle {
  margin: 0;
  max-width: 46ch;
  color: rgba(230, 234, 255, 0.82);
  font-size: 14px;
}

.chips {
  display: flex;
  gap: 10px;
  margin: 6px 0 0;
  padding: 0;
  list-style: none;
}

.chips li {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(142, 162, 255, 0.18);
  color: #e6eaff;
  font-size: 13px;
}

.controls {
  display: flex;
  align-items: center;
  gap: 18px;
}

.control-button {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 50%;
  color: #ffffff;
  background: rgba(255, 255, 255, 0.14);
  cursor: pointer;
  transition: background 0.2s ease;
}

.control-button:hover {
  background: rgba(255, 255, 255, 0.24);
}

.segments {
  display: flex;
  align-items: center;
  gap: 8px;
}

.segment {
  position: relative;
  width: 34px;
  height: 3px;
  padding: 0;
  border: 0;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.28);
  cursor: pointer;
  overflow: hidden;
}

.segment.active {
  background: rgba(142, 162, 255, 0.45);
}

.control-button:focus-visible,
.segment:focus-visible {
  outline: 2px solid #8ea2ff;
  outline-offset: 2px;
}

.segment-fill {
  position: absolute;
  inset: 0;
  border-radius: 2px;
  background: linear-gradient(90deg, #8ea2ff, #5eead4);
  transform-origin: left;
  animation: segment-progress 6s linear forwards;
}

.is-paused .segment-fill {
  animation-play-state: paused;
}

@keyframes segment-progress {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

.slide-enter-active,
.slide-leave-active {
  transition:
    opacity 0.32s ease,
    transform 0.32s ease;
}

.slide-enter-from {
  opacity: 0;
  transform: translateX(26px);
}

.slide-leave-to {
  opacity: 0;
  transform: translateX(-26px);
}

@media (prefers-reduced-motion: reduce) {
  .slide-enter-active,
  .slide-leave-active,
  .control-button {
    transition: none;
  }

  .segment-fill {
    animation: none;
    transform: scaleX(1);
  }
}

@media (max-width: 880px) {
  .art {
    width: min(240px, 64%);
  }

  .controls {
    display: none;
  }

  .chips {
    display: none;
  }
}
</style>
