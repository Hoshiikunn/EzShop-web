<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { MoveHorizontal, RefreshCw, ShieldCheck, X } from '@lucide/vue';
import { captchaApi } from '@/api/auth';
import type { CaptchaChallenge } from '@/types/api';
import {
  buildCaptchaTrackData,
  maxSliderPieceOffset,
  sliderVerifyMaxProgress,
  screenOffsetToImagePx,
  type DragSample,
} from '@/utils/slider-captcha';

/** 与 CSS 固定尺寸保持一致：滑轨高 40px、手柄宽 40px */
const HANDLE_WIDTH = 40;
/** jsdom 等无布局环境下 getBoundingClientRect 宽度为 0 时的兜底宽度 */
const FALLBACK_STAGE_WIDTH = 320;
const KEYBOARD_STEP_PX = 8;

const props = defineProps<{
  modelValue: boolean;
  /** 登录阶段安全验证失败时回传给弹窗，重新打开后先展示并换新图 */
  loginError?: string;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  verified: [token: string];
}>();

const stageRef = ref<HTMLElement | null>(null);
const handleRef = ref<HTMLButtonElement | null>(null);

const challenge = ref<CaptchaChallenge | null>(null);
const loading = ref(false);
const verifying = ref(false);
const dragging = ref(false);
const loadError = ref('');
const hintMessage = ref('');
/** 手柄行程完成比例 0..1：同时驱动手柄位置、拼图位置与轨迹位移，保证三者严格同步 */
const progress = ref(0);

let openSeq = 0;
let fetchSeq = 0;
let startClientX = 0;
let startTimeEpoch = 0;
let startTimePerf = 0;
let clockStarted = false;
let samples: DragSample[] = [];

const statusMessage = computed(() => loadError.value || hintMessage.value);
const controlsDisabled = computed(() => loading.value || verifying.value || !challenge.value);
const stageStyle = computed(() => {
  const item = challenge.value;
  return {
    aspectRatio: item ? `${item.backgroundImageWidth} / ${item.backgroundImageHeight}` : '5 / 3',
  };
});
const pieceWidthPercent = computed(() => {
  const item = challenge.value;
  if (!item || item.backgroundImageWidth <= 0) {
    return 0;
  }
  return (item.templateImageWidth / item.backgroundImageWidth) * 100;
});
const verifyMaxProgress = computed(() => {
  const item = challenge.value;
  if (!item || item.backgroundImageWidth <= 0) {
    return 0.95;
  }
  return sliderVerifyMaxProgress(item.backgroundImageWidth, item.templateImageWidth);
});
/** 滑块进度映射：verifyMaxProgress 对齐最大可达缺口，满行程保留明确的右边界过冲。 */
const mappedProgress = computed(() =>
  verifyMaxProgress.value > 0 ? progress.value / verifyMaxProgress.value : 0,
);
const pieceMaxTravelPercent = computed(() => {
  const item = challenge.value;
  if (!item || item.backgroundImageWidth <= 0) {
    return 0;
  }
  return (
    (maxSliderPieceOffset(item.backgroundImageWidth, item.templateImageWidth) /
      item.backgroundImageWidth) *
    100
  );
});
const pieceStyle = computed(() => ({
  width: `${pieceWidthPercent.value}%`,
  left: `calc(${pieceMaxTravelPercent.value}% * ${mappedProgress.value})`,
  top: '0px',
}));
const handleStyle = computed(() => ({
  left: `calc((100% - ${HANDLE_WIDTH}px) * ${progress.value})`,
}));
const fillStyle = computed(() => ({
  width: `calc(${HANDLE_WIDTH}px + (100% - ${HANDLE_WIDTH}px) * ${progress.value})`,
}));
const handleAriaMax = computed(() => {
  const width = currentStageWidth();
  return Math.max(0, Math.round(width - HANDLE_WIDTH));
});
const handleAriaNow = computed(() => Math.round(progress.value * handleAriaMax.value));

function currentStageWidth(): number {
  return stageRef.value?.getBoundingClientRect().width || FALLBACK_STAGE_WIDTH;
}

function currentImageOffset(): number {
  const item = challenge.value;
  if (!item || item.backgroundImageWidth <= 0) {
    return 0;
  }
  const stageWidth = currentStageWidth();
  const maxPieceScreenOffset =
    (maxSliderPieceOffset(item.backgroundImageWidth, item.templateImageWidth) /
      item.backgroundImageWidth) *
    stageWidth;
  const pieceScreenOffset = maxPieceScreenOffset * mappedProgress.value;
  return screenOffsetToImagePx(pieceScreenOffset, stageWidth, item.backgroundImageWidth);
}

function ensureClock() {
  if (!clockStarted) {
    clockStarted = true;
    startTimeEpoch = Date.now();
    startTimePerf = performance.now();
    samples = [];
    // 上一次失败的提示在展示到新拼图后，于用户开始下一次尝试时清掉
    hintMessage.value = '';
  }
}

function recordSample() {
  if (!clockStarted) {
    return;
  }
  samples.push({
    x: currentImageOffset(),
    t: Math.max(0, Math.round(performance.now() - startTimePerf)),
  });
}

async function loadChallenge(clearHint = true) {
  const seq = openSeq;
  const fetchId = ++fetchSeq;

  loading.value = true;
  loadError.value = '';
  challenge.value = null;
  progress.value = 0;
  clockStarted = false;
  samples = [];
  if (clearHint) {
    hintMessage.value = props.loginError ?? '';
  }

  try {
    const data = await captchaApi.generate();
    if (!props.modelValue || seq !== openSeq || fetchId !== fetchSeq) {
      return;
    }
    challenge.value = data;
    await nextTick();
    if (props.modelValue && seq === openSeq) {
      handleRef.value?.focus();
    }
  } catch (error) {
    if (!props.modelValue || seq !== openSeq || fetchId !== fetchSeq) {
      return;
    }
    loadError.value = error instanceof Error ? error.message : '验证码加载失败，请稍后重试';
  } finally {
    if (seq === openSeq && fetchId === fetchSeq) {
      loading.value = false;
    }
  }
}

async function verifyCurrentPosition() {
  const item = challenge.value;
  if (verifying.value || loading.value || !item) {
    return;
  }
  if (progress.value <= 0) {
    // 原地点击或零位移不算一次尝试，避免空耗一次一次性 challenge
    return;
  }

  ensureClock();
  recordSample();
  const data = buildCaptchaTrackData(item, samples, startTimeEpoch);
  const seq = openSeq;
  verifying.value = true;

  try {
    const result = await captchaApi.check({ id: item.id, data });
    if (!props.modelValue || seq !== openSeq) {
      return;
    }
    hintMessage.value = '';
    emit('verified', result.token);
  } catch (error) {
    if (!props.modelValue || seq !== openSeq) {
      return;
    }
    hintMessage.value = error instanceof Error ? error.message : '安全验证失败，请重新验证';
    // challenge id 已被后端原子删除，必须重新拉新图，不能复用旧 id 重试
    await loadChallenge(false);
  } finally {
    if (seq === openSeq) {
      verifying.value = false;
    }
  }
}

function onPointerDown(event: PointerEvent) {
  if (event.button !== 0 || controlsDisabled.value) {
    return;
  }
  event.preventDefault();
  dragging.value = true;
  startClientX = event.clientX;
  clockStarted = false;
  ensureClock();
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerCancel);
}

function updateProgressFromDelta(deltaScreenPx: number) {
  const stageWidth = currentStageWidth();
  const handleTravel = Math.max(1, stageWidth - HANDLE_WIDTH);
  const next = (progress.value * handleTravel + deltaScreenPx) / handleTravel;
  progress.value = Math.min(1, Math.max(0, next));
}

function onPointerMove(event: PointerEvent) {
  if (!dragging.value) {
    return;
  }
  const stageWidth = currentStageWidth();
  const handleTravel = Math.max(1, stageWidth - HANDLE_WIDTH);
  const nextProgress = Math.min(1, Math.max(0, (event.clientX - startClientX) / handleTravel));
  progress.value = nextProgress;
  recordSample();
}

function removeDragListeners() {
  window.removeEventListener('pointermove', onPointerMove);
  window.removeEventListener('pointerup', onPointerUp);
  window.removeEventListener('pointercancel', onPointerCancel);
}

function onPointerUp(event: PointerEvent) {
  if (!dragging.value) {
    return;
  }
  onPointerMove(event);
  dragging.value = false;
  removeDragListeners();
  void verifyCurrentPosition();
}

function onPointerCancel() {
  dragging.value = false;
  removeDragListeners();
}

function onHandleKeydown(event: KeyboardEvent) {
  if (controlsDisabled.value) {
    return;
  }
  const step = event.shiftKey ? KEYBOARD_STEP_PX * 3 : KEYBOARD_STEP_PX;

  if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
    event.preventDefault();
    ensureClock();
    updateProgressFromDelta(step);
    recordSample();
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
    event.preventDefault();
    ensureClock();
    updateProgressFromDelta(-step);
    recordSample();
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    void verifyCurrentPosition();
  }
}

function closeDialog() {
  emit('update:modelValue', false);
}

function onGlobalKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault();
    closeDialog();
  }
}

watch(
  () => props.modelValue,
  (open) => {
    openSeq += 1;
    dragging.value = false;
    removeDragListeners();
    window.removeEventListener('keydown', onGlobalKeydown);

    if (open) {
      window.addEventListener('keydown', onGlobalKeydown);
      void loadChallenge(true);
    } else {
      challenge.value = null;
      progress.value = 0;
      loadError.value = '';
      hintMessage.value = '';
      loading.value = false;
      verifying.value = false;
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  openSeq += 1;
  removeDragListeners();
  window.removeEventListener('keydown', onGlobalKeydown);
});
</script>

<template>
  <!-- 拖拽可能在弹窗外松开；只有按下时命中的是遮罩才允许关闭。 -->
  <div v-if="modelValue" class="captcha-overlay" @pointerdown.self="closeDialog">
    <section
      class="captcha-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="captcha-dialog-title"
    >
      <header class="captcha-header">
        <span class="captcha-title-group">
          <ShieldCheck :size="18" class="title-icon" />
          <h2 id="captcha-dialog-title" class="captcha-title">安全验证</h2>
        </span>
        <span class="captcha-actions">
          <button
            type="button"
            class="icon-button"
            title="刷新验证码"
            aria-label="刷新验证码"
            :disabled="loading || verifying"
            @click="loadChallenge(true)"
          >
            <RefreshCw :size="16" />
          </button>
          <button
            type="button"
            class="icon-button"
            title="关闭"
            aria-label="关闭安全验证"
            @click="closeDialog"
          >
            <X :size="16" />
          </button>
        </span>
      </header>

      <div ref="stageRef" class="puzzle-stage" :style="stageStyle">
        <template v-if="challenge">
          <img class="puzzle-bg" :src="challenge.backgroundImage" alt="" draggable="false" />
          <img
            class="puzzle-piece"
            :src="challenge.templateImage"
            :style="pieceStyle"
            alt=""
            draggable="false"
          />
        </template>
        <div v-if="loading" class="stage-overlay" role="status">加载中…</div>
        <div v-else-if="loadError && !challenge" class="stage-overlay stage-error">
          <button type="button" class="retry-button" @click="loadChallenge(true)">重新加载</button>
        </div>
      </div>

      <div class="slider-track" :class="{ 'is-dragging': dragging, 'is-busy': controlsDisabled }">
        <div class="slider-fill" :style="fillStyle" />
        <button
          ref="handleRef"
          type="button"
          class="slider-handle"
          role="slider"
          aria-label="拼图滑块"
          aria-valuemin="0"
          :aria-valuemax="handleAriaMax"
          :aria-valuenow="handleAriaNow"
          :disabled="controlsDisabled"
          :style="handleStyle"
          @pointerdown="onPointerDown"
          @keydown="onHandleKeydown"
        >
          <MoveHorizontal :size="16" />
        </button>
      </div>

      <p class="captcha-status" :class="{ 'is-error': Boolean(statusMessage) }" role="alert">
        {{ statusMessage }}
      </p>
    </section>
  </div>
</template>

<style scoped>
.captcha-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(20, 26, 52, 0.42);
}

.captcha-dialog {
  display: grid;
  gap: 12px;
  width: min(380px, 100%);
  padding: 20px;
  border: 1px solid rgba(142, 162, 255, 0.24);
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 18px 48px rgba(26, 33, 64, 0.2);
  color: #26324d;
}

.captcha-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.captcha-title-group,
.captcha-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.title-icon {
  color: #2b53c8;
}

.captcha-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.icon-button {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #55637f;
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease;
}

.icon-button:hover:not(:disabled) {
  background: #eef1f9;
  color: #2b53c8;
}

.icon-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.icon-button:focus-visible,
.retry-button:focus-visible,
.slider-handle:focus-visible {
  outline: 2px solid #2b53c8;
  outline-offset: 2px;
}

.puzzle-stage {
  position: relative;
  width: 100%;
  overflow: hidden;
  border: 1px solid #e4e8f4;
  border-radius: 10px;
  background: #eef1f9;
}

.puzzle-bg {
  display: block;
  width: 100%;
  height: 100%;
  user-select: none;
  pointer-events: none;
}

.puzzle-piece {
  position: absolute;
  height: 100%;
  user-select: none;
  pointer-events: none;
}

.stage-overlay {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(248, 250, 255, 0.92);
  color: #55637f;
  font-size: 13px;
}

.retry-button {
  height: 34px;
  padding: 0 14px;
  border: 0;
  border-radius: 10px;
  background: #2b53c8;
  color: #ffffff;
  font-size: 13px;
  cursor: pointer;
}

.retry-button:hover {
  background: #3866f2;
}

.slider-track {
  position: relative;
  width: 100%;
  height: 40px;
  overflow: hidden;
  border: 1px solid #e1e6f3;
  border-radius: 10px;
  background: #eef1f9;
  user-select: none;
}

.slider-track.is-dragging {
  border-color: #8ea2ff;
  background: #ffffff;
}

.slider-fill {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  background: rgba(142, 162, 255, 0.28);
}

.slider-handle {
  position: absolute;
  top: 0;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 1px solid rgba(43, 83, 200, 0.24);
  border-radius: 10px;
  background: #ffffff;
  color: #2b53c8;
  box-shadow: 0 1px 3px rgba(26, 33, 64, 0.12);
  cursor: grab;
  touch-action: none;
  user-select: none;
}

.is-dragging .slider-handle {
  cursor: grabbing;
}

.slider-handle:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.captcha-status {
  min-height: 18px;
  margin: -2px 0 0;
  font-size: 12.5px;
  line-height: 18px;
  text-align: center;
  color: transparent;
}

.captcha-status.is-error {
  color: #d92d20;
}

@media (prefers-reduced-motion: reduce) {
  .icon-button {
    transition: none;
  }
}
</style>
