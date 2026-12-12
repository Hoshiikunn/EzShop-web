const DARK_QUERY = '(prefers-color-scheme: dark)';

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

/** 套用外观，用于页面初始化、跟随系统外观变化和手动切换 */
export function applyThemeDark(isDark: boolean): void {
  document.documentElement.classList.toggle('dark', isDark);
}
