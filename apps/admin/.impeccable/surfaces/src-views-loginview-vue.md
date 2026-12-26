---
version: 1
slug: 'src-views-loginview-vue'
primary_target: 'src/views/LoginView.vue'
related_targets: ['src/components/LoginShowcase.vue']
---

# Surface: Login (apps/admin/src/views/LoginView.vue)

Scope: 登录页整表面重设计 v2（替换 v1 深色玻璃世界），保留登录功能/校验/错误直显/表单语义；新增密码可见切换与轮播（真实功能）。
Mode: Operate 产品内的品牌门表面；参照站设定 craft bar 与视觉语法。
Audience: 内部员工/管理员，桌面为主、移动偶尔；室内光下进入后台。
Job: 认品牌 → 读能力轮播 → 输入凭据 → 提交。
Proof: 轮播三 slide 均为已落地真实能力（动态菜单/权限、OSS 治理、深色模式）；trust 行只陈述真实能力（JWT 会话/按钮级权限/操作日志），不编造租户隔离等。
Constraints: #89 性能（无 ambient 循环动效；轮播 transform/opacity、hover/focus 暂停、reduced-motion 静默）；中文文案；label/autocomplete/role=alert；不 commit。
Open decisions: 插画细节、轮播文案措辞——预览后用户裁决。

## Direction contract

THESIS: 登录门是产品能力橱窗——蓝场轮播先展示系统真实能力，浅色面板随后收凭据；拒绝 ambient 粒子/浮动柱的 AI 套路动效。
OWN-WORLD: 左 saturated Arco 蓝 #165dff 全field（Drenched），白字 + 白色/浅蓝 isometric 插画 + 描边 feature pills + 方形轮播控件与 dash 指示器；右 #f7f8fa 浅面板、#1d2129 标题、白底 #e5e6eb 边输入、#165dff 实心 submit 带箭头；lucide 前缀图标与 trust 行。
STORY: 访客见品牌与能力轮播（左），信任后在浅面板（右）输入凭据；眼睛切换密码可见；错误 inline 直显；提交进 dashboard。
FIRST VIEWPORT: 1440×900 左 55% 蓝场：左上 brand+tagline，中 isometric 插画+白色 headline+sub+三 pills，下轮播控件，底角小 tagline；右 45% 浅面板：Welcome 登录标题+sub、图标输入×2、实心蓝 submit+箭头、trust 三图标行。390×844 蓝场压缩为顶部 brand+headline band，浅面板表单在下，轮播控件隐藏。
FORM: 用户 pin v2（替换 v1 pin）；seed: none (pinned) — 「要不干脆仿照 http://www.dlforgelab.com:8084/forge/login 的样式吧，而且目前的动态效果不是很好，有很大一股AI味」。参照分析：左纯蓝+isometric 插画+轮播；右浅灰白表单；动效=轮播切换+focus/hover，无 ambient。
FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
