# EzShop-web

[![CI](https://github.com/Hoshiikunn/EzShop-web/actions/workflows/ci.yml/badge.svg)](https://github.com/Hoshiikunn/EzShop-web/actions/workflows/ci.yml)

EzShop [https://github.com/Hoshiikunn/EzShop](https://github.com/Hoshiikunn/EzShop) 的单体前端仓库。该项目由 AI Agent 协作开发，参与模型包括 GLM-5.3、GLM-5.4、Qwen4-Max，开发工具使用过 Claude Code 与 Codex。

## 版本与计划

- 前端版本跟随后端 `EzShop`，当前 `v0.1.2`；新功能计划跟随后端规划展开，不提前锁定未确定的契约。
- 已闭环能力：云 OSS（配置管理、头像上传、文件记录治理）、深色模式、xxl-job 控制台外链入口；各版本细节见 GitHub releases。
- `v0.1.0` 为稳定化版本：Dependabot 依赖治理、图标库迁移 @lucide/vue、重置密码权限标识修复，对齐后端同名版本（无新业务模块）。
- `v0.1.1` 对齐后端登录防刷防爆破加固（IP 阶梯封禁），前端零改动；同期合入第二批依赖更新（vue-router 5、vitest 5 等）。
- `v0.1.2` 对齐后端上传内容魔数校验（文件头与扩展名不符拒绝），前端零改动。
- 前台微信小程序 `apps/weapp` 为预留目录，待前台后端接口确定后初始化。

## 功能特性（apps/admin）

- 登录认证：账号密码登录，JWT 会话，失效自动跳回登录页。
- 仪表盘：登录状态与系统概览。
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

| 目录         | 说明                                                        | 状态   |
| ------------ | ----------------------------------------------------------- | ------ |
| `apps/admin` | 后台管理系统，供员工操作用户、角色、菜单、日志与 OSS 配置等 | 开发中 |
| `apps/weapp` | 前台微信小程序，供顾客浏览商品、下单支付、评价商品          | 预留   |

## 技术栈

- 核心：Vue 3 + TypeScript + Vite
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
