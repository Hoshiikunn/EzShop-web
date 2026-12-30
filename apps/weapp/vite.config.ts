import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import uni from '@dcloudio/vite-plugin-uni';

const packageJson = JSON.parse(
  readFileSync(fileURLToPath(new URL('./package.json', import.meta.url)), 'utf8'),
) as { version: string };

export default defineConfig({
  plugins: [uni()],
  define: {
    __APP_VERSION__: JSON.stringify(packageJson.version),
  },
  server: {
    port: 5174,
    proxy: {
      // H5 调试走同域代理，避免跨域；小程序端直连 VITE_API_BASE_URL
      '/app': {
        target: 'http://localhost:13831',
        changeOrigin: true,
      },
    },
  },
});
