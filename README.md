# EzShop-web

[![CI](https://github.com/Hoshiikunn/EzShop-web/actions/workflows/ci.yml/badge.svg)](https://github.com/Hoshiikunn/EzShop-web/actions/workflows/ci.yml)

EzShop [https://github.com/Hoshiikunn/EzShop](https://github.com/Hoshiikunn/EzShop) 的单体前端仓库。该项目由 AI Agent 协作开发，参与模型包括 GLM-5.3、GLM-5.4、Qwen4-Max，开发工具使用过 Claude Code 与 Codex。

## 版本与计划

- 前端版本跟随后端 `EzShop` 版本更新，当前为 `v0.0.9`。
- 新功能计划跟随后端计划展开，先以后端接口和模块规划为基准，避免前端提前锁定未确定的契约。
- 后端 `v0.0.8` 云 OSS 模块已发布，前端同步闭环：OSS 配置管理（增删改查、启用/禁用、凭证更换与掩码展示、连通性测试）、员工头像上传（含裁剪编辑器）、OSS 文件记录治理（分页条件查询、批量删除标记待清理、手动对账清理、文件预览），文件状态为「已使用 / 待清理」两态。
- 后端 `v0.0.9` 接入 xxl-job 定时任务调度（OSS 待清理文件清理任务迁移至调度中心），前端以侧边栏外链菜单提供控制台入口（新标签打开），不含任务管理 UI。
- 前台微信小程序 `apps/weapp` 为预留目录，等待前台后端接口确定后初始化。

## 功能特性（apps/admin）

- 登录认证：账号密码登录，JWT 会话，登录失效提示后自动跳回登录页。
- 仪表盘：登录状态、令牌剩余时间、用户规模与接口接入状态概览。
- 动态菜单与权限：登录后按导航树动态生成侧边栏与路由，页面操作按钮按权限标识控制显隐。
- 外链菜单：菜单打开方式为外部时，侧边栏新标签打开完整 URL（如 xxl-job 调度控制台），不走内部路由。
- 用户管理：分页与多条件查询、添加、编辑（含分配角色）、启用/禁用、单个/批量删除、管理员重置密码。
- 角色管理：增删改查、启用/禁用、菜单权限树分配；角色仍绑定用户时确认后强制删除。
- 菜单管理：树形列表，目录/菜单/权限点三类节点维护，lucide 图标选择器。
- 个人中心：资料与已绑定角色展示，修改密码、用户名，头像上传与裁剪。
- 日志管理：登录日志与操作日志分页查询、详情抽屉、批量删除。
- OSS 配置管理：列表、详情（凭证掩码展示）、添加、修改、删除（输入配置键确认）、启用/禁用、更换凭证、连通性测试。
- OSS 文件记录：分页与多条件查询、详情抽屉、文件预览（图片/音视频）、批量删除（标记待清理）、手动对账清理，状态区分已使用 / 待清理。
- 浅色/深色外观：默认跟随系统，支持手动切换并记忆选择。

## 模块结构

| 目录         | 说明                                                        | 状态   |
| ------------ | ----------------------------------------------------------- | ------ |
| `apps/admin` | 后台管理系统，供员工操作用户、角色、菜单、日志与 OSS 配置等 | 开发中 |
| `apps/weapp` | 前台微信小程序，供顾客浏览商品、下单支付、评价商品          | 预留   |

## 技术栈

- 核心：Vue 3 + TypeScript + Vite
- 状态与路由：Pinia + Vue Router
- UI：Element Plus + lucide-vue-next 图标
- 请求：Axios + json-bigint（雪花 ID 大整数安全解析）
- 图片裁剪：cropperjs
- 测试：Vitest + Vue Test Utils
- 规范：ESLint + Prettier

## 快速开始

环境要求：Node.js 20 或更新版本，包管理器使用 npm。

```bash
cp apps/admin/.env.example apps/admin/.env
npm install
npm run dev:admin
```

默认访问地址是 `http://localhost:5173`。开发服务会把 `/admin` 开头的请求代理到 `http://localhost:13830`（EzShop-admin 后端），`/api` 前缀预留给前台系统后端接口。

## 常用命令

```bash
npm run dev:admin     # 启动后台
npm run build:admin   # 构建后台（含 vue-tsc 类型检查）
npm run test          # 运行测试
npm run lint          # 静态检查
npm run format        # 格式化代码
```

## 开发约定

- 提交消息：`type(admin): 中文描述 (#issue号)`。
- 分支命名：`<type>/<issue号>-<英文摘要>`；一个 issue 一个分支，PR 以 merge commit 合入 main。
- 每次 commit 前 `npm run test` 必须通过，本地保持 `npm run lint` 与 `npm run build:admin` 全绿；CI 会运行测试与构建。
