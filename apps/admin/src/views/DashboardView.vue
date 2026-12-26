<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { Activity, Clock3, FolderClock, Users } from '@lucide/vue';
import { sysDashboardApi } from '@/api/sys-dashboard';
import { useAuthStore } from '@/stores/auth';
import type { DashboardStats } from '@/types/api';
import { formatDuration } from '@/utils/format';

const authStore = useAuthStore();
const stats = ref<DashboardStats | null>(null);
const dashboardLoading = ref(false);
const currentTime = ref(new Date());
let loadToken = 0;

const tokenRemaining = computed(() =>
  formatDuration((authStore.expiresAt ?? 0) - currentTime.value.getTime()),
);

const clockText = computed(() =>
  new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(currentTime.value),
);

const CHART = { width: 700, height: 140 };
const plotH = CHART.height;

const trend = computed(() => stats.value?.loginTrend ?? []);

const niceMax = computed(() => {
  const peak = Math.max(1, ...trend.value.map((item) => item.total));
  return Math.max(4, Math.ceil(peak / 4) * 4);
});

const ticks = computed(() => [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(niceMax.value * f)));

const groupW = CHART.width / 7;
const barW = 14;
const pairW = barW * 2 + 6;

function barX(index: number, offset: number) {
  return index * groupW + (groupW - pairW) / 2 + offset;
}

function barHeight(value: number) {
  return (value / niceMax.value) * plotH;
}

function barY(value: number) {
  return plotH - barHeight(value);
}

let timer: number | undefined;

async function loadDashboard() {
  const requestToken = ++loadToken;
  dashboardLoading.value = true;

  try {
    const data = await sysDashboardApi.stats();

    if (requestToken !== loadToken) {
      return;
    }

    stats.value = data;
  } catch (error) {
    if (requestToken !== loadToken) {
      return;
    }

    stats.value = null;
    ElMessage.error(error instanceof Error ? error.message : '仪表盘数据加载失败');
  } finally {
    if (requestToken === loadToken) {
      dashboardLoading.value = false;
    }
  }
}

onMounted(() => {
  timer = window.setInterval(() => {
    currentTime.value = new Date();
  }, 1000);
  void loadDashboard();
});

onBeforeUnmount(() => {
  if (timer) {
    window.clearInterval(timer);
  }
});
</script>

<template>
  <section v-loading="dashboardLoading" class="dashboard">
    <div class="hero">
      <div>
        <span class="eyebrow">EzShop Console</span>
        <h2>欢迎回来</h2>
        <p>概览计数与登录趋势来自后端统计接口，令牌有效期实时刷新。</p>
      </div>
      <div class="clock">
        <strong>{{ clockText }}</strong>
        <span>GMT+8</span>
      </div>
    </div>

    <div class="stat-grid">
      <article class="stat-card">
        <div class="stat-icon primary">
          <Users :size="20" />
        </div>
        <div>
          <span>系统用户</span>
          <strong>{{ stats?.userTotal ?? '-' }}</strong>
          <em>启用 {{ stats?.userEnabled ?? '-' }}</em>
        </div>
      </article>

      <article class="stat-card">
        <div class="stat-icon cyan">
          <Activity :size="20" />
        </div>
        <div>
          <span>今日登录</span>
          <strong>{{ stats?.todayLoginTotal ?? '-' }}</strong>
          <em>成功 {{ stats?.todayLoginSuccess ?? '-' }}</em>
        </div>
      </article>

      <article class="stat-card">
        <div class="stat-icon success">
          <FolderClock :size="20" />
        </div>
        <div>
          <span>OSS 文件</span>
          <strong>{{ stats?.ossFileTotal ?? '-' }}</strong>
          <em>待清理 {{ stats?.ossFilePendingClean ?? '-' }}</em>
        </div>
      </article>

      <article class="stat-card">
        <div class="stat-icon muted">
          <Clock3 :size="20" />
        </div>
        <div>
          <span>令牌剩余</span>
          <strong>{{ tokenRemaining }}</strong>
          <em>登录状态 {{ authStore.isAuthenticated ? '正常' : '已失效' }}</em>
        </div>
      </article>
    </div>

    <div class="panel">
      <div class="panel-head">
        <div>
          <h3>近 7 日登录趋势</h3>
          <p>含今日、升序、缺日补零；来源 GET /admin/dashboard/stats。</p>
        </div>
        <div class="legend">
          <span><i class="dot total"></i> 登录次数</span>
          <span><i class="dot success"></i> 成功次数</span>
        </div>
      </div>

      <p v-if="!trend.length" class="trend-empty">暂无趋势数据</p>

      <div v-else class="trend-wrap">
        <div class="plot">
          <span
            v-for="tick in ticks"
            :key="tick"
            class="tick"
            :style="{ top: `${(1 - tick / niceMax) * 100}%` }"
          >
            {{ tick }}
          </span>
          <svg
            class="trend-chart"
            :viewBox="`0 0 ${CHART.width} ${CHART.height}`"
            preserveAspectRatio="none"
            role="img"
            :aria-label="`近 7 日登录趋势，峰值 ${niceMax} 次`"
          >
            <line
              v-for="tick in ticks"
              :key="`g-${tick}`"
              class="grid"
              x1="0"
              :x2="CHART.width"
              :y1="plotH - (tick / niceMax) * plotH"
              :y2="plotH - (tick / niceMax) * plotH"
            />
            <g v-for="(item, index) in trend" :key="item.date">
              <rect
                class="bar total"
                :x="barX(index, 0)"
                :y="barY(item.total)"
                :width="barW"
                :height="Math.max(barHeight(item.total), item.total > 0 ? 2 : 0)"
                rx="2"
              >
                <title>{{ item.date }} 登录 {{ item.total }} 次</title>
              </rect>
              <rect
                class="bar success"
                :x="barX(index, barW + 6)"
                :y="barY(item.success)"
                :width="barW"
                :height="Math.max(barHeight(item.success), item.success > 0 ? 2 : 0)"
                rx="2"
              >
                <title>{{ item.date }} 成功 {{ item.success }} 次</title>
              </rect>
            </g>
          </svg>
        </div>
        <div class="days">
          <span v-for="item in trend" :key="item.date">{{ item.date.slice(5) }}</span>
        </div>
      </div>

      <table v-if="trend.length" class="sr-only">
        <caption>
          近 7 日登录趋势数据
        </caption>
        <thead>
          <tr>
            <th scope="col">日期</th>
            <th scope="col">登录次数</th>
            <th scope="col">成功次数</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in trend" :key="item.date">
            <th scope="row">{{ item.date }}</th>
            <td>{{ item.total }}</td>
            <td>{{ item.success }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.dashboard {
  display: grid;
  gap: 22px;
}

.hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 28px;
  border: 1px solid var(--ez-line);
  border-radius: 16px;
  background:
    radial-gradient(circle at 88% 12%, rgba(56, 102, 242, 0.12), transparent 30%), var(--ez-surface);
}

.eyebrow {
  color: var(--ez-accent);
  font-size: 13px;
  font-weight: 700;
}

.hero h2 {
  margin: 8px 0 7px;
  font-size: 28px;
}

.hero p {
  max-width: 560px;
  margin: 0;
  color: var(--ez-muted);
}

.clock {
  min-width: 116px;
  padding: 16px;
  border: 1px solid var(--ez-line);
  border-radius: 12px;
  text-align: center;
  background: var(--ez-surface-soft);
}

.clock strong {
  display: block;
  font-size: 24px;
  font-variant-numeric: tabular-nums;
}

.clock span {
  color: var(--ez-muted);
  font-size: 12px;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px;
  border: 1px solid var(--ez-line);
  border-radius: 12px;
  background: var(--ez-surface);
}

.stat-icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 11px;
}

.stat-icon.primary {
  color: var(--ez-accent);
  background: var(--ez-accent-bg);
}

.stat-icon.cyan {
  color: var(--ez-info);
  background: var(--ez-info-bg);
}

.stat-icon.success {
  color: var(--ez-success);
  background: var(--ez-success-bg);
}

.stat-icon.muted {
  color: var(--ez-ink-soft);
  background: var(--ez-neutral-bg);
}

.stat-card span {
  color: var(--ez-muted);
  font-size: 12px;
}

.stat-card strong {
  display: block;
  margin-top: 3px;
  font-size: 20px;
  font-variant-numeric: tabular-nums;
}

.stat-card em {
  display: block;
  margin-top: 2px;
  color: var(--ez-muted);
  font-size: 12px;
  font-style: normal;
}

.panel {
  padding: 18px 22px;
  border: 1px solid var(--ez-line);
  border-radius: 16px;
  background: var(--ez-surface);
}

.panel-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.panel-head h3 {
  margin: 0;
  font-size: 18px;
}

.panel-head p {
  margin: 5px 0 12px;
  color: var(--ez-muted);
  font-size: 13px;
}

.legend {
  display: flex;
  gap: 14px;
  color: var(--ez-muted);
  font-size: 12px;
  white-space: nowrap;
}

.legend span {
  display: flex;
  align-items: center;
  gap: 6px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.dot.total {
  background: var(--ez-accent);
}

.dot.success {
  background: var(--ez-success);
}

.trend-empty {
  margin: 12px 0 4px;
  color: var(--ez-muted);
  font-size: 13px;
}

.trend-wrap {
  display: grid;
  gap: 6px;
}

.plot {
  position: relative;
  height: 140px;
  margin-left: 34px;
}

.tick {
  position: absolute;
  right: calc(100% + 8px);
  transform: translateY(-50%);
  color: var(--ez-muted);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.trend-chart {
  display: block;
  width: 100%;
  height: 100%;
}

.trend-chart .grid {
  stroke: var(--ez-line);
  stroke-width: 1;
  vector-effect: non-scaling-stroke;
}

.trend-chart .bar.total {
  fill: var(--ez-accent);
  opacity: 0.85;
}

.trend-chart .bar.success {
  fill: var(--ez-success);
}

.days {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  margin-left: 34px;
  color: var(--ez-muted);
  font-size: 12px;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 920px) {
  .stat-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .hero {
    align-items: flex-start;
    flex-direction: column;
  }

  .panel-head {
    flex-direction: column;
  }
}

@media (max-width: 560px) {
  .stat-grid {
    grid-template-columns: 1fr;
  }
}
</style>
