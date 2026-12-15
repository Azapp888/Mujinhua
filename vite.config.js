import { defineConfig } from 'vite';

// base: './' 让同一份 dist 同时适用于 Cloudflare Pages 根路径、
// Vercel 以及 GitHub Pages 的项目子路径。
export default defineConfig({
  base: './',
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
  },
  build: {
    outDir: 'dist',
    assetsDir: 'static',
    target: 'es2020',
    sourcemap: false,
    cssCodeSplit: true,
    chunkSizeWarningLimit: 1200,
  },
});
