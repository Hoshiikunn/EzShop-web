# EzShop-web

[![CI](https://github.com/Hoshiikunn/EzShop-web/actions/workflows/ci.yml/badge.svg)](https://github.com/Hoshiikunn/EzShop-web/actions/workflows/ci.yml)

EzShop [https://github.com/Hoshiikunn/EzShop](https://github.com/Hoshiikunn/EzShop) 的单体前端仓库。该项目由 AI Agent 协作开发，参与模型包括 GLM-5.3、GLM-5.4、Qwen4-Max，开发工具使用过 Claude Code 与 Codex。

## 版本与计划

- 前端版本跟随后端 `EzShop`，当前 `v0.3.2-dev`；新功能计划跟随后端规划展开，不提前锁定未确定的契约。
- 已闭环能力：动态菜单与权限、云 OSS 治理、深色模式与外链菜单、仪表盘与在线会话、小程序登录与会员资料；各版本细节见 GitHub releases。
- 前台微信小程序 `apps/weapp` 已启动：支持微信登录、静默续期与会员资料维护，商城交易等功能待后续接口契约展开。

## 功能特性（apps/admin）

- 登录认证：账号密码 + 拼图滑块验证登录，JWT 会话，失效自动跳回登录页。
- 仪表盘：系统概览统计与近 7 日登录趋势。
- 在线会话：在线用户列表与强制下线。
- 动态菜单与权限：按导航树生成侧边栏与路由，按钮按权限标识显隐。
- 外链菜单：外部系统（如 xxl-job 控制台）新标签打开，不走内部路由。
- 用户管理：查询、添加、编辑、启禁、单个/批量删除、重置密码、分配角色。
- 角色管理：增删改查、启禁、菜单权限树分配。
- 菜单管理：目录/菜单/权限三类节点维护，lucide 图标选择器。
- 个人中心：资料展示，修改密码/用户名，头像上传与裁剪。
- 日志管理：登录/操作日志查询、详情抽屉、批量删除。
- OSS 配置管理：增删改查、启禁、更换凭证（掩码展示）、连通性测试。
- OSS 文件记录：查询、详情、预览、批量删除（标记待清理）、手动对账清理。
- 浅色/深色外观：默认跟随系统，支持手动切换并记忆。

## 模块结构

| 目录         | 说明                                                          | 技术栈               | 状态   |
| ------------ | ------------------------------------------------------------- | -------------------- | ------ |
| `apps/admin` | 员工后台：用户、角色、菜单、日志、OSS、仪表盘与在线会话等管理 | Vue 3 + Element Plus | 开发中 |
| `apps/weapp` | 顾客端：微信登录与会员资料已可用，商城交易暂未开放            | uni-app（Vue 3）     | 开发中 |

## 技术栈

- 核心：Vue 3 + TypeScript + Vite
- 顾客端（`apps/weapp`）：uni-app（Vue 3 + Vite），支持微信小程序与 H5（详见 `apps/weapp/README.md`）
- 状态与路由：Pinia + Vue Router
- UI：Element Plus + @lucide/vue 图标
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

顾客端小程序调试（`apps/weapp`，会员后端端口 13831）见 `apps/weapp/README.md`。

## 常用命令

```bash
npm run dev:admin     # 启动后台
npm run build:admin   # 构建后台（含 vue-tsc 类型检查）
npm run test          # 运行测试（admin 与 weapp）
npm run lint          # 后台静态检查（weapp 用 npm run lint:weapp）
npm run format        # 格式化代码

npm run dev:weapp     # 编译微信小程序开发版（watch）
npm run build:weapp   # 构建微信小程序
```

## 开发约定

- 提交消息：`type(scope): 中文描述 (#issue号)`（scope 常用 `admin` 或 `weapp`）。
- 分支命名：`<type>/<issue号>-<英文摘要>`；一个 issue 一个分支，PR 以 merge commit 合入 main。
- 每次 commit 前 `npm run test` 必须通过，本地保持 `npm run lint` 与 `npm run build:admin` 全绿；CI 会运行测试与构建。
