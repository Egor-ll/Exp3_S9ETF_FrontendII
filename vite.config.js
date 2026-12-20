import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import istanbul from 'vite-plugin-istanbul';
import process from 'node:process';
const [owner, repository] = (process.env.GITHUB_REPOSITORY || '').split('/');
const inferredBase = process.env.GITHUB_ACTIONS && repository
  ? (repository === `${owner}.github.io` ? '/' : `/${repository}/`)
  : '/';

export default defineConfig({
  base: process.env.VITE_BASE_PATH || inferredBase,
  plugins: [
    react(),
    istanbul({ include: ['src/**/*'], exclude: ['node_modules', 'src/test/**'], extension: ['.js', '.jsx'], requireEnv: true }),
  ],
  server: { port: 5173 },
});

