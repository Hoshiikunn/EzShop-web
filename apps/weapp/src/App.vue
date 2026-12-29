<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app';
import { useMemberStore } from '@/stores/member';

onLaunch(() => {
  void useMemberStore().refreshSession();
});
</script>

<style>
/* 顾客端表面令牌 v2：暖橙市集（淘宝语法自有翻译）；组件只引 --ezw-* */
page {
  --ezw-bg: #f4f5f6;
  --ezw-surface: #ffffff;
  --ezw-ink: #202226;
  --ezw-ink-2: #646a73;
  --ezw-ink-3: #9aa1a9;
  --ezw-line: #ebecee;
  --ezw-accent: #d4380d;
  --ezw-accent-press: #b32e0a;
  --ezw-accent-bright: #fa541c;
  --ezw-accent-tint: #fff1e8;
  --ezw-band-from: #d4380d;
  --ezw-band-to: #b32e0a;
  --ezw-danger: #b42318;
  --ezw-danger-tint: #fdecea;
  --ezw-success: #0b7a55;
  --ezw-success-bright: #0e9f6e;
  --ezw-success-tint: #e5f4ef;
  --ezw-radius: 24rpx;
  --ezw-radius-sm: 16rpx;
  --ezw-pill: 999rpx;
  background: var(--ezw-bg);
  color: var(--ezw-ink);
  font-size: 28rpx;
  line-height: 1.5;
  font-family:
    -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', 'Segoe UI',
    sans-serif;
}

@media (min-width: 560px) {
  page {
    max-width: 560px;
    margin: 0 auto;
  }
}

.ezw-page {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  min-height: 100vh;
  box-sizing: border-box;
  padding: 24rpx 24rpx calc(32rpx + env(safe-area-inset-bottom));
}

.ezw-card {
  background: var(--ezw-surface);
  border-radius: var(--ezw-radius);
  padding: 32rpx;
}

.ezw-band {
  background: linear-gradient(135deg, var(--ezw-band-from), var(--ezw-band-to));
  border-radius: var(--ezw-radius);
  padding: 40rpx 32rpx;
  color: #ffffff;
}

.ezw-title {
  display: block;
  font-size: 34rpx;
  font-weight: 600;
  line-height: 1.3;
}

.ezw-sub {
  display: block;
  font-size: 24rpx;
  color: var(--ezw-ink-2);
}
</style>
