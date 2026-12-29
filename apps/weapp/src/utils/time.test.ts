import { formatGmt8, parseGmt8 } from '@/utils/time';

describe('parseGmt8', () => {
  it('按 GMT+8 解析后端时间串', () => {
    expect(parseGmt8('2026-12-28 20:00:00')).toBe(Date.UTC(2026, 11, 28, 12, 0, 0));
  });

  it('非法格式返回 null', () => {
    expect(parseGmt8('2026-12-28')).toBeNull();
    expect(parseGmt8('')).toBeNull();
    expect(parseGmt8('2026-13-40 99:99:99')).toBeNull();
  });
});

describe('formatGmt8', () => {
  it('回显为后端同格式 GMT+8 串', () => {
    expect(formatGmt8(Date.UTC(2026, 11, 28, 12, 0, 0))).toBe('2026-12-28 20:00:00');
  });

  it('与 parseGmt8 互逆', () => {
    const text = '2026-01-02 03:04:05';
    expect(formatGmt8(parseGmt8(text) as number)).toBe(text);
  });
});
