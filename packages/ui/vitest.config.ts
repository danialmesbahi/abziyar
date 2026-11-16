import { defineConfig } from 'vitest/config';

// Pure logic only (digits, shadows); components are checked visually in the gallery (pnpm gallery / shots).
export default defineConfig({ test: { include: ['test/**/*.test.ts'] } });
