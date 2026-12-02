import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@zentro/schemas': path.resolve(__dirname, '../../packages/schemas/src/index.ts'),
      '@zentro/utilities': path.resolve(__dirname, '../../packages/utilities/src/index.ts'),
      '@zentro/ui': path.resolve(__dirname, '../../packages/ui/src/index.ts'),
      '@zentro/templates': path.resolve(__dirname, '../../packages/templates/src/index.ts'),
      '@zentro/renderer': path.resolve(__dirname, '../../packages/renderer/src/index.tsx'),
      '@zentro/three-d': path.resolve(__dirname, '../../packages/three-d/src/index.tsx'),
    },
  },
  server: {
    port: 5174,
    proxy: {
      '/api': 'http://localhost:4000',
      '/uploads': 'http://localhost:4000',
    },
  },
});
