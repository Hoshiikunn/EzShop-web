export interface Result<T> {
  code: number;
  msg: string;
  data: T;
}

export interface LoginPayload {
  username: string;
  password: string;
  captchaToken: string;
}

export interface LoginToken {
  token: string;
  expiresAt: string;
}

/** 后台拼图验证码生成 VO（镜像后端 Tianai ImageCaptchaVO；backgroundImage/templateImage 为带 data: 前缀的 Base64） */
export interface CaptchaChallenge {
  id: string;
  type: string;
  backgroundImage: string;
  templateImage: string;
  backgroundImageTag?: string | null;
  templateImageTag?: string | null;
  backgroundImageWidth: number;
  backgroundImageHeight: number;
  templateImageWidth: number;
  templateImageHeight: number;
  data?: unknown;
}

/** 滑块校验通过后发放的一次性登录令牌（绑客户端 IP，后端 Redis TTL 2 分钟） */
export interface CaptchaTokenInfo {
  token: string;
}

export type CaptchaTrackType = 'DOWN' | 'MOVE' | 'UP';

export interface CaptchaTrackPoint {
  /** 原图像素坐标系下的位移 x（后端校验 (last.x - first.x) / bgImageWidth） */
  x: number;
  y: number;
  /** 距 startTime 的毫秒偏移 */
  t: number;
  type: CaptchaTrackType;
}

/** 镜像 Tianai ImageCaptchaTrack（captcha/check 入参 data） */
export interface CaptchaTrackData {
  bgImageWidth: number;
  bgImageHeight: number;
  templateImageWidth: number;
  templateImageHeight: number;
  startTime: number;
  stopTime: number;
  left: number;
  top: number;
  trackList: CaptchaTrackPoint[];
}

export interface CaptchaCheckPayload {
  id: string;
  data: CaptchaTrackData;
}

export interface Page<T> {
  records: T[];
  total: number;
  size: number;
  current: number;
  pages: number;
}

export type UserId = string;

export type Gender = 0 | 1;

export type RoleId = string;

export type RoleStatus = 0 | 1;

export type MenuId = string;

export type MenuType = 'M' | 'C' | 'F';

export interface UserPageQuery {
  current?: number;
  size?: number;
  id?: UserId;
  username?: string;
  realName?: string;
  gender?: 0 | 1;
  mobile?: string;
  status?: 0 | 1;
  createTimeBegin?: string;
  createTimeEnd?: string;
}

export interface UserPageItem {
  id: UserId;
  username: string;
  realName?: string;
  avatarKey?: string;
  gender?: Gender;
  mobile?: string;
  status: 0 | 1;
  createTime?: string;
  email?: string;
  isSuperAdmin?: 0 | 1;
  lastLoginIp?: string;
  lastLoginTime?: string;
  updateTime?: string;
}

export interface UserInfo extends UserPageItem {
  roles?: RoleBriefItem[];
}

export interface UserCreatePayload {
  username: string;
  realName: string;
  gender: Gender;
  mobile?: string;
  email?: string;
  roleIds?: RoleId[];
}

export interface UserUpdatePayload extends UserCreatePayload {
  id: UserId;
}

export interface UserInitInfo {
  username: string;
  initPassword: string;
}

export interface UserResetPasswordInfo {
  username: string;
  resetPassword: string;
}

export interface ProfileInfo {
  id: UserId;
  username: string;
  realName?: string;
  avatarKey?: string;
  gender?: Gender;
  mobile?: string;
  email?: string;
  lastLoginIp?: string;
  lastLoginTime?: string;
  createTime?: string;
}

export interface OssUploadResult {
  objectKey: string;
  url: string;
}

export interface ProfileChangePasswordPayload {
  oldPassword: string;
  newPassword: string;
}

export interface ProfileChangeUsernamePayload {
  newUsername: string;
}

export interface UserStatusPayload {
  id: UserId;
  status: 0 | 1;
}

export interface RolePageQuery {
  current?: number;
  size?: number;
  roleName?: string;
  roleKey?: string;
  status?: RoleStatus;
  createTimeBegin?: string;
  createTimeEnd?: string;
}

export interface RolePageItem {
  id: RoleId;
  roleName: string;
  roleKey: string;
  sort?: number;
  status: RoleStatus;
  remark?: string;
  createTime?: string;
  updateTime?: string;
}

export type RoleListItem = RolePageItem;

export interface RoleBriefItem {
  id: RoleId;
  roleName: string;
}

export interface RoleCreatePayload {
  roleName: string;
  roleKey: string;
  sort: number;
  remark?: string;
  menuIds?: MenuId[];
}

export interface RoleUpdatePayload extends Omit<RoleCreatePayload, 'roleKey'> {
  id: RoleId;
}

export interface RoleStatusPayload {
  id: RoleId;
  status: RoleStatus;
}

export interface RoleDeleteQuery {
  force?: boolean;
}

export interface RoleInfo extends RolePageItem {
  menuIds?: MenuId[];
}

export interface MenuTreeNode {
  id: MenuId;
  pid: MenuId;
  menuName: string;
  menuType: MenuType;
  path?: string;
  component?: string;
  perms?: string;
  icon?: string;
  sort?: number;
  visible?: 0 | 1;
  openStyle?: 0 | 1;
  createTime?: string;
  updateTime?: string;
  children: MenuTreeNode[];
}

export interface MenuItem {
  id: MenuId;
  pid: MenuId;
  menuName: string;
  menuType: MenuType;
  path?: string;
  component?: string;
  perms?: string;
  icon?: string;
  sort?: number;
  visible?: 0 | 1;
  openStyle?: 0 | 1;
  createTime?: string;
  updateTime?: string;
}

export type MenuInfo = MenuItem;

export interface MenuBasePayload {
  pid: MenuId;
  menuName: string;
  sort: number;
}

export interface MenuDirectoryPayload extends MenuBasePayload {
  menuType: 'M';
  path?: string;
  icon?: string;
  visible: 0 | 1;
}

export interface MenuPagePayload extends MenuBasePayload {
  menuType: 'C';
  path?: string;
  component?: string;
  icon?: string;
  visible: 0 | 1;
  openStyle: 0 | 1;
}

export interface MenuPermissionPayload extends MenuBasePayload {
  menuType: 'F';
  perms: string;
}

export type MenuCreatePayload = MenuDirectoryPayload | MenuPagePayload | MenuPermissionPayload;

export type MenuUpdatePayload = MenuCreatePayload & {
  id: MenuId;
};

export type LoginLogId = string;

export type LoginLogStatus = 0 | 1;

export interface LoginLogPageQuery {
  current?: number;
  size?: number;
  username?: string;
  ip?: string;
  status?: LoginLogStatus;
  createTimeBegin?: string;
  createTimeEnd?: string;
}

export interface LoginLogPageItem {
  id: LoginLogId;
  username: string;
  ip?: string;
  loginLocation?: string;
  os?: string;
  browser?: string;
  status: LoginLogStatus;
  message?: string;
  createTime?: string;
}

export type OperLogId = string;

export type OperLogStatus = 0 | 1;

export interface OperLogPageQuery {
  current?: number;
  size?: number;
  module?: string;
  operation?: string;
  username?: string;
  ip?: string;
  status?: OperLogStatus;
  createTimeBegin?: string;
  createTimeEnd?: string;
}

export interface OperLogPageItem {
  id: OperLogId;
  module?: string;
  operation?: string;
  username?: string;
  requestMethod?: string;
  requestUri?: string;
  ip?: string;
  operLocation?: string;
  requestParams?: string;
  status: OperLogStatus;
  errorMsg?: string;
  rootCause?: string;
  elapsedMs?: number;
  createTime?: string;
}

export interface OssConfigItem {
  id: string;
  configName?: string;
  configKey?: string;
  provider?: string;
  endpoint?: string;
  region?: string;
  bucketName?: string;
  prefix?: string;
  domain?: string;
  accessKey?: string;
  secretKey?: string;
  status?: 0 | 1;
  remark?: string;
  createTime?: string;
  updateTime?: string;
}

export interface OssConfigSavePayload {
  configName: string;
  configKey: string;
  provider: string;
  endpoint: string;
  region?: string;
  bucketName: string;
  prefix?: string;
  domain?: string;
  accessKey: string;
  secretKey: string;
  remark?: string;
}

export interface OssConfigUpdatePayload {
  id: string;
  configName: string;
  provider: string;
  endpoint: string;
  region?: string;
  bucketName: string;
  prefix?: string;
  domain?: string;
  remark?: string;
}

export interface OssConfigCredentialPayload {
  id: string;
  accessKey?: string;
  secretKey?: string;
}

export interface OssConfigStatusPayload {
  id: string;
  status: 0 | 1;
}

export type OssFileId = string;

export type OssFileStatus = 1 | 2;

/** 上传者身份：1 后台用户 / 2 前台会员（后端 #244） */
export type OssUploaderType = 1 | 2;

export interface OssFilePageQuery {
  current?: number;
  size?: number;
  scene?: string;
  status?: OssFileStatus;
  creator?: string;
  /** 与 creator 组合消歧（后台 userId / 会员 memberId 碰撞），选全部不传 */
  uploaderType?: OssUploaderType;
  objectKey?: string;
  createTimeBegin?: string;
  createTimeEnd?: string;
}

export interface OssFilePageItem {
  id: OssFileId;
  configKey?: string;
  scene?: string;
  objectKey?: string;
  mediaType?: string;
  extension?: string;
  size?: number;
  status: OssFileStatus;
  /** 按上传者身份活翻译：后台用户名 / 会员昵称，回退「已注销用户 / 已注销会员」 */
  creatorName?: string;
  /** 缺省按后台用户展示 */
  uploaderType?: OssUploaderType;
  createTime?: string;
}

export interface OssFileCleanInfo {
  cleanedCount: number;
  failedCount: number;
}

export interface OnlineUserItem {
  userId: UserId;
  username: string;
  realName?: string;
  lastLoginIp?: string;
  lastLoginTime?: string;
}

export interface DashboardLoginTrendItem {
  date: string;
  total: number;
  success: number;
}

export interface DashboardStats {
  userTotal: number;
  userEnabled: number;
  todayLoginTotal: number;
  todayLoginSuccess: number;
  ossFileTotal: number;
  ossFilePendingClean: number;
  loginTrend: DashboardLoginTrendItem[];
}
