// Abziyar Bridge, main thread. Receives jobs from ui.html (which polls the local
// bridge server), runs them against the Figma Plugin API and sends results back.

figma.showUI(__html__, { width: 240, height: 90 });
figma.ui.postMessage({ type: 'init', file: figma.root.name });

const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

function isNode(v) {
  return v && typeof v === 'object' && typeof v.id === 'string' && typeof v.type === 'string' && 'removed' in v;
}

// JSON-safe copy: nodes become {id, name, type}; cycles, functions and deep trees are cut.
function serialize(value, depth = 0, seen = new Set()) {
  if (value === undefined) return null;
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? value : String(value);
  if (typeof value === 'bigint') return value.toString();
  if (typeof value === 'function') return '[function]';
  if (typeof value === 'symbol') return value.toString();
  if (value === figma.mixed) return '[mixed]';
  if (isNode(value)) return { id: value.id, name: value.name, type: value.type };
  if (value instanceof Uint8Array) return `[Uint8Array ${value.length} bytes]`;
  if (depth > 8) return '[depth limit]';
  if (seen.has(value)) return '[circular]';
  seen.add(value);
  let out;
  if (Array.isArray(value)) {
    out = value.map((v) => serialize(v, depth + 1, seen));
  } else {
    out = {};
    for (const k of Object.keys(value)) out[k] = serialize(value[k], depth + 1, seen);
  }
  seen.delete(value);
  return out;
}

async function runJob(job) {
  if (job.type === 'screenshot') {
    const node = await figma.getNodeByIdAsync(job.nodeId);
    if (!node) throw new Error(`Node ${job.nodeId} not found`);
    if (!('exportAsync' in node)) throw new Error(`Node ${job.nodeId} (${node.type}) cannot be exported`);
    const bytes = await node.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: job.scale || 1 } });
    figma.ui.postMessage({ type: 'image', id: job.id, name: job.name, base64: figma.base64Encode(bytes) });
    return;
  }
  const value = await new AsyncFunction('figma', job.code)(figma);
  figma.ui.postMessage({ type: 'result', id: job.id, ok: true, value: serialize(value) });
}

// Jobs run one at a time, in arrival order.
let chain = Promise.resolve();
figma.ui.onmessage = (msg) => {
  if (!msg || msg.type !== 'job') return;
  const job = msg.job;
  chain = chain.then(async () => {
    try {
      await runJob(job);
    } catch (e) {
      const error = (e && e.message ? e.message : String(e)) + (e && e.stack ? '\n' + e.stack : '');
      figma.ui.postMessage({ type: 'result', id: job.id, ok: false, error });
    }
  });
};
