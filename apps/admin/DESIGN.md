---
name: EzShop Admin Login Surface
description: 登录页独立表面世界——indigo 夜场能力橱窗 + 浅色表单面板
colors:
  night-ink: '#1a2140'
  night-mid: '#232c5c'
  night-rise: '#2b3a72'
  periwinkle: '#8ea2ff'
  teal: '#5eead4'
  panel-bg: '#f8faff'
  ink: '#26324d'
  ink-soft: '#55637f'
  input-fill: '#eef1f9'
  action: '#2b53c8'
  action-hover: '#3866f2'
  error: '#d92d20'
  paper: '#ffffff'
typography:
  display:
    fontFamily: "Inter, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: 'clamp(22px, 2.4vw, 30px)'
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: '0.01em'
  title:
    fontFamily: "Inter, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: '28px'
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "Inter, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: '14px'
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Inter, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: '14px'
    fontWeight: 500
  meta:
    fontFamily: "Inter, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: '12.5px'
    fontWeight: 400
rounded:
  sm: '2px'
  md: '10px'
  lg: '12px'
  pill: '999px'
  round: '50%'
spacing:
  xs: '8px'
  sm: '10px'
  md: '12px'
  lg: '18px'
  xl: '22px'
components:
  button-submit:
    backgroundColor: '{colors.action}'
    textColor: '{colors.paper}'
    rounded: '{rounded.md}'
    height: '46px'
  button-submit-hover:
    backgroundColor: '{colors.action-hover}'
  input-control:
    backgroundColor: '{colors.input-fill}'
    textColor: '{colors.ink}'
    rounded: '{rounded.md}'
    height: '46px'
    padding: '0 14px'
  chip-capability:
    backgroundColor: 'rgba(142, 162, 255, 0.18)'
    textColor: '#e6eaff'
    rounded: '{rounded.pill}'
    padding: '7px 14px'
  carousel-control:
    backgroundColor: 'rgba(255, 255, 255, 0.14)'
    textColor: '{colors.paper}'
    rounded: '{rounded.round}'
    size: '36px'
---

# Design System: EzShop Admin Login Surface

## Overview

**Creative North Star: 「夜航橱窗」（Night Ops Showcase）**

登录门是产品能力的橱窗：左侧 indigo 夜场以轮播展示真实能力（动态菜单/权限、OSS 治理、深色模式），右侧浅色面板安静地收凭据。场景先证明系统活着，表单随后完成工作。

确认的视觉拒绝：ambient 粒子/浮动柱/呼吸光一类套路动效（「AI 味」）；对参照站的明显抄袭（Arco 纯蓝、isometric 克隆插画、描边方标签、方形轮播控件、白底描边输入、带箭头实心按钮、图标 trust trio）。本世界以自有三色（indigo 夜场 + periwinkle + teal）与换语法后的控件与之区分。

**Key Characteristics:**

- 分屏 57/43：左夜场橱窗、右浅色表单；移动端夜场压缩为顶部 band。
- 动效仅有目的：轮播切换、进度段填充、focus/hover 反馈；无 ambient 循环。
- 插画为代码原生 SVG 正面层叠语法（层叠面板/连接弧线/生命周期环/主题拨盘），非 isometric 克隆。
- 文案只陈述真实能力；不仿参照站的验证码/记住我/第三方登录。

## Colors

indigo 夜场承品牌与能力叙事，periwinkle/teal 做 accents 与进度；浅色面板承工作态，ink 族承文字。

### Primary

- **Night Ink / Night Mid / Night Rise** (#1a2140 / #232c5c / #2b3a72)：左场 165deg 渐变三段；叠加静态 periwinkle/teal 径向光晕。
- **Periwinkle** (#8ea2ff)：focus 环、进度段渐变起点、chips 底、active 段底色、水印。
- **Teal** (#5eead4)：进度段渐变终点、插画点缀、brand glyph 渐变终点。
- **Action / Action Hover** (#2b53c8 / #3866f2)：submit 实心与 hover。

### Neutral

- **Panel Bg** (#f8faff)：右面板底。
- **Ink / Ink Soft** (#26324d / #55637f)：标题/正文 与 label/sub/trust/placeholder。
- **Input Fill** (#eef1f9)：填充式输入底；focus 转白。
- **Paper** (#ffffff)：submit 文字、插画面板、brand glyph 底（渐变除外）。
- **Error** (#d92d20)：错误直显（≥4.5:1 on panel）。

**The Own-Clothes Rule.** 参照站只设 craft bar，不设世界：配色、控件语法、插画语法必须自有；骨架（分屏+轮播+浅表单）可共享。

## Typography

**Display / Body / Label Fonts:** Inter + PingFang SC / Microsoft YaHei / Noto Sans SC 系统栈（继承应用 body）。CJK 重字重承标题，安静字重承工作态。

### Hierarchy

- **Display** (700, clamp(22px, 2.4vw, 30px), 1.2, 0.01em)：轮播 slide 标题（白）。
- **Title** (700, 28px)：右面板「登录 EzShop」。
- **Body** (400, 14px)：slide sub、输入文字、sub。
- **Label** (500, 14px)：字段 label。
- **Meta** (400, 12.5px / 12px / 13px)：trust 行、tagline、chips。

## Layout

分屏 grid 57fr/43fr，min-height 100vh；左 flex column（brand / showcase flex:1 / foot），右 align-content center。≤880px 单列：夜场 band 置顶、控件与 chips 隐藏、foot 隐藏。间距节奏 8/10/12/18/22；左 padding clamp(20px,3vw,40px)，右 clamp(24px,4vw,64px)。

## Elevation & Depth

无 box-shadow 结构层：深度靠 tonal layering（夜场渐变+光晕、插画投影椭圆 #0e1330 50%、填充输入与白面板的明度差）。focus 环为唯一"lift"信号（2px offset 2）。

**The Flat-By-Tone Rule.** 深度用明度与光晕表达，不用投影堆叠；玻璃/backdrop-filter 不在本世界（v1 已拒绝）。

## Shapes

圆角策略：工作控件 10px（输入/submit）、brand glyph 12px、chips 999px、进度段 2px、轮播按钮 50%。边框仅 focus 态出现（输入 focus 1px periwinkle）；常态无边框填充式。

## Components

- **Submit**：实心 action、白字 600、46px、10px 圆角、无箭头；hover action-hover；disabled opacity .7；focus-visible 2px action offset 2。
- **Input Control**：填充 input-fill、图标前缀 ink-soft、46px、10px；focus-within 转白 + 1px periwinkle + 3px rgba(142,162,255,.22) 环；placeholder ink-soft。
- **Eye Button**：透明底 ink-soft 图标；hover ink；focus-visible 2px action offset 2；aria-label 随状态切换。
- **Capability Chip**：999 圆角、rgba(142,162,255,.18) 底、#e6eaff 字、lucide 14 图标 + 13px 文本。
- **Carousel Control**：36px 圆形、rgba(255,255,255,.14) 底、hover .24；focus-visible 2px periwinkle offset 2。
- **Progress Segment**：34×3、2px 圆角、rgba(255,255,255,.28) 底；active 底 rgba(142,162,255,.45) + 6s scaleX 渐变填充（periwinkle→teal）；paused 时填充冻结但 active 底色保持可读。
- **Brand Glyph**：38px、12px 圆角、periwinkle→teal 渐变、ink E 900。

## Do's and Don'ts

### Do:

- **Do** 动效只服务状态：轮播切换 .32s ease、进度段 6s linear、hover/focus .2s ease。
- **Do** 在 hover/focus/页面隐藏/≤880px/prefers-reduced-motion 时暂停自动轮播与进度填充。
- **Do** 用填充式输入 + focus 环承工作态；错误用 #d92d20 直显后端 msg。
- **Do** 轮播/chips/trust 只陈述真实能力。

### Don't:

- **Don't** 引入 ambient 循环动效（浮动柱/旋转环/呼吸光）——#89 性能教训与用户「AI 味」反馈。
- **Don't** 复用参照站签名语法（Arco 蓝/isometric 克隆/描边方标签/方形控件/白底描边输入/箭头 submit/图标 trust trio）。
- **Don't** 用 backdrop-filter 玻璃或 box-shadow 堆叠承深度。
- **Don't** 编造功能（验证码/记住我/第三方登录/租户隔离等）。
