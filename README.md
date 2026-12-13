# EzShop-web

[![CI](https://github.com/Hoshiikunn/EzShop-web/actions/workflows/ci.yml/badge.svg)](https://github.com/Hoshiikunn/EzShop-web/actions/workflows/ci.yml)

EzShop [https://github.com/Hoshiikunn/EzShop](https://github.com/Hoshiikunn/EzShop) 的单体前端仓库。该项目由 AI Agent 协作开发，参与模型包括 GLM-5.3、GLM-5.4、Qwen4-Max，开发工具使用过 Claude Code 与 Codex。

## 版本与计划

- 前端版本跟随后端 `EzShop` 版本更新，当前为 `v0.0.7`。
- 新功能计划跟随后端计划展开，先以后端接口和模块规划为基准，避免前端提前锁定未确定的契约。
- 后端 `v0.0.8` 正在开发云 OSS 能力：OSS 配置管理已前后端闭环（增删改查、启用/禁用、凭证更换与掩码展示、SecretKey 落库加密），剩余计划为云 OSS 文件上传。
- 后台管理系统 `apps/admin` 已完成登录、用户、角色与菜单管理，以及个人中心、动态菜单、页面权限控制、登录/操作日志管理和 OSS 配置管理。
- 前台微信小程序 `apps/weapp` 为预留目录，等待前台后端接口确定后初始化。

## 模块结构

| 目录 | 说明 | 状态 |
| --- | --- | --- |
| `apps/admin` | 后台管理系统，供员工操作用户、角色、菜单、日志与 OSS 配置等 | 开发中 |
| `apps/weapp` | 前台微信小程序，供顾客浏览商品、下单支付、评价商品 | 预留 |

## 技术栈

- Vue 3 + TypeScript + Vite
- Pinia + Vue Router
- Element Plus
- Axios
- Vitest

## 快速开始

```bash
cp apps/admin/.env.example apps/admin/.env
npm install
npm run dev:admin
```

默认访问地址是 `http://localhost:5173`。开发服务会把 `/admin` 开头的请求代理到 `http://localhost:13830`（EzShop-admin 后端），`/api` 前缀预留给前台系统后端接口。

## 常用命令

```bash
npm run dev:admin     # 启动后台
npm run build:admin   # 构建后台
npm run test          # 运行测试
npm run lint          # 静态检查
npm run format        # 格式化代码
```
