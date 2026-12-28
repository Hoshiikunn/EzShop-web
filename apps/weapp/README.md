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

## 约定

- 契约镜像 admin：`Result{code,msg,data}` 解包、业务 msg 直显、雪花 ID 走 json-bigint 保字符串、时间串 GMT+8 显式换算。
- 会话存 `ezshop.weapp.session`（token/expiresAt/memberId/nickname），401 清会话。
- 小程序 AppID 见 `src/manifest.json`；`urlCheck: false` 仅开发期直连本地后端。
