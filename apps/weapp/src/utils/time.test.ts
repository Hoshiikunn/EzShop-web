import { parseGmt8 } from '@/utils/time';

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
