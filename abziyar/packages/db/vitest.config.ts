import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globalSetup: ['./test/global-setup.ts'],
    // One database; files share it, so run them one at a time.
    fileParallelism: false,
  },
});
