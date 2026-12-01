import { defineConfig } from 'vite';
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/Macdo/' : '/',
  build: { target: 'safari15' },
});
