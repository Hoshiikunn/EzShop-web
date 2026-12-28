const GMT8_PATTERN = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/;

/** 后端时间串固定 GMT+8，显式换算避免设备时区差异 */
export function parseGmt8(value: string): number | null {
  const matched = GMT8_PATTERN.exec(value);
  if (!matched) {
    return null;
  }

  const [, year, month, day, hour, minute, second] = matched;
  const [y, mo, d, h, mi, s] = [+year, +month, +day, +hour, +minute, +second];
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59 || s > 59) {
    return null;
  }

  const timestamp = Date.UTC(y, mo - 1, d, h - 8, mi, s);

  return Number.isFinite(timestamp) ? timestamp : null;
}

/** 会话到期等时间戳回显为后端同格式 GMT+8 串 */
export function formatGmt8(timestamp: number): string {
  const shifted = new Date(timestamp + 8 * 3600 * 1000);
  const pad = (value: number) => String(value).padStart(2, '0');
  return (
    `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}` +
    ` ${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}:${pad(shifted.getUTCSeconds())}`
  );
}
