export interface Result<T> {
  code: number;
  msg: string;
  data: T;
}

export type MemberId = string;

export interface AppLoginPayload {
  code: string;
}

export interface AppLoginVO {
  token: string;
  expiresAt: string;
  memberId: MemberId;
  nickname: string;
}

export interface AppMemberProfileVO {
  memberId: MemberId;
  nickname: string;
  /** 头像现签 URL；签名失败后端降级 null，前端回退默认占位 */
  avatarKey: string | null;
}

export interface AppMemberNicknamePayload {
  newNickname: string;
}

export interface OssUploadResult {
  objectKey: string;
  url: string;
}
