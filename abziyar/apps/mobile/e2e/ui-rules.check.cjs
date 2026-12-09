#!/usr/bin/env node
// UI rules that keep the app component-based (Mahdi, 2026-12-09: «وقتی میگم کامپوننت بیس باید برنامه رو بسازی…»).
// A load or action error is never hand-rolled text: it is the shared InlineWarning (with `retry` when loading failed),
// and «دوباره» lives inside that banner, not as a loose button. Run: pnpm ui:check (exits 1 on a breach).
// A line that must break a rule says why with a `ui-rules-allow:` comment on it or up to two lines above.
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', 'src');
const rules = [
  {
    name: 'error text drawn by hand (use <InlineWarning>, with retry= for a failed load)',
    re: /<AzText\b[^>]*>\s*\{[\w.!]*\b(error|Error|failure|failed)\b[^}]*\}\s*<\/AzText>/,
  },
  {
    name: 'loose «دوباره» button (use <InlineWarning retry={…}>)',
    re: /<Button\b[^>]*label=["']دوباره["']/,
  },
  {
    name: 'InlineWarning for a failed load without retry= (pass the reload)',
    re: /<InlineWarning>\{\w+\.error\}<\/InlineWarning>/,
  },
];

const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.tsx$/.test(e.name)) files.push(p);
  }
})(root);

const breaches = [];
for (const f of files) {
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  lines.forEach((line, i) => {
    if ([line, lines[i - 1] ?? '', lines[i - 2] ?? ''].some((l) => /ui-rules-allow:/.test(l))) return;
    for (const r of rules) if (r.re.test(line)) breaches.push(`${path.relative(process.cwd(), f)}:${i + 1}  ${r.name}`);
  });
}
if (breaches.length) {
  console.error(breaches.join('\n') + `\n\n${breaches.length} UI rule breach(es).`);
  process.exit(1);
}
console.log(`UI rules: ${files.length} files clean.`);
