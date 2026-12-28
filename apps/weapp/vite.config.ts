import { defineConfig } from 'vite';
import uni from '@dcloudio/vite-plugin-uni';

export default defineConfig({
  plugins: [uni()],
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
