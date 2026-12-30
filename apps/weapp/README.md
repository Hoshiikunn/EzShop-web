# apps/weapp

EzShop 顾客端：uni-app（Vue3 + Vite + TS），编译微信小程序与 H5 双端。会员登录对接后端 EzShop-app（`/app/**`，默认 13831）。

## 常用命令

```bash
npm run dev:weapp     # 编译微信小程序到 dist/dev/mp-weixin，开发者工具导入该目录
npm run build:weapp   # 生产构建微信小程序
npm run test --workspace @ezshop/weapp
npm run lint:weapp
```

H5 调试：`npm run dev --workspace @ezshop/weapp`（5174 端口，`/app` 同域代理到 13831）。

## 调试路径

前置（账号侧）：后端 EzShop-app 已在 13831 运行，且 `wechat.appid/secret` 已填真实值并重启；开发者工具已扫码登录，你的微信是该小程序项目成员。

1. 微信小程序模拟器：根目录 `npm run dev:weapp` 保持运行，开发者工具导入 `apps/weapp/dist/dev/mp-weixin`（不是源码目录）。`project.config.json` 已带 AppID 与 `urlCheck: false`，可直连本地 13831；改源码自动重编译热重载。
   若模拟器白屏且报渲染层错误、构建面板大量报错：检查 dev 产物是否缺 `static/`（dev watch 启动早于图标资产生成时，static copy 只在启动跑一次）。重启一次 `dev:weapp` 即自愈。
2. 真机预览：工具栏「预览」扫码，手机与电脑同局域网；预览者需项目成员或体验成员身份。真机同样依赖「不校验合法域名」开关（开发版默认随工具设置）。
3. 体验版：工具栏「上传」→ mp 后台「版本管理」设为体验版 → 体验成员扫码。个人主体体验版不审核、不需要类目与支付资质。
4. H5：`npm run dev --workspace @ezshop/weapp` 后开 http://localhost:5174 ，`/app` 同域代理到 13831，无跨域。
5. H5 登录态预览：`http://localhost:5174/#/pages/profile/profile?demo=1`（仅 DEV + H5 生效的假会话，昵称「演示会员」自带标注，不请求后端；小程序端不含此入口）。H5 点真实登录会报凭证失败——`wx.login` 只在小程序环境可用，属预期。
6. 登录失败排查：201001 多为后端 appid/secret 未配置或 code 过期；201002 会员被禁用；网络类中文文案见 `utils/request.ts`。

## 约定

- 契约镜像 admin：`Result{code,msg,data}` 解包、业务 msg 直显、雪花 ID 走 json-bigint 保字符串、时间串 GMT+8 显式换算。
- 会话存 `ezshop.weapp.session`（token/expiresAt/memberId/nickname），storage 为唯一事实源；401 与启动过期走静默重登（并发只登一次、原请求重试一次），重登失败才清会话回 guest。
- 会员资料 `/app/profile`（后端 #248 自 /app/member/profile 迁移）：GET 资料（头像现签 URL、null 回退占位）、PUT /nickname（#251 宽松口径：仅拒控制字符/零宽空格/BOM，trim 后码点≤30）、POST /avatar（multipart `file`、2MB jpg/jpeg/png）；上传走 `uploadFileJson`（401 静默重登重试一次）。
- 头像上传前处理（#217）：mp 走 wx.cropImage 原生 1:1 交互裁剪（用户取消即中止），H5/不支持时 canvas 中心方裁兜底；边长超 1024 或体积超 2MB 经 canvas 缩放 + jpg 0.85 压缩；入口为头像框点按 + 相机徽标。
- 小程序 AppID 见 `src/manifest.json`；`urlCheck: false` 仅开发期直连本地后端。
