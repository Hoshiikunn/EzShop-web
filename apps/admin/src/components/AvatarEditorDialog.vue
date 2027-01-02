<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue';
import Cropper from 'cropperjs';
import 'cropperjs/dist/cropper.css';
import { ElMessage } from 'element-plus';
import { encodeAvatarCanvas } from '@/utils/avatar-image';

const props = defineProps<{
  file: File | null;
}>();

const visible = defineModel<boolean>({
  required: true,
});

const emit = defineEmits<{
  confirm: [file: File];
}>();

const stageRef = ref<HTMLDivElement>();
const imageRef = ref<HTMLImageElement>();
const imgSrc = ref('');
const cropperReady = ref(false);
let cropper: Cropper | null = null;

function destroyCropper() {
  cropper?.destroy();
  cropper = null;
  cropperReady.value = false;
}

function initCropper() {
  const imageElement = imageRef.value;
  const stageElement = stageRef.value;

  if (!imageElement || !stageElement || !imgSrc.value) {
    return;
  }

  destroyCropper();
  const cropSize = Math.max(220, Math.min(340, Math.floor(stageElement.clientWidth * 0.62)));

  cropper = new Cropper(imageElement, {
    aspectRatio: 1,
    viewMode: 1,
    dragMode: 'move',
    autoCrop: true,
    autoCropWidth: cropSize,
    autoCropHeight: cropSize,
    cropBoxResizable: false,
    background: false,
    responsive: true,
    restore: false,
    toggleDragModeOnDblclick: false,
    ready() {
      cropperReady.value = true;
    },
  } as Cropper.Options & { autoCropWidth: number; autoCropHeight: number });
}

function handleConfirm() {
  if (!cropper || !cropperReady.value) {
    return;
  }

  const canvas = cropper.getCroppedCanvas({
    width: 256,
    height: 256,
    imageSmoothingEnabled: true,
    imageSmoothingQuality: 'high',
    fillColor: '#ffffff',
  });

  if (!canvas) {
    ElMessage.error('头像编辑失败，请重试');
    return;
  }

  void encodeAvatarCanvas(canvas)
    .then((blob) => {
      emit('confirm', new File([blob], 'avatar.jpg', { type: 'image/jpeg' }));
      visible.value = false;
    })
    .catch(() => {
      ElMessage.error('头像编辑失败，请重试');
    });
}

watch(visible, (value) => {
  if (value && props.file) {
    imgSrc.value = URL.createObjectURL(props.file);
    void nextTick(() => initCropper());
  } else {
    destroyCropper();

    if (imgSrc.value) {
      URL.revokeObjectURL(imgSrc.value);
      imgSrc.value = '';
    }
  }
});

onBeforeUnmount(() => {
  destroyCropper();

  if (imgSrc.value) {
    URL.revokeObjectURL(imgSrc.value);
    imgSrc.value = '';
  }
});
</script>

<template>
  <el-dialog v-model="visible" title="编辑头像" width="min(640px, 92vw)" @closed="destroyCropper">
    <div ref="stageRef" class="editor-stage">
      <img ref="imageRef" :src="imgSrc" alt="待编辑的头像图片" />
    </div>

    <p class="editor-hint">拖动图片调整位置，滚轮或双指缩放</p>

    <template #footer>
      <div class="editor-actions">
        <button class="ghost-button" type="button" @click="visible = false">取消</button>
        <button
          class="primary-button"
          type="button"
          :disabled="!cropperReady"
          @click="handleConfirm"
        >
          确认使用
        </button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>
.editor-stage {
  height: 420px;
  border: 1px solid var(--ez-line);
  border-radius: 10px;
  background: var(--ez-page);
  overflow: hidden;
}

.editor-stage img {
  display: block;
  max-width: 100%;
}

.editor-stage :deep(.cropper-view-box) {
  border-radius: 50%;
  outline: 2px solid rgba(255, 255, 255, 0.92);
}

.editor-stage :deep(.cropper-line),
.editor-stage :deep(.cropper-point),
.editor-stage :deep(.cropper-dashed),
.editor-stage :deep(.cropper-center) {
  display: none;
}

.editor-hint {
  margin: 10px 0 0;
  color: var(--ez-muted);
  font-size: 12px;
  text-align: center;
}

.editor-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.ghost-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  padding: 0 16px;
  border: 1px solid var(--ez-line);
  border-radius: 8px;
  color: var(--ez-ink-soft);
  background: var(--ez-surface);
  cursor: pointer;
}

.ghost-button:hover {
  color: var(--ez-accent);
  border-color: var(--ez-accent-line);
  background: var(--ez-surface-hover);
}

.primary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  padding: 0 16px;
  border: 1px solid var(--ez-primary);
  border-radius: 8px;
  color: #fff;
  background: var(--ez-primary);
  font-weight: 650;
  cursor: pointer;
  transition:
    background 0.2s ease,
    border-color 0.2s ease;
}

.primary-button:hover:not(:disabled) {
  border-color: var(--ez-primary-dark);
  background: var(--ez-primary-dark);
}

.primary-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
