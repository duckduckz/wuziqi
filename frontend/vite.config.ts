
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import basicSsl from '@vitejs/plugin-basic-ssl';

const apiProxyTarget =
    process.env.API_PROXY_TARGET ||
    'http://127.0.0.1:8080';
    
console.info(
    `[vite] api proxy target: ${apiProxyTarget}`
);

export default defineConfig({

  plugins: [
    react(),
    tailwindcss(),
    basicSsl(),
  ],

  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },

  server: {
    host: 'localhost',
    port: 5173,
    strictPort: true,

    proxy: {
        '/api': {
            target: apiProxyTarget,
            changeOrigin: true,
            secure: false,
        },

        '/hubs': {
            target: apiProxyTarget,
            changeOrigin: true,
            secure: false,
            ws: true,
        },

        '/health': {
            target: apiProxyTarget,
            changeOrigin: true,
            secure: false,
        },
    },
  },
});
