import { defineConfig } from 'vite';

export default defineConfig(({command}) => ({
  base: command === 'build' ? '/Macdo/' : '/',
  build: { target: 'safari15' },
}));
