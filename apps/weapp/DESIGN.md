---
name: EzShop Weapp Customer Surface
description: 顾客端 Operate 浅色表面——冷灰底白卡 + 单一 indigo 强调，会员会话是首版主角
colors:
  bg: '#f5f6f8'
  surface: '#ffffff'
  ink: '#1f2430'
  ink-2: '#5a6472'
  ink-3: '#8a94a6'
  line: '#e6e9ef'
  accent: '#2b53c8'
  accent-press: '#2346a8'
  accent-tint: '#eef2fc'
  danger: '#b42318'
  danger-tint: '#fdecea'
  danger-press: '#fbd9d5'
  success: '#0e6b4d'
  success-tint: '#e5f4ef'
  icon-disabled: '#b9c1cf'
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', 'Segoe UI', sans-serif"
    fontSize: '44rpx'
    fontWeight: 700
    lineHeight: 1.2
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', 'Segoe UI', sans-serif"
    fontSize: '34rpx'
    fontWeight: 600
    lineHeight: 1.3
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', 'Segoe UI', sans-serif"
    fontSize: '32rpx'
    fontWeight: 600
    lineHeight: 1.5
  action:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', 'Segoe UI', sans-serif"
    fontSize: '30rpx'
    fontWeight: 600
    lineHeight: 1
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', 'Segoe UI', sans-serif"
    fontSize: '28rpx'
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', 'Segoe UI', sans-serif"
    fontSize: '24rpx'
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', 'Segoe UI', sans-serif"
    fontSize: '22rpx'
    fontWeight: 400
    lineHeight: 1.5
rounded:
  md: '24rpx'
  sm: '16rpx'
  pill: '999rpx'
  round: '50%'
spacing:
  xs: '8rpx'
  sm: '16rpx'
  md: '24rpx'
  lg: '32rpx'
components:
  button-primary:
    backgroundColor: '{colors.accent}'
    textColor: '{colors.surface}'
    typography: '{typography.action}'
    rounded: '{rounded.md}'
    height: '88rpx'
    width: '100%'
  button-primary-hover:
    backgroundColor: '{colors.accent-press}'
    textColor: '{colors.surface}'
  button-secondary:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink}'
    typography: '{typography.action}'
    rounded: '{rounded.md}'
    height: '88rpx'
    width: '100%'
  button-secondary-hover:
    backgroundColor: '{colors.bg}'
    textColor: '{colors.ink}'
  button-danger:
    backgroundColor: '{colors.danger-tint}'
    textColor: '{colors.danger}'
    typography: '{typography.action}'
    rounded: '{rounded.md}'
    height: '88rpx'
    width: '100%'
  button-danger-hover:
    backgroundColor: '{colors.danger-press}'
    textColor: '{colors.danger}'
  card:
    backgroundColor: '{colors.surface}'
    rounded: '{rounded.md}'
    padding: '32rpx'
  row:
    textColor: '{colors.ink}'
    typography: '{typography.body}'
    padding: '26rpx 0'
  row-disabled:
    textColor: '{colors.ink-3}'
  row-tag:
    backgroundColor: '{colors.bg}'
    textColor: '{colors.ink-2}'
    typography: '{typography.caption}'
    rounded: '{rounded.pill}'
    padding: '4rpx 16rpx'
  row-tag-live:
    backgroundColor: '{colors.success-tint}'
    textColor: '{colors.success}'
  brand-tag:
    backgroundColor: '{colors.accent-tint}'
    textColor: '{colors.accent}'
    typography: '{typography.caption}'
    rounded: '{rounded.pill}'
    padding: '4rpx 16rpx'
  empty-state:
    textColor: '{colors.ink}'
    padding: '72rpx 32rpx'
  tab-bar:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink-2}'
  tab-bar-active:
    textColor: '{colors.accent}'
---

# Design System: EzShop Weapp Customer Surface

## Overview

**Creative North Star: "The Honest Counter「诚实柜台」"**

这是一个只摆真货的柜台：首版唯一真实机制是会员会话，登录卡到会员头的状态转变就是主角。顾客进入即懂「这是 EzShop 顾客端、现在能登录/看会话、商城在建」；开发中的能力如实标禁用，拒绝电商类目默认的空货架假商品流。表面性格由用户 pin 死的 canon 定调——「平常生产级项目都用的样式」；craft bar 是「京东 淘宝 拼多多 ，主要以淘宝为主 其余为辅」，只取完成度，不抄视觉。

Operate 模式，手机碎片时间、室内与户外自然光下使用，所以是浅色冷灰底 + 白卡的平静表面：无阴影、以底色差分层，单一 EzShop indigo 承主操作与选中态，语义色只承状态。系统中文 sans 单家族、固定 rpx 尺度，不引入第二字体或装饰色。动效只有 180ms 的按压/状态过渡，无 ambient 循环，可闲置静默。

本表面与 admin 应用世界（--ez-_）及登录页夜场世界完全独立，令牌前缀 --ezw-_，定义于 src/App.vue 的 page 全局块，组件只引令牌不写死色值。图标资产由 scripts/gen-icons.mjs 从 lucide 几何光栅化（小程序不支持内联 SVG），单一 stroke 语法，provenance=脚本。

**Key Characteristics:**

- 浅色冷灰底（#f5f6f8）+ 白卡（#ffffff），无阴影、色调分层
- 单一 EzShop indigo（#2b53c8）承主操作与选中态；语义色只承状态
- 系统中文 sans 单家族，固定 rpx 尺度 22/24/28/30/32/34/44
- 24rpx 圆角卡、全宽 88rpx 主按钮、leading 图标 + trailing chevron 列表行
- 动效仅 0.18s ease-out 颜色/透明度过渡，无 ambient
- 诚实文案：开发中能力标禁用，不伪造商品与价格
- 图标单一 stroke 语法，scripts/gen-icons.mjs 光栅化，provenance=脚本

## Colors

冷灰中性底上只有一抹 EzShop indigo，红与绿退居状态语义，整个表面没有第二个装饰色。

### Primary

- **EzShop Indigo** (#2b53c8)：唯一强调色（--ezw-accent）。主按钮填充、tabBar 选中态、品牌标签文字、会员头像图标、登录卡图标。
- **Indigo Press** (#2346a8)：主按钮按压态填充（--ezw-accent-press），只用于 hover-class 一瞬。
- **Indigo Tint** (#eef2fc)：indigo 的浅底（--ezw-accent-tint），品牌「顾客端」标签底、会员头像圆底。

### Semantic

- **Signal Red** (#b42318)：危险语义（--ezw-danger）。退出登录按钮文字、登录错误行内直显、uni.showModal 确认键色。
- **Red Tint** (#fdecea)：危险按钮浅底（--ezw-danger-tint）；按压加深为 **#fbd9d5**（danger-press，EzwButton 内的按压填充）。
- **Counter Green** (#0e6b4d)：可用状态（--ezw-success）。「可用」pill 文字、success 变体图标。
- **Green Tint** (#e5f4ef)：「可用」pill 浅底（--ezw-success-tint）。

### Neutral

- **Cool Mist** (#f5f6f8)：页面底（--ezw-bg），也是行按压底色与中性 pill 底。
- **Counter White** (#ffffff)：卡面与 tabBar/导航栏底（--ezw-surface），主按钮文字色。
- **Ink** (#1f2430)：正文与标题（--ezw-ink）。
- **Ink-2** (#5a6472)：次要说明文字（--ezw-ink-2），tabBar 未选中文字、默认变体图标。
- **Ink-3** (#8a94a6)：弱化文字（--ezw-ink-3），禁用行标签、muted 变体图标。
- **Hairline** (#e6e9ef)：2rpx 分隔线与次按钮描边（--ezw-line）。
- **Icon Disabled** (#b9c1cf)：禁用变体图标专用灰，仅存在于 scripts/gen-icons.mjs 的 COLORS.disabled，不进 CSS 令牌。

### Named Rules

**The One Accent Rule.** indigo 只承主操作与选中态；红绿只承状态语义。任何新色必须先以 --ezw-* 令牌入表，组件不得写死色值（唯一例外是 danger 按压填充 #fbd9d5 与图标管线的 disabled 灰）。

**The Honest State Rule.** 「可用」= success tint pill + success 图标；「开发中」= 中性 pill + 禁用行（ink-3 标签、disabled 图标、无 chevron）。状态如实标注，不伪造可用性。

## Typography

**Display / Body / Label Fonts:** 同一族系统中文 sans：-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', 'Segoe UI', sans-serif。不引入 webfont，字重只取 400/600/700，层级靠字号与字重，不靠字体切换。

### Hierarchy

- **Display** (700, 44rpx, 1.2)：首页品牌字标「EzShop」，全表面唯一一处。
- **Title** (600, 34rpx, 1.3)：卡标题（.ezw-title），如「当前能力」「登录 EzShop 顾客端」。
- **Headline** (600, 32rpx, 1.5)：会员昵称（member-name）。
- **Action** (600, 30rpx, 1)：按钮标签（EzwButton）；空态标题同字号同字重（30rpx/600）。
- **Body** (400, 28rpx, 1.5)：默认正文与行标签，page 基准字号。
- **Label** (400, 24rpx, 1.5)：次要说明（.ezw-sub）、会话有效期值（tabular-nums）、错误直显行。
- **Caption** (400, 22rpx, 1.5)：pill 标签（可用/开发中/顾客端）。

### Named Rules

**The Fixed rpx Rule.** 尺度固定为 22/24/28/30/32/34/44rpx（750rpx = 屏宽），不随视口宽度缩放字号，不用负字距；数字回显（会员 ID、有效期）用 font-variant-numeric: tabular-nums。

## Layout

单列纵向流：.ezw-page 为 flex column，块间 gap 24rpx，页面 padding 24rpx 24rpx calc(32rpx + env(safe-area-inset-bottom))，min-height 100vh。卡内 padding 32rpx；列表行 padding 26rpx 0、图标与文字 gap 20rpx。空态居中，padding 72rpx 32rpx；登录卡居中，padding 56rpx 32rpx。

双端策略：mp-weixin 走原生 tabBar（首页/购物车/我的三 tab）与白色导航栏（navigationBarBackgroundColor #ffffff、黑色标题文字、窗口底 #f5f6f8）；H5 在 ≥560px 视口把 page 收拢为 max-width 560px 居中，模拟手机壳。间距节奏取 8/16/24/32rpx 四档（spacing xs/sm/md/lg），行内 26rpx 与空态 72rpx 是组件局部值。

## Elevation & Depth

完全平面的柜台：全表面无 box-shadow、无 backdrop-filter。层级靠色调分层——冷灰底（#f5f6f8）托白卡（#ffffff），卡内靠 2rpx Hairline 分隔线（行底边、会员信息区顶边）组织信息。按压反馈是颜色位移而非抬升：主按钮 indigo→Indigo Press，行与次按钮白→Cool Mist。

**Shadow Vocabulary:** 无（明确声明：本项目不使用阴影令牌）。

### Named Rules

**The Flat Counter Rule.** 不加阴影、不加玻璃质感；需要分层时先问底色差与 2rpx 分隔线够不够。审计测试：src 下 rg box-shadow 应零命中。

## Shapes

圆角只有两档加两个特例：卡与按钮统一 24rpx（--ezw-radius，390px 屏约 12px）；--ezw-radius-sm 16rpx 已定义、当前无组件使用，留给未来紧凑表面。pill 标签 999rpx 全圆；会员头像 96rpx 正圆（50%）承 48rpx indigo 图标。描边统一 2rpx Hairline：行分隔、次按钮外框、会员信息分隔。图标圆头圆角笔画（stroke-linecap/linejoin round），与组件圆角语言同源。

## Components

**EzwButton（全宽主操作）**：柜台唯一的大动作。全宽、高 88rpx、圆角 24rpx、标签 30rpx/600。三型：primary = indigo 底白字；secondary = 白底 ink 字 + 2rpx Hairline 描边；danger = Red Tint 底 Signal Red 字（退出登录专用）。按压（hover-class，停留 120ms）：primary→#2346a8、secondary→#f5f6f8、danger→#fbd9d5。loading：文案换 loadingText（如「登录中…」）、opacity 0.8、屏蔽 tap；disabled：opacity 0.55、屏蔽 tap。过渡仅 background-color/opacity 0.18s ease-out。

**EzwRow（能力列表行）**：leading 40rpx 图标 + 28rpx 标签 + 状态 pill + trailing 32rpx muted chevron。行 padding 26rpx 0，底边 2rpx Hairline（末行免），按压底色 Cool Mist。图标变体 default/muted/accent/success 对应光栅化产物；禁用行换 disabled 图标、标签 ink-3、隐藏 chevron、不响应 tap。「可用」pill = Green Tint 底 Counter Green 字；其余 pill = Cool Mist 底 ink-2 字；pill 22rpx、padding 4rpx 16rpx、全圆。

**EzwEmpty（诚实空态）**：居中列，120rpx muted 图标 + 30rpx/600 标题 + 24rpx ink-2 说明（max-width 480rpx）+ 可选 320rpx 宽 secondary 按钮。文案直说能力在建（购物车：「加购与结算能力开发中…」），不摆假商品。

**卡（.ezw-card）**：白面 24rpx 圆角、padding 32rpx，是所有信息的容器；标题 34rpx/600 + 24rpx ink-2 副题。登录卡与会员头卡是它的两个签名形态：登录卡居中（96rpx indigo user 图标 + 标题 + 副题 + 主按钮 + 24rpx Signal Red 错误直显行 role=alert）；会员头卡 = 96rpx 正圆 Indigo Tint 头像 + 昵称/会员 ID + 2rpx 分隔线下的「会话有效期至」行（tabular-nums）。

**品牌行**：44rpx/700「EzShop」字标 + Indigo Tint 底 indigo 字「顾客端」pill，仅首页首屏。

**原生 tabBar / 导航栏**：白底三 tab（首页/购物车/我的），未选中文字 #5a6472、选中 #2b53c8；tab 图标 81px 光栅化、stroke 1.8，未选中 muted 灰、选中 indigo。导航栏白底黑字。退出登录确认走 uni.showModal，确认键色 #b42318。

**图标管线（签名资产）**：scripts/gen-icons.mjs 以 lucide 24 viewBox 几何为唯一来源，sharp 光栅化：tabBar 81px/stroke 1.8 双态，页内 48px/stroke 2 五变体（default #5a6472、muted #8a94a6、disabled #b9c1cf、accent #2b53c8、success #0e6b4d）。改色改形必须改脚本重生成，provenance=脚本。

## Do's and Don'ts

### Do:

- **Do** 组件只引 --ezw-* 令牌（src/App.vue page 全局定义）；新色先入令牌表再使用。
- **Do** 用固定 rpx 尺度 22/24/28/30/32/34/44；750rpx = 屏宽，数字回显用 tabular-nums。
- **Do** 主操作用全宽 88rpx indigo 按钮，一屏一个主按钮；次操作 secondary、退出类 danger。
- **Do** 语义色只承状态：success #0e6b4d / danger #b42318 配各自 tint 底。
- **Do** 图标一律走 scripts/gen-icons.mjs 重生成（lucide 几何、单一 stroke 语法），provenance=脚本。
- **Do** 开发中能力用禁用行 + 中性「开发中」pill 如实标注；可用能力用「可用」绿 pill。
- **Do** 动效仅 0.18s ease-out 颜色/透明度过渡，按压停留 120ms，可闲置静默。
- **Do** 底部留 safe-area：padding-bottom calc(32rpx + env(safe-area-inset-bottom))。

### Don't:

- **Don't** 伪造商品、价格或可用能力；拒绝空货架假商品流。
- **Don't** 加 box-shadow、backdrop-filter、ambient 循环动画或多层无限动效。
- **Don't** 混用 admin --ez-* 或登录页夜场世界令牌；weapp 是独立表面世界。
- **Don't** 引入第二强调色、渐变装饰或 webfont；indigo 唯一、系统 sans 单家族。
- **Don't** 随视口缩放字号或用负字距。
- **Don't** 手绘 SVG 或手改 PNG 绕过图标脚本管线（小程序不支持内联 SVG）。
- **Don't** 给禁用行保留 chevron 或可点反馈；禁用即无 affordance。
