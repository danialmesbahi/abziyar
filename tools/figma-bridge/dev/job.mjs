// usage: node job.mjs run '<code>' | runf <file> | shot <nodeId> <scale> <name>
import fs from 'node:fs'; import crypto from 'node:crypto';
const T = fs.readFileSync(new URL('../.bridge-token', import.meta.url), 'utf8').trim();
let [kind, a, b, c] = process.argv.slice(2); if (kind === 'runf') { kind = 'run'; a = fs.readFileSync(a, 'utf8'); }
const job = kind === 'shot' ? { id: crypto.randomUUID(), type: 'screenshot', nodeId: a, scale: Number(b) || 1, name: c || a.replace(':', '-') } : { id: crypto.randomUUID(), type: 'run', code: a };
const r = await fetch('http://127.0.0.1:3055/job', { method: 'POST', headers: { 'x-bridge-token': T, 'Content-Type': 'application/json' }, body: JSON.stringify({ job, timeoutMs: Number(process.env.JOB_TIMEOUT || 290000) }) });
const j = await r.json();
console.log(j.ok ? JSON.stringify(j.value, null, 1) : 'ERROR: ' + j.error);
