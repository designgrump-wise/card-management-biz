import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@shared': fileURLToPath(new URL('./shared-resources', import.meta.url)),
    },
  },
  server: {
    port: 3002,
    proxy: {
      '/api/wise-rates': {
        target: 'https://wise.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/wise-rates/, '/rates/live'),
      },
    },
  },
});
