import { defineConfig } from 'vite';
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/shift-atelier-assemblage/' : './',
  build: { target: 'safari15' },
});
