import {
  NICKNAME_FORBIDDEN_MESSAGE,
  NICKNAME_LENGTH_MESSAGE,
  validateNickname,
} from '@/utils/nickname';

describe('validateNickname', () => {
  it('宽松口径放行 emoji/内部空格/·/纯数字/下划线任意位置', () => {
    expect(validateNickname('星井😀')).toBeNull();
    expect(validateNickname('星 井')).toBeNull();
    expect(validateNickname('星·井')).toBeNull();
    expect(validateNickname('123456')).toBeNull();
    expect(validateNickname('_星井_')).toBeNull();
    expect(validateNickname('a__b')).toBeNull();
    expect(validateNickname('  星井  ')).toBeNull();
  });

  it('长度按码点计：30 通过、31 拒（emoji 算 1）', () => {
    expect(validateNickname('😀'.repeat(30))).toBeNull();
    expect(validateNickname('😀'.repeat(31))).toBe(NICKNAME_LENGTH_MESSAGE);
    expect(validateNickname('a'.repeat(31))).toBe(NICKNAME_LENGTH_MESSAGE);
  });

  it('必填与控制字符/零宽/BOM 拒绝', () => {
    expect(validateNickname('')).toBe('新昵称为必填项');
    expect(validateNickname('   ')).toBe('新昵称为必填项');
    expect(validateNickname('星\u0000井')).toBe(NICKNAME_FORBIDDEN_MESSAGE);
    expect(validateNickname('星\u001F井')).toBe(NICKNAME_FORBIDDEN_MESSAGE);
    expect(validateNickname('星\u007F井')).toBe(NICKNAME_FORBIDDEN_MESSAGE);
    expect(validateNickname('星\u200B井')).toBe(NICKNAME_FORBIDDEN_MESSAGE);
    expect(validateNickname('星\uFEFF井')).toBe(NICKNAME_FORBIDDEN_MESSAGE);
  });
});
