// Copies a new design-system tokens.json into src/tokens.json unchanged, then regenerates src/typed.generated.ts.
// Usage: pnpm --filter @abziyar/tokens sync /path/to/abziyar-design-system/project/tokens.json
// Never rename or remove a token name without telling the app side: apps read tokens by name.
import { copyFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
if (!process.argv[2]) {
  console.error('usage: sync <path to the design system tokens.json>');
  process.exit(1);
}
const from = resolve(process.argv[2]);
if (!existsSync(from)) {
  console.error(`design system tokens.json not found at ${from}`);
  process.exit(1);
}
copyFileSync(from, resolve(here, '..', 'src', 'tokens.json'));
execFileSync(process.execPath, [resolve(here, 'generate.mjs')], { stdio: 'inherit' });
