---
version: 1
slug: 'apps-weapp'
primary_target: 'apps/weapp'
related_targets: []
---

# Surface brief: apps/weapp（EzShop 顾客端 · redesign v2）

- scope: 微信小程序 + H5 双端；tabBar 首页/购物车/我的；首页与购物车为「暂未开放，敬请期待」诚实预告态；我的吃后端会员真数据。
- mode: Operate
- audience: 顾客（演示/练手），手机碎片时间，室内/户外自然光 → 浅色表面。
- job: 进入即懂「市集尚未开市、但会员会话已可用」；微信一键登录/查看/退出会话。
- proof: /app/auth/login 与 /app/auth/logout 真实契约；nickname/memberId/expiresAt 真实回显；不伪造商品/价格/订单。
- constraints: 个人主体体验版不发布；诚实文案；禁 ambient 动效；契约镜像 admin；**redesign：旧 indigo 冷灰世界为 anti-reference，替换而非抛光**。
- open decisions: 商品域落地后的首页 feed 与购物车结算；H5 公开演示部署。

## Direction contract

- THESIS: 把「尚未开市」做成诚实的开市预告橱窗——淘宝式市集语法（搜索胶囊、金刚区、订单 icon 行、暖橙强调、圆角白卡）承预告与真实会员会话；拒绝假商品流与照抄淘宝签名资产。
- OWN-WORLD: 暖橙市集：ground #F4F5F6 + 白卡 24rpx 圆角；主操作/选中态深朱橙 #D4380D（白字过 4.5），图形/图标亮橙 #FA541C，tint #FFF1E8；我的头部深橙渐变带；搜索胶囊与主按钮 pill；金刚区圆 tint 底 icon；系统中文 sans 单家族固定 rpx 尺度；语义色只承状态。
- STORY: 顾客进入看到搜索胶囊与金刚区即懂「这是市集」；首页/购物车中央预告牌告知暂未开放；我的头部带与订单行承会员身份；点微信一键登录看到 loading→会员头真实回显；能退出回登录卡。
- FIRST VIEWPORT: 首页首屏 = 品牌行 + 禁用搜索胶囊 + 中央预告牌（几何店招 emblem + 「首页暂未开放，敬请期待」+ 去我的主按钮）+ 金刚区四格（会员会话可用，其余开发中）；购物车同构预告牌；我的首屏 = 深橙头部带（guest 登录卡 / logged 会员头）+ 订单 icon 行 + 服务列表。
- FORM: redesign pin，用户原话：「我需要你仿照 淘宝 的样式去设计UI，不要直接照抄」「首页 应展示 首页暂未开放，敬请期待 ，购物车同理，只有 我的 根据后端接口正常渲染内容」；seed: none (pinned)。
- FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
