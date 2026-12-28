---
version: 1
slug: 'apps-weapp'
primary_target: 'apps/weapp'
related_targets: []
---

# Surface brief: apps/weapp（EzShop 顾客端）

- scope: 微信小程序 + H5 双端首版骨架；tabBar 首页/购物车/我的；「我的」对准后端会员登录/登出与会话态。
- mode: Operate
- audience: 顾客（演示/练手场景），手机碎片时间使用，室内与户外自然光 → 浅色表面。
- job: 进入即懂这是什么店、当前能做什么；微信一键登录建立会员会话；查看与退出会话。
- proof: 后端 /app/auth/login 与 /app/auth/logout 真实契约；登录 VO 的 nickname/memberId/expiresAt 真实回显；商品域未落地，不伪造商品与价格。
- constraints: 个人主体体验版、不公开发布；诚实文案（开发中能力标禁用）；性能约束禁 ambient 循环动效；craft bar 淘宝为主、京东/拼多多为辅（只取完成度，不抄视觉）；契约镜像 admin（msg 直显、ID 字符串、GMT+8 显式换算）。
- open decisions: 商品域契约落地后的首页商品流与购物车结算形态；H5 公开演示部署（api.hoshiikunn.cn）。

## Direction contract

- THESIS: 把「会员会话」当作首版唯一真实机制来展示——登录卡到会员头的状态转变就是主角；拒绝电商类目默认的空货架假商品流。
- OWN-WORLD: 浅色冷灰底 + 白卡 + 单一 EzShop indigo 强调色承主操作与选中态；系统中文 sans 单家族、固定 rpx 尺度；12px 圆角卡、全宽 44px 主按钮、列表行 leading 图标 + trailing chevron；语义色只承状态。
- STORY: 顾客进入即懂「这是 EzShop 顾客端、现在能登录/看会话、商城在建」；点微信一键登录看到 loading 到会员头的真实回显；能退出并回到登录卡。
- FIRST VIEWPORT: 首页首屏 = 品牌行（EzShop 字标 + 顾客端标签）+ 一张「当前能力」诚实卡（登录/会话/退出可用行，商品/加购/下单开发中禁用行）+ 主按钮「去我的登录」；我的页首屏 = 登录卡（guest）或会员头 + 会话信息（logged-in）。
- FORM: canon，用户原话 pin：「平常生产级项目都用的样式」；craft bar 原话：「京东 淘宝 拼多多 ，主要以淘宝为主 其余为辅」；seed: none (pinned)。
- FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
