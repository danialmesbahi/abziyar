import { defineConfig } from 'tsdown';

// One file for the server: workspace packages (TypeScript source) are bundled
// in, npm dependencies stay external and come from node_modules.
export default defineConfig({
  entry: ['src/main.ts'],
  format: 'esm',
  platform: 'node',
  target: 'node22',
  sourcemap: true,
  noExternal: [/^@abziyar\//],
});
