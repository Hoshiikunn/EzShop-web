# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

内部员工与管理员（单人练手项目的运营角色）：在桌面浏览器为主、偶尔移动端的场景下登录后台，完成用户/角色/菜单/日志/OSS 等管理任务。前台顾客小程序（weapp）尚未启动。（inferred：来自仓库 README 与项目记忆，未经用户逐条确认）

## Product Purpose

EzShop「简易商店」的前端单仓：apps/admin 后台管理系统已完整落地，apps/weapp 前台小程序预留。成功 = 后台管理闭环可用、契约与后端 EzShop 对齐、版本同步发布。（inferred：同上）

## Positioning

个人练手项目，由 AI Agent 协作开发；动态菜单 + 页面/按钮级权限、私有桶 OSS 治理、深色模式为已落地能力。非商业产品，无对外商业声明。（inferred：同上）

## Operating Context

开发：Ubuntu 24.04，Node 24 / npm 11，Vite 7 + Vue 3 + Element Plus + Pinia；后端 Spring Boot 2.7（JDK 8）端口 13830，/admin 命名空间。发布跟随后端版本，GitHub releases 记录细节。（confirmed：仓库配置与记忆）

## Capabilities and Constraints

- 登录：账号密码 + JWT（localStorage），401 清 token 跳登录；登录失败 msg 直显（含后端 101002 防刷提示）。
- 权限标识冒号串（如 sys:user:reset:password）；菜单 openStyle 外链新标签。
- 性能约束（历史教训 #89）：禁止多层无限循环动画叠加 drop-shadow/backdrop-filter 的全量重绘；动效需可闲置静默、尊重 prefers-reduced-motion、照顾低端设备。
- 全站中文文案；组件引用 --ez-* 令牌（应用内世界）；登录页重设计为独立表面世界，不改应用令牌。
- 测试 Vitest + jsdom colocated；commit 前 test 必过；质量基线 test+lint+build。

## Brand Commitments

名称 EzShop / 星井ほしいくん 个人项目；现有应用世界为浅色/深色双主题 --ez-* 令牌 + Element Plus。2026-12-26 用户为登录页 pinned 新表面世界：左右分屏、玻璃质感卡片、全屏插画/场景沉浸、简约几何+渐变、深色科技蓝、打破边界、动效背景。（confirmed：用户 brief 原文）

## Evidence on Hand

无真实商业素材/客户/定价；插画为生成资产（synthetic，需标注）。现有登录页代码与 LoginBackground canvas 为旧世界证据。（confirmed：仓库现状）

## Product Principles

1. 契约以后端为准，不提前锁定未确定接口。
2. 动效服务于状态与反馈，且必须性能安全、可静默。
3. 文案诚实直白，错误直显后端 msg。
4. 版本与后端同步，细节沉淀在 releases 而非 README 堆砌。

## Accessibility & Inclusion

prefers-reduced-motion 尊重（旧登录已实现）；表单 label/autocomplete/role=alert 保留；对比度正文 ≥4.5:1。（confirmed：代码现状 + craft-floor）
