/** 镜像后端 #251 宽松口径：仅拒控制字符/零宽空格/BOM，长度按码点 ≤30（emoji 算 1） */
// eslint-disable-next-line no-control-regex -- 刻意镜像后端控制字符黑名单，非误写
const FORBIDDEN_PATTERN = /[\x00-\x1F\x7F-\x9F\u200B\uFEFF]/;
const NICKNAME_MAX_CODE_POINTS = 30;

export const NICKNAME_FORBIDDEN_MESSAGE = '昵称不可含控制字符或零宽字符';
export const NICKNAME_LENGTH_MESSAGE = '昵称长度不可超过 30 个字符';

/** 返回错误文案；null 表示合法（首尾空格先 trim，与后端 service 一致） */
export function validateNickname(raw: string): string | null {
  const value = raw.trim();
  if (!value) {
    return '新昵称为必填项';
  }
  if (FORBIDDEN_PATTERN.test(value)) {
    return NICKNAME_FORBIDDEN_MESSAGE;
  }
  if ([...value].length > NICKNAME_MAX_CODE_POINTS) {
    return NICKNAME_LENGTH_MESSAGE;
  }
  return null;
}
