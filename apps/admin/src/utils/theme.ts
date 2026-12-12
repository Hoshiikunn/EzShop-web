import { nextTick } from 'vue';

const DARK_QUERY = '(prefers-color-scheme: dark)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** CSS 过渡的持续时间，与 main.css 中 .theme-switching 的过渡时长一致 */
export const THEME_SWITCH_MS = 240;
/** 过渡结束后的缓冲时间：过渡从下一帧才开始，留出余量，避免提前移除过渡类造成跳动 */
const THEME_SWITCH_BUFFER_MS = 160;

let switchTimer: number | undefined;

function matchMedia(query: string): MediaQueryList | null {
  return typeof window.matchMedia === 'function' ? window.matchMedia(query) : null;
}

export function readSystemDark(): boolean {
  return matchMedia(DARK_QUERY)?.matches ?? false;
}

/** 订阅系统外观变化，返回取消订阅函数 */
export function subscribeSystemDark(listener: (systemDark: boolean) => void): () => void {
  const query = matchMedia(DARK_QUERY);

  if (!query) {
    return () => {};
  }

  const handleChange = (event: MediaQueryListEvent) => listener(event.matches);

  query.addEventListener('change', handleChange);

  return () => query.removeEventListener('change', handleChange);
}

function setDarkClass(isDark: boolean): void {
  document.documentElement.classList.toggle('dark', isDark);
}

function clearThemeSwitching(): void {
  window.clearTimeout(switchTimer);
  document.documentElement.classList.remove('theme-switching');
}

/** 直接套用外观，不做过渡：用于页面初始化和跟随系统外观变化 */
export function applyThemeDark(isDark: boolean): void {
  clearThemeSwitching();
  setDarkClass(isDark);
}

/**
 * 手动切换外观，让新旧画面平滑过渡。
 * 优先使用浏览器的视图过渡：对切换前后的两幅画面做交叉淡入淡出，不逐个元素重绘；
 * 不支持时退回到 CSS 颜色过渡。apply 负责更新与外观相关的响应式状态。
 */
export async function switchThemeDark(isDark: boolean, apply: () => void): Promise<void> {
  const root = document.documentElement;
  const reducedMotion = matchMedia(REDUCED_MOTION_QUERY)?.matches ?? false;

  const commit = async () => {
    setDarkClass(isDark);
    apply();

    // 等界面随新状态更新完毕（如图标、提示文字）后，再由浏览器截取新画面
    await nextTick();
  };

  if (!reducedMotion && typeof document.startViewTransition === 'function') {
    clearThemeSwitching();

    try {
      // 被下一次切换打断时 finished 会 reject，属于正常情况
      document.startViewTransition(commit).finished.catch(() => undefined);
      return;
    } catch {
      // 视图过渡不可用，改用 CSS 过渡
    }
  }

  if (!reducedMotion) {
    root.classList.add('theme-switching');
    await commit();
    window.clearTimeout(switchTimer);
    switchTimer = window.setTimeout(clearThemeSwitching, THEME_SWITCH_MS + THEME_SWITCH_BUFFER_MS);
    return;
  }

  await commit();
}
