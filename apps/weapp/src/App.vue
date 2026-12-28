<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app';
import { useMemberStore } from '@/stores/member';

onLaunch(() => {
  useMemberStore().clearExpired();
});
</script>

<style>
/* 顾客端表面令牌：浅色冷灰底 + 白卡 + 单一 indigo 强调；组件只引 --ezw-* */
page {
  --ezw-bg: #f5f6f8;
  --ezw-surface: #ffffff;
  --ezw-ink: #1f2430;
  --ezw-ink-2: #5a6472;
  --ezw-ink-3: #8a94a6;
  --ezw-line: #e6e9ef;
  --ezw-accent: #2b53c8;
  --ezw-accent-press: #2346a8;
  --ezw-accent-tint: #eef2fc;
  --ezw-danger: #b42318;
  --ezw-danger-tint: #fdecea;
  --ezw-success: #0e6b4d;
  --ezw-success-tint: #e5f4ef;
  --ezw-radius: 24rpx;
  --ezw-radius-sm: 16rpx;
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
