// Web gallery for visual review of @abziyar/ui next to the final UI boards (react-native-web).
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const ext = ['.web.tsx', '.web.ts', '.web.js', '.tsx', '.ts', '.mjs', '.js', '.jsx', '.json'];
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  publicDir: fileURLToPath(new URL('../../../apps/mobile/public', import.meta.url)),
  plugins: [react()],
  define: { __DEV__: 'true', 'process.env.NODE_ENV': '"development"', global: 'globalThis' },
  resolve: {
    alias: [{ find: /^react-native$/, replacement: fileURLToPath(new URL('./src/rn-web.ts', import.meta.url)) },
      { find: /^@react-native\/assets-registry\/registry$/, replacement: fileURLToPath(new URL('./src/assets-registry.ts', import.meta.url)) },
    ],
    extensions: ext,
  },
  optimizeDeps: {
    include: ['react-native-web', 'phosphor-react-native', 'react-native-svg', 'react-native-safe-area-context'],
    rolldownOptions: { resolve: { extensions: ext }, moduleTypes: { '.js': 'jsx' }, transform: { define: { __DEV__: 'true', global: 'globalThis' } } },
  },
  server: { port: 5199, strictPort: true },
  build: { outDir: 'dist', emptyOutDir: true },
});
