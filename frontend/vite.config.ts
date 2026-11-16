
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import basicSsl from '@vitejs/plugin-basic-ssl';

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
        target: 'https://localhost:7157',
        changeOrigin: true,
        secure: false,
      },

      '/hubs': {
        target: 'https://localhost:7157',
        changeOrigin: true,
        secure: false,
        ws: true,
      },

      '/health': {
        target: 'https://localhost:7157',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
