import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@whatsapp-wrapped/shared': resolve(__dirname, '../shared/src/index.ts'),
      '@whatsapp-wrapped/parser/parse': resolve(__dirname, '../parser/src/parse.ts'),
      '@whatsapp-wrapped/parser/analyze': resolve(__dirname, '../parser/src/analyze.ts'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          icons: ['lucide-react'],
          parser: ['date-fns', 'franc', 'emoji-regex'],
        },
      },
    },
  },
  server: {
    port: 5173,
    open: false,
  },
});
