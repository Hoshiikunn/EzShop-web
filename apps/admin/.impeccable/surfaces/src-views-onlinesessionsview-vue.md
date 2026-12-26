---
version: 1
slug: 'src-views-onlinesessionsview-vue'
primary_target: 'src/views/OnlineSessionsView.vue'
related_targets: []
---

# Surface: OnlineSessions (apps/admin/src/views/OnlineSessionsView.vue)

Scope: 新增在线会话页（#195）：在线列表 + 强制下线；继承应用既有列表语法，不新增视觉世界。
Mode: Operate（扫描名册 + 单一切断动作）。
Audience: 拥有 sys:online:list / sys:online:kick 的管理员。
Job: 扫描在线会话 → 识别异常 → 二次确认强制下线 → 刷新确认切断。
Proof: 列表即后端白名单真相（全量数组、无分页/过滤契约）；kick 立即失效 jti 白名单键；守卫 101003 禁踢自己 / 101004 禁踢超管由后端裁决、msg 直显。
Constraints: 不造后端没有的分页/过滤/详情抽屉；自己行禁用下线；危险操作二次确认且文案说明真实语义；--ez-* 令牌；不 commit。
Open decisions: 列取舍与文案措辞预览后用户裁决。

## Direction contract

THESIS: 在线会话页是白名单令牌的「实时名册 + 单一切断」：列表即全部真相，kick 是唯一破坏性动作；拒绝堆砌后端没有的过滤/分页/详情抽屉。
OWN-WORLD: 继承应用 --ez-* 双主题与列表语法（居中表格、弹性 min-width、danger 按钮 + 二次确认、EP 控件词汇）；无新视觉语言。
STORY: 管理员扫名册 → 识别异常会话 → 二次确认强制下线 → 列表刷新确认切断；自己行禁用防误操；无权限时按钮隐藏/不请求。
FIRST VIEWPORT: 面板 head（标题 + 在线计数 + 刷新按钮）+ 全量表格（用户名/姓名/最后登录IP/最后登录时间/操作）；空态「暂无在线会话」；无分页。
FORM: seed: none (pinned) — issue #195「在线用户列表 + 强制下线操作（危险操作二次确认、按钮按权限显隐）」+ 项目列表页语法；后端 list 无分页/过滤契约，不造假。
FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
