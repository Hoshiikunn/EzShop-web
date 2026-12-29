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
