---
name: EzShop Weapp Customer Surface
description: 顾客端 Operate 浅色表面——暖橙市集：淘宝式市集语法的自有翻译，诚实开市预告与真实会员会话
colors:
  bg: '#f4f5f6'
  surface: '#ffffff'
  ink: '#202226'
  ink-2: '#646a73'
  ink-3: '#9aa1a9'
  line: '#ebecee'
  accent: '#d4380d'
  accent-press: '#b32e0a'
  accent-bright: '#fa541c'
  accent-tint: '#fff1e8'
  band-from: '#d4380d'
  band-to: '#b32e0a'
  danger: '#b42318'
  danger-tint: '#fdecea'
  danger-press: '#fbd9d5'
  success: '#0b7a55'
  success-bright: '#0e9f6e'
  success-tint: '#e5f4ef'
  icon-disabled: '#c3c9cf'
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', 'Segoe UI', sans-serif"
    fontSize: '44rpx'
    fontWeight: 700
    lineHeight: 1.2
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', 'Segoe UI', sans-serif"
    fontSize: '36rpx'
    fontWeight: 700
    lineHeight: 1.3
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', 'Segoe UI', sans-serif"
    fontSize: '34rpx'
    fontWeight: 600
    lineHeight: 1.3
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
  detail:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', 'Segoe UI', sans-serif"
    fontSize: '26rpx'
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
  micro:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', 'Segoe UI', sans-serif"
    fontSize: '20rpx'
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
    rounded: '{rounded.pill}'
    height: '88rpx'
    width: '100%'
  button-primary-hover:
    backgroundColor: '{colors.accent-press}'
    textColor: '{colors.surface}'
  button-secondary:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink}'
    typography: '{typography.action}'
    rounded: '{rounded.pill}'
    height: '88rpx'
    width: '100%'
  button-secondary-hover:
    backgroundColor: '{colors.bg}'
    textColor: '{colors.ink}'
  button-danger:
    backgroundColor: '{colors.danger-tint}'
    textColor: '{colors.danger}'
    typography: '{typography.action}'
    rounded: '{rounded.pill}'
    height: '88rpx'
    width: '100%'
  button-danger-hover:
    backgroundColor: '{colors.danger-press}'
    textColor: '{colors.danger}'
  card:
    backgroundColor: '{colors.surface}'
    rounded: '{rounded.md}'
    padding: '32rpx'
  band:
    textColor: '{colors.surface}'
    rounded: '{rounded.md}'
    padding: '40rpx 32rpx'
  search-capsule:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink-2}'
    typography: '{typography.detail}'
    rounded: '{rounded.pill}'
    height: '72rpx'
    padding: '0 28rpx'
  notice:
    textColor: '{colors.ink}'
    padding: '64rpx 32rpx'
  notice-emblem:
    backgroundColor: '{colors.accent-tint}'
    rounded: '{rounded.round}'
    size: '160rpx'
  icon-cell-circle:
    backgroundColor: '{colors.accent-tint}'
    rounded: '{rounded.round}'
    size: '96rpx'
  icon-cell-circle-live:
    backgroundColor: '{colors.success-tint}'
  icon-cell-circle-off:
    backgroundColor: '{colors.bg}'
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
  member-avatar:
    backgroundColor: 'rgba(255, 255, 255, 0.18)'
    rounded: '{rounded.round}'
    size: '112rpx'
  session-value:
    textColor: '{colors.ink-2}'
    typography: '{typography.detail}'
  tab-bar:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink-2}'
  tab-bar-active:
    textColor: '{colors.accent}'
---

# Design System: EzShop Weapp Customer Surface

## Overview

**Creative North Star: "The Opening-Soon Market「待开市集」"**

这是一座搭好摊位、点亮店招、尚未开市的市集：搜索胶囊、金刚区、订单 icon 行、圆角白卡这些淘宝式市集语法让顾客一眼认出「这是购物应用」，但货架上只摆真货——首版唯一真实机制是会员会话，首页与购物车是诚实的开市预告牌。用户 pin 定调：「仿照淘宝的样式去设计 UI，不要直接照抄」「首页应展示 首页暂未开放，敬请期待，购物车同理，只有 我的 根据后端接口正常渲染内容」。取市集的语法与完成度，拒绝假商品流，也拒绝照抄淘宝的签名资产与品牌橙——这里的橙是自己的深朱橙。

Operate 模式，手机碎片时间、室内与户外自然光下使用，所以是浅色表面：暖灰底（#f4f5f6）托白卡，深朱橙（#d4380d）承主操作与选中态（白字对比 4.80:1），亮橙（#fa541c）只做图形与图标（白底 3.31:1，图形达标、不做正文），橙 tint（#fff1e8）铺底；「我的」头部一条深橙渐变带是全表面唯一的渐变，承会员身份。语义红绿只承状态。系统中文 sans 单家族、固定 rpx 尺度；动效只有 180ms 的按压/状态过渡，无 ambient 循环，可闲置静默。

本表面是 redesign v2「暖橙市集」，整体替换旧 indigo 冷灰世界（anti-reference），不是对旧世界的抛光。它与 admin 应用世界（`--ez-*`）及登录页夜场世界完全独立，令牌前缀 `--ezw-*`，定义于 `src/App.vue` 的 page 全局块，组件只引令牌不写死色值。图标资产由 `scripts/gen-icons.mjs` 从 lucide 几何光栅化（小程序不支持内联 SVG），单一 stroke 语法，provenance=脚本。

**Key Characteristics:**

- 暖灰底（#f4f5f6）+ 白卡（#ffffff），无阴影、色调分层
- 朱橙一族承市集身份：深朱橙 #d4380d 做文字/填充，亮橙 #fa541c 只做图形，tint #fff1e8 铺底
- 「我的」头部深橙渐变带（135deg，#d4380d→#b32e0a）是唯一的渐变与身份表达
- 系统中文 sans 单家族，固定 rpx 阶梯 20/22/24/26/28/30/32/34/36/44
- 24rpx 圆角卡、全宽 88rpx pill 主按钮、72rpx 禁用搜索胶囊、金刚区圆 tint 底 icon
- 诚实预告态：首页/购物车 exact 文案「…暂未开放，敬请期待」，开发中能力如实禁用
- 动效仅 0.18s ease-out 颜色/透明度过渡，无 ambient；图标单一 stroke 语法，provenance=脚本

## Colors

暖灰中性底上一族朱橙（深→亮→tint）承市集身份与主操作，红与绿退居状态语义，整个表面没有第二个装饰色。

### Primary

- **Market Vermilion 深朱橙** (#d4380d)：主强调色（`--ezw-accent`）。主按钮填充、tabBar 选中文字、品牌「顾客端」标签文字、头部渐变带起点。白字对比 4.80:1，可承正文级文字。
- **Vermilion Press** (#b32e0a)：主按钮按压态填充（`--ezw-accent-press`），也是头部渐变带终点，只用于 hover-class 一瞬与渐变。
- **Market Bright 亮橙** (#fa541c)：图形专用（`--ezw-accent-bright`）。tabBar 选中图标、预告牌 emblem 图标、accent 变体图标。白底对比 3.31:1，只达图形对比（≥3:1），不做文字。
- **Orange Tint** (#fff1e8)：朱橙浅底（`--ezw-accent-tint`）。品牌标签底、预告牌 160rpx emblem 圆底、金刚区默认圆底。
- **Band Gradient**（`--ezw-band-from` #d4380d → `--ezw-band-to` #b32e0a）：135deg 线性渐变，仅「我的」头部带一处。

### Semantic

- **Signal Red** (#b42318)：危险语义（`--ezw-danger`）。退出登录按钮文字、登录错误行内直显、`uni.showModal` 确认键色。
- **Red Tint** (#fdecea)：危险按钮浅底（`--ezw-danger-tint`），danger-on-tint 对比 5.75:1；按压加深为 **#fbd9d5**（danger-press，EzwButton 内的按压填充）。
- **Market Green** (#0b7a55)：可用状态文字（`--ezw-success`）。「可用」pill 文字、金刚区「可用」tag，success-on-tint 对比 4.71:1。
- **Green Bright** (#0e9f6e)：可用状态图形（`--ezw-success-bright`），success 变体图标专用。
- **Green Tint** (#e5f4ef)：「可用」pill 与金刚区 live 圆底（`--ezw-success-tint`）。

### Neutral

- **Warm Mist** (#f4f5f6)：页面底（`--ezw-bg`），也是行/金刚区按压底色、中性 pill 底、禁用金刚区圆底。
- **Counter White** (#ffffff)：卡面与 tabBar/导航栏底（`--ezw-surface`），主按钮与头部带文字色。
- **Ink** (#202226)：正文与标题（`--ezw-ink`）。
- **Ink-2** (#646a73)：次要说明文字（`--ezw-ink-2`），白底对比 5.45:1；tabBar 未选中文字、默认变体图标、搜索占位与预告说明。
- **Ink-3** (#9aa1a9)：弱化文字（`--ezw-ink-3`），禁用行/金刚区标签、muted 变体图标。
- **Hairline** (#ebecee)：2rpx 分隔线、次按钮与搜索胶囊描边（`--ezw-line`）。
- **Icon Disabled** (#c3c9cf)：禁用变体图标专用灰，仅存在于 `scripts/gen-icons.mjs` 的 COLORS.disabled，不进 CSS 令牌。

### Named Rules

**The One Accent Family Rule.** 朱橙一族只承市集身份与主操作：深朱橙做文字/填充（白字 ≥4.5:1），亮橙只做图形/图标；红绿只承状态语义。任何新色必须先以 `--ezw-*` 令牌入表，组件不得写死色值（例外仅三处：danger 按压填充 #fbd9d5、头部带白字与 rgba(255, 255, 255, 0.18) 头像底、图标管线的 disabled 灰）。

**The Honest State Rule.** 「可用」= success tint pill/圆底 + success 图标 + success 文字 tag；「开发中」= 中性 pill + 禁用态（ink-3 标签、disabled 图标、金刚区灰圆底、行无 chevron、无按压反馈）。预告牌用 exact 文案「首页暂未开放，敬请期待」「购物车暂未开放，敬请期待」，状态如实标注，不伪造可用性。

## Typography

**Display / Body / Label Fonts:** 同一族系统中文 sans：-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', 'Segoe UI', sans-serif。不引入 webfont，字重只取 400/600/700，层级靠字号与字重，不靠字体切换。

### Hierarchy

- **Display** (700, 44rpx, 1.2)：首页品牌字标「EzShop」，全表面唯一一处。
- **Headline** (700, 36rpx, 1.3)：预告牌标题（EzwNotice）；会员昵称同字号字重、行高收紧为 1.2。
- **Title** (600, 34rpx, 1.3)：卡标题（`.ezw-title`），如「逛市集」「我的订单」。
- **Action** (600, 30rpx, 1)：按钮标签（EzwButton）。
- **Body** (400, 28rpx, 1.5)：默认正文与行标签，page 基准字号。
- **Detail** (400, 26rpx, 1.5)：搜索占位、预告说明、会话有效期值（tabular-nums）。
- **Label** (400, 24rpx, 1.5)：次要说明（`.ezw-sub`）、金刚区标签、会员副题、错误直显行、页脚。
- **Caption** (400, 22rpx, 1.5)：行 pill 与品牌「顾客端」标签。
- **Micro** (400, 20rpx, 1.5)：金刚区状态 tag（可用/开发中）。

### Named Rules

**The Fixed rpx Rule.** 尺度固定为 20/22/24/26/28/30/32/34/36/44rpx 阶梯（750rpx = 屏宽），新增字号只能取阶梯值（32rpx 现用于图标尺寸，字号阶梯保留该档）；不随视口宽度缩放字号，不用负字距；数字回显（会员 ID、有效期）用 font-variant-numeric: tabular-nums。

## Layout

单列纵向流：`.ezw-page` 为 flex column，块间 gap 24rpx，页面 padding 24rpx 24rpx calc(32rpx + env(safe-area-inset-bottom))，min-height 100vh。卡内 padding 32rpx；头部带 padding 40rpx 32rpx；预告牌居中、padding 64rpx 32rpx、块间 gap 20rpx、按钮宽 400rpx；列表行 padding 26rpx 0、图标与文字 gap 20rpx；金刚区四格 flex 均分（cell flex:1、min-width:0、列内 gap 12rpx、padding 8rpx 0）；搜索胶囊高 72rpx、padding 0 28rpx。

间距节奏取 8/16/24/32rpx 四档（spacing xs/sm/md/lg），12/20/26/40/64rpx 是组件局部值。双端策略：mp-weixin 走原生 tabBar（首页/购物车/我的三 tab）与白色导航栏（navigationBarBackgroundColor #ffffff、黑色标题文字）；H5 在 ≥560px 视口把 page 收拢为 max-width 560px 居中，模拟手机壳。已知漂移：`pages.json` globalStyle.backgroundColor 仍为 v1 残留 #f5f6f8，与 page 令牌 #f4f5f6 不一致，待对齐；页面背景以 `--ezw-bg` 为准。

## Elevation & Depth

完全平面的市集：全表面无 box-shadow、无 backdrop-filter。层级靠色调分层——暖灰底（#f4f5f6）托白卡（#ffffff），卡内靠 2rpx Hairline 分隔线（行底边）组织信息。唯一的「深度」表达是「我的」头部带的深橙渐变：它是身份带，不是阴影。按压反馈是颜色位移而非抬升：主按钮深朱橙→Vermilion Press，行/金刚区/次按钮白→Warm Mist，danger→#fbd9d5。

**Shadow Vocabulary:** 无（明确声明：本项目不使用阴影令牌）。

### Named Rules

**The Flat Market Rule.** 不加阴影、不加玻璃质感；需要分层时先问底色差与 2rpx 分隔线够不够；渐变只允许头部带这一处身份表达。审计测试：src 下 rg box-shadow 应零命中。

## Shapes

圆角语言是「饱满的市集」：卡与头部带统一 24rpx（`--ezw-radius`，390px 屏约 12px）；按钮与搜索胶囊用 999rpx 全圆 pill（`--ezw-pill`），是 v2 相对 v1 的签名升级；状态标签同为 pill。正圆（50%）承图形容器：预告牌 emblem 160rpx、金刚区圆底 96rpx、会员头像 112rpx。`--ezw-radius-sm` 16rpx 用于金刚区 cell 的按压圆角。描边统一 2rpx Hairline：行分隔、次按钮外框、搜索胶囊外框。图标圆头圆角笔画（stroke-linecap/linejoin round），与组件圆角语言同源。

## Components

**EzwButton（pill 全宽主操作）**：市集唯一的大动作，饱满全圆。全宽、高 88rpx、圆角 999rpx、标签 30rpx/600。三型：primary = 深朱橙底白字；secondary = 白底 ink 字 + 2rpx Hairline 描边；danger = Red Tint 底 Signal Red 字（退出登录专用）。按压（hover-class，停留 120ms）：primary→#b32e0a、secondary→#f4f5f6、danger→#fbd9d5。loading：文案换 loadingText（如「登录中…」）、opacity 0.8、屏蔽 tap；disabled：opacity 0.55、屏蔽 tap、hover-class 为 none。过渡仅 background-color/opacity 0.18s ease-out。

**EzwSearch（禁用搜索胶囊）**：市集语法的诚实翻译——形状在、能力不在。高 72rpx、pill 全圆、白底 + 2rpx Hairline 描边，leading 32rpx search-muted 图标 + 26rpx ink-2 占位「商品搜索暂未开放」。静态 view，无 tap affordance、无按压反馈。

**EzwNotice（开市预告牌，签名组件）**：把「尚未开市」做成诚实的预告橱窗。居中列、gap 20rpx、padding 64rpx 32rpx；160rpx 正圆 Orange Tint emblem 承 72rpx 亮橙图标（首页 store、购物车 cart）；36rpx/700 标题用 exact 文案「首页暂未开放，敬请期待」/「购物车暂未开放，敬请期待」；26rpx ink-2 说明（max-width 520rpx）直说开市条件；400rpx 宽 primary 按钮（margin-top 16rpx）。首页按钮文案随会话态切换：guest「去我的登录」/ logged「查看我的会话」；购物车「去首页看看」。

**EzwIconCell（金刚区）**：市集的入口语法，四格 flex 均分。96rpx 正圆底三态：warm = Orange Tint（默认）、live = Green Tint（可用）、off = Warm Mist（禁用），承 44rpx 对应变体图标；24rpx 标签（禁用 ink-3）+ 20rpx 状态 tag（「可用」success 字、其余 ink-2）。按压底色 Warm Mist、圆角 16rpx、过渡 0.18s；禁用无按压反馈。首页四格：会员会话（可用）/商品浏览/加购结算/订单评价（开发中）；「我的」订单行：待付款/待发货/待收货/评价（开发中）。

**EzwRow（服务列表行）**：leading 40rpx 图标 + 28rpx 标签 + 状态 pill + trailing 32rpx muted chevron。行 padding 26rpx 0，底边 2rpx Hairline（末行免），按压底色 Warm Mist。图标变体 default/muted/accent/success 对应光栅化产物；禁用行换 disabled 图标、标签 ink-3、隐藏 chevron、不响应 tap。「可用」pill = Green Tint 底 Market Green 字；其余 pill = Warm Mist 底 ink-2 字；pill 22rpx、padding 4rpx 16rpx、全圆。

**卡与头部带（`.ezw-card` / `.ezw-band`）**：白卡 24rpx 圆角、padding 32rpx，是所有信息的容器；标题 34rpx/600 + 24rpx ink-2 副题。头部带是「我的」的签名形态：135deg 深橙渐变（#d4380d→#b32e0a）、24rpx 圆角、padding 40rpx 32rpx、白字；112rpx 正圆 rgba(255, 255, 255, 0.18) 头像承 52rpx user-paper 白色图标；昵称 36rpx/700（word-break: break-all）+ 24rpx 白色副题——guest 显示「未登录 / 微信一键登录，建立会员会话」，logged 显示昵称 + 会员 ID。会话卡为 space-between 行：「会话有效期至」24rpx ink-2 + 26rpx ink-2 tabular-nums 值。登录错误 24rpx Signal Red 居中直显（role=alert）；退出走 `uni.showModal` 二次确认（确认键 #b42318），成功 toast「已退出登录」。

**品牌行与页脚**：44rpx/700「EzShop」字标 + Orange Tint 底深朱橙字「顾客端」pill（22rpx、padding 4rpx 16rpx），仅首页首屏；页脚 24rpx ink-2 居中「EzShop 个人练手项目 · 演示环境」。

**原生 tabBar / 导航栏**：白底三 tab（首页/购物车/我的），未选中文字 #646a73、选中文字 #d4380d；tab 图标 81px 光栅化、stroke 1.8，未选中 muted 灰 #9aa1a9、选中亮橙 #fa541c——文字用深朱橙保对比，图标用亮橙保图形活力。导航栏白底黑字。

**图标管线（签名资产）**：`scripts/gen-icons.mjs` 以 lucide 24 viewBox 几何为唯一来源（home/cart/user/chevron-right/map-pin/receipt/settings/logout/check/package/info/store/search/truck 共 14 形），sharp 光栅化：tabBar 81px/stroke 1.8 双态，页内 48px/stroke 2 五变体（default #646a73、muted #9aa1a9、disabled #c3c9cf、accent #fa541c、success #0e9f6e）+ user-paper #ffffff。改色改形必须改脚本重生成，provenance=脚本。

## Do's and Don'ts

### Do:

- **Do** 组件只引 `--ezw-*` 令牌（`src/App.vue` page 全局定义）；新色先入令牌表再使用。
- **Do** 用固定 rpx 阶梯 20/22/24/26/28/30/32/34/36/44；750rpx = 屏宽，数字回显用 tabular-nums。
- **Do** 主操作用全宽 88rpx pill 深朱橙按钮，一屏一个主按钮；次操作 secondary、退出类 danger。
- **Do** 深朱橙 #d4380d 做文字/填充（白字 4.80:1），亮橙 #fa541c 只做图形/图标（白底 3.31:1 图形达标）。
- **Do** 语义色只承状态：success #0b7a55 / danger #b42318 配各自 tint 底；图标变体用 bright（#0e9f6e / #fa541c）。
- **Do** 图标一律走 `scripts/gen-icons.mjs` 重生成（lucide 几何、单一 stroke 语法），provenance=脚本。
- **Do** 开发中能力用禁用态 + 中性「开发中」pill 如实标注；预告牌用 exact 文案「…暂未开放，敬请期待」。
- **Do** 动效仅 0.18s ease-out 颜色/透明度过渡，按压停留 120ms，可闲置静默；底部留 safe-area padding。

### Don't:

- **Don't** 伪造商品、价格或可用能力；拒绝空货架假商品流。
- **Don't** 加 box-shadow、backdrop-filter、ambient 循环动画或多层无限动效。
- **Don't** 混用 admin `--ez-*` 或登录页夜场世界令牌；weapp 是独立表面世界。
- **Don't** 照抄淘宝签名资产与品牌橙；市集语法必须自有翻译。
- **Don't** 用亮橙 #fa541c 做正文文字（白底 3.31:1 不达 4.5:1）；不引入第二强调色或 webfont。
- **Don't** 在头部带之外加渐变装饰。
- **Don't** 随视口缩放字号或用负字距。
- **Don't** 手绘 SVG 或手改 PNG 绕过图标脚本管线（小程序不支持内联 SVG）；不给禁用行保留 chevron 或可点反馈。
