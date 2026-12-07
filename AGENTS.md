## 项目定位

- `EzShop-web` 是 `EzShop` 的单体前端仓库。
- 目录名 `apps/admin`：后台管理系统，供员工操作用户、角色、菜单、日志与 OSS 配置等。
- 目录名 `apps/weapp`：前台系统，微信小程序，供顾客浏览商品、下单支付、评价商品等。
- 当前阶段已完成后台登录、用户管理、角色管理、菜单管理、动态菜单、个人中心、页面权限控制、登录/操作日志管理与 OSS 配置管理；前台微信小程序尚未开始开发。

## 接口约定

- 后端统一响应结构为 `code`、`msg`、`data`。
- `code === 200` 表示成功；其他响应码表示失败。
- `apps/admin` 需要认证的请求携带 JWT，具体请求头与后端 `JwtFilter` 保持一致。
- `apps/weapp` 后端未开发前台系统，暂不确定如何请求。
- 后端 ID 会被 JSON 转换为字符串，前端不要转成 `Number`，避免超长 ID 精度丢失。

## 当前接口范围

### 认证

- `POST /admin/auth/login`
- `POST /admin/auth/logout`
- `GET /admin/auth/nav`

登录后前端通过导航接口获取当前账号菜单树，动态生成侧边栏与后台路由。

### 用户管理

- `GET /admin/sys/user/page`
- `GET /admin/sys/user/{id}`
- `POST /admin/sys/user/add`
- `PUT /admin/sys/user/update`
- `POST /admin/sys/user/batch/delete`
- `POST /admin/sys/user/change/status`
- `POST /admin/sys/user/{id}/reset/password`

管理员重置密码接口返回员工用户名与新初始密码，前端弹窗展示并提醒尽快转告员工。

用户头像上传接口尚未开放，前端仅预留头像文件选择，不随表单提交。

### 角色管理

- `GET /admin/sys/role/page`
- `GET /admin/sys/role/{id}`
- `POST /admin/sys/role/add`
- `PUT /admin/sys/role/update`
- `POST /admin/sys/role/change/status`
- `DELETE /admin/sys/role/{id}`
- `GET /admin/sys/menu/tree`

角色新增和编辑支持 `menuIds`；角色详情返回 `menuIds`。前端可用菜单树展示和选择角色权限。

角色删除接口支持 `force` 查询参数：角色仍绑定用户时后端返回业务码 `103004`，前端确认后携带 `force=true` 强制删除。

### 菜单管理

- `GET /admin/sys/menu/tree`
- `GET /admin/sys/menu/list`
- `GET /admin/sys/menu/{id}`
- `POST /admin/sys/menu/add`
- `PUT /admin/sys/menu/update`
- `DELETE /admin/sys/menu/{id}`

菜单类型为 M-目录、C-菜单、F-权限（F 语义命名由「按钮」统一为权限点）。`menu_type` 不可变更；目录冻结在根；同级菜单名称唯一；存在子菜单不可删除（业务码 `104009`），删除叶子菜单时同一事务解绑角色授权，绑定账号下一次请求即生效。权限标识仅权限节点展示且必填。

### 个人中心

- `GET /admin/profile`
- `GET /admin/profile/roles`
- `GET /admin/profile/permissions`
- `PUT /admin/profile/change/password`
- `PUT /admin/profile/change/username`

个人资料与已绑定角色用于个人中心展示；权限标识用于控制页面操作按钮显隐，`*` 表示全部权限。

### 日志管理

- `GET /admin/sys/log/login/page`
- `POST /admin/sys/log/login/batch/delete`
- `GET /admin/sys/log/oper/page`
- `POST /admin/sys/log/oper/batch/delete`

登录日志与操作日志均支持分页与条件查询；批量删除提交日志 ID 字符串数组。日志页面字段以后端 VO 为准，后端移除字段时前端同步适配。

### OSS 配置管理

- `GET /admin/sys/oss/config/list`
- `GET /admin/sys/oss/config/{id}`
- `POST /admin/sys/oss/config/add`
- `PUT /admin/sys/oss/config/update`
- `PUT /admin/sys/oss/config/credential`
- `POST /admin/sys/oss/config/change/status`
- `DELETE /admin/sys/oss/config/{id}`

OSS 配置列表不返回 AccessKey；详情接口的 AccessKey/SecretKey 均为掩码展示（前 6 位 + `****` + 后 4 位），SecretKey 落库加密、永不明文返回，前端照常渲染即可。

凭证更换提交 `{ id, accessKey?, secretKey? }`，至少填写一项（业务码 `105005`），留空项沿用原值。删除、禁用与凭证更换均需二次确认。

## 常用命令

- 安装依赖：`npm install`
- 启动后台：`npm run dev:admin`
- 构建后台：`npm run build:admin`
- 运行测试：`npm run test`（每次 commit 前必须通过）
- 静态检查：`npm run lint`

小程序 `apps/weapp` 初始化后再补充对应命令。

## 技术选型

- 后端使用 JDK 1.8，属于较保守的存量项目；前端不继承该限制，可以使用现代前端工具链。
- 运行环境：Node.js 20 LTS 或更新版本，包管理器使用 npm。
- 工程结构：使用 npm workspaces 管理 `apps/admin` 与 `apps/weapp`。
- 开发语言：TypeScript。
- `apps/admin` 核心框架：Vue 3 + Vite + Vue Router + Pinia。
- `apps/weapp` 核心框架：uni-app + Vue 3 + TypeScript + Vite + Pinia。
- `apps/admin` 请求库：Axios。
- `apps/weapp` 请求方式：`uni.request`，后续基于前台系统接口再确定认证与响应封装细节。
- `apps/admin` UI：Element Plus，适合后台管理系统的表格、表单和权限页面。
- `apps/weapp` UI：uni-ui，适配微信小程序；后续如有需要再评估其他 uni-app 组件库。
- 测试：`apps/admin` 使用 Vitest + Vue Test Utils；`apps/weapp` 优先对 stores、services 和工具函数做 Vitest 单测。
- 代码规范：ESLint + Prettier。
- 当前不引入 SSR；如果后续新增独立 H5 商城并要求 SEO，再单独评估 Nuxt 方案。

## 页面进度

- 登录页：支持账号密码登录，登录失效时展示后端 `msg` 后跳转回登录页。
- 仪表盘：显示登录状态、令牌剩余时间、用户规模和接口接入状态。
- 用户管理：支持分页、ID 精确查询、多条件查询、添加、编辑（含分配角色）、启用/禁用、单个删除、批量删除和管理员重置密码。
- 角色管理：支持分页、条件查询、详情、添加、编辑、启用/禁用、删除和菜单权限选择。
- 菜单管理：支持全量树形列表、详情、添加、修改（类型不可变更、父菜单约束与防环）和删除（存在子菜单时拒绝），图标基于 lucide 图标选择器。
- 动态菜单与权限控制：登录后拉取导航树动态生成侧边栏与路由，页面操作按钮按权限标识控制显隐。
- 个人中心：展示当前资料与已绑定角色，支持修改密码和用户名。
- 登录日志：分页、多条件查询和批量删除。
- 操作日志：分页、多条件查询、详情抽屉按模块分组展示和批量删除。
- OSS 配置管理：列表、详情（凭证掩码展示）、添加、修改、删除、启用/禁用和更换凭证。

## 交互约定

- 列表页优先提供筛选、分页、详情抽屉和明确的危险操作确认。
- 添加、编辑、详情等上下文信息使用右侧抽屉展示。
- 删除、禁用等危险操作必须二次确认。
- 后端返回的业务错误信息要直接展示给用户。
- 长文本、用户 ID、角色 ID 和菜单 ID 在表格中要避免布局挤压。

## 兼容性说明

- `apps/admin` 默认面向现代浏览器，不支持 IE11。
- `apps/weapp` 面向微信小程序，兼容性以项目约定的微信基础库版本为准。
