import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const adminApiTarget = env.VITE_ADMIN_API_PROXY_TARGET || 'http://localhost:13830';
  const packageJson = JSON.parse(
    readFileSync(fileURLToPath(new URL('./package.json', import.meta.url)), 'utf8'),
  ) as { version: string };

  return {
    plugins: [vue()],
    define: {
      __APP_VERSION__: JSON.stringify(packageJson.version),
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      proxy: {
        // 后台管理系统后端接口（EzShop-admin），路径本身以 /admin 开头，无需重写
        '/admin': {
          target: adminApiTarget,
          changeOrigin: true,
        },
        // /api 前缀预留给前台系统后端接口（小程序 / H5 商城），接入时再配置代理
      },
    },
  };
});
