#!/usr/bin/env node
// Abziyar Figma bridge: a stdio MCP server for Claude plus a small local HTTP
// server that the "Abziyar Bridge" development plugin polls from inside the
// Figma desktop app. Only node: built-ins; logs go to stderr (stdout is MCP).

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const PORT = 3055;
const HOSTS = ['127.0.0.1', '::1'];
const POLL_WAIT_MS = 25_000;
const CONNECTED_WINDOW_MS = 30_000;
const DEFAULT_TIMEOUT_MS = 30_000;
const MAX_TIMEOUT_MS = 300_000;
const MAX_BODY_BYTES = 64 * 1024 * 1024;

const DIR = path.dirname(fileURLToPath(import.meta.url));
const SHOTS_DIR = path.join(DIR, 'shots');
const TOKEN_FILE = path.join(DIR, '.bridge-token');

const log = (...a) => console.error('[figma-bridge]', ...a);

// ---------------------------------------------------------------- job queue
// Jobs: {id, type: 'run', code} or {id, type: 'screenshot', nodeId, scale, name}
const queue = [];        // jobs not yet handed to the plugin
const waiters = [];      // pending /poll responses
const pending = new Map(); // id -> {resolve, timer}
let lastPoll = null;     // {at, file}

function dispatch() {
  while (queue.length && waiters.length) {
    const res = waiters.shift();
    clearTimeout(res._timer);
    sendJson(res, 200, queue.shift());
  }
}

function enqueueLocal(job, timeoutMs) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      pending.delete(job.id);
      const i = queue.indexOf(job);
      if (i >= 0) queue.splice(i, 1);
      resolve({ ok: false, error: `Timed out after ${timeoutMs} ms waiting for the Figma plugin.` });
    }, timeoutMs);
    pending.set(job.id, { resolve, timer });
    queue.push(job);
    dispatch();
  });
}

function settle(id, result) {
  const p = pending.get(id);
  if (!p) return false;
  clearTimeout(p.timer);
  pending.delete(id);
  p.resolve(result);
  return true;
}

function pluginConnected() {
  return !!lastPoll && Date.now() - lastPoll.at < CONNECTED_WINDOW_MS;
}

// --------------------------------------------------------------- HTTP side
// The token guards /job and /status (used by a second bridge instance when this
// one owns the port), so a web page in a browser cannot queue code into Figma.
function loadToken() {
  try {
    const t = fs.readFileSync(TOKEN_FILE, 'utf8').trim();
    if (t) return t;
  } catch {}
  const t = crypto.randomBytes(24).toString('hex');
  fs.writeFileSync(TOKEN_FILE, t + '\n', { mode: 0o600 });
  return t;
}
const TOKEN = loadToken();

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Private-Network': 'true',
};

function sendJson(res, status, obj, extra = {}) {
  const body = obj === undefined ? '' : JSON.stringify(obj);
  res.writeHead(status, { ...CORS, 'Content-Type': 'application/json', ...extra });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY_BYTES) { reject(new Error('body too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

function safeName(name, fallback) {
  const n = String(name || '').replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^\.+/, '').slice(0, 100);
  return n || fallback;
}

// Reject DNS-rebinding style requests: only loopback host names are served.
function hostOk(req) {
  const h = String(req.headers.host || '').toLowerCase();
  return [`localhost:${PORT}`, `127.0.0.1:${PORT}`, `[::1]:${PORT}`].includes(h);
}

async function handle(req, res) {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (!hostOk(req)) return sendJson(res, 403, { error: 'bad host' });
  if (req.method === 'OPTIONS') { res.writeHead(204, CORS); return res.end(); }

  try {
    if (req.method === 'GET' && url.pathname === '/poll') {
      lastPoll = { at: Date.now(), file: url.searchParams.get('file') || null };
      if (queue.length) return sendJson(res, 200, queue.shift());
      res._timer = setTimeout(() => {
        const i = waiters.indexOf(res);
        if (i >= 0) waiters.splice(i, 1);
        res.writeHead(204, CORS); res.end();
      }, POLL_WAIT_MS);
      req.on('close', () => {
        clearTimeout(res._timer);
        const i = waiters.indexOf(res);
        if (i >= 0) waiters.splice(i, 1);
      });
      waiters.push(res);
      return;
    }

    if (req.method === 'POST' && url.pathname === '/result') {
      const b = await readBody(req);
      const ok = settle(b.id, b.ok ? { ok: true, value: b.value } : { ok: false, error: b.error });
      return sendJson(res, ok ? 200 : 404, { ok });
    }

    if (req.method === 'POST' && url.pathname === '/image') {
      const b = await readBody(req);
      fs.mkdirSync(SHOTS_DIR, { recursive: true });
      const file = path.join(SHOTS_DIR, safeName(b.name, `shot-${Date.now()}`) + '.png');
      fs.writeFileSync(file, Buffer.from(String(b.base64 || ''), 'base64'));
      settle(b.id, { ok: true, value: { path: file, bytes: fs.statSync(file).size } });
      return sendJson(res, 200, { ok: true, path: file });
    }

    // Used only by another bridge instance on this machine (token-protected, no CORS).
    if (url.pathname === '/job' || url.pathname === '/status') {
      if (req.headers['x-bridge-token'] !== TOKEN) {
        res.writeHead(403); return res.end();
      }
      if (url.pathname === '/status') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify(statusInfo()));
      }
      const b = await readBody(req);
      const result = await enqueueLocal(b.job, clampTimeout(b.timeoutMs));
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(result));
    }

    sendJson(res, 404, { error: 'not found' });
  } catch (e) {
    sendJson(res, 400, { error: String(e && e.message || e) });
  }
}

// We own the port when our listeners are up; otherwise another bridge instance
// (e.g. a second Claude session) owns it and we forward jobs to it.
let owner = false;
let servers = [];

function listenOnce(host) {
  return new Promise((resolve) => {
    const s = http.createServer(handle);
    s.requestTimeout = 0;
    s.once('error', (e) => resolve({ ok: false, code: e.code }));
    s.listen(PORT, host, () => resolve({ ok: true, server: s }));
  });
}

async function tryOwnPort() {
  if (owner) return true;
  const first = await listenOnce(HOSTS[0]);
  if (!first.ok) return false;
  servers = [first.server];
  const second = await listenOnce(HOSTS[1]); // IPv6 loopback is best effort
  if (second.ok) servers.push(second.server);
  owner = true;
  log(`HTTP listening on ${servers.length === 2 ? '127.0.0.1 and [::1]' : '127.0.0.1'}:${PORT}`);
  return true;
}

function remote(pathname, body) {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? null : JSON.stringify(body);
    const req = http.request({
      host: '127.0.0.1', port: PORT, path: pathname, method: data ? 'POST' : 'GET',
      headers: { 'x-bridge-token': TOKEN, host: `127.0.0.1:${PORT}`, ...(data ? { 'Content-Type': 'application/json' } : {}) },
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        if (res.statusCode !== 200) return reject(new Error(`bridge on port ${PORT} answered ${res.statusCode}`));
        try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch (e) { reject(e); }
      });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

function clampTimeout(t) {
  const n = Number(t);
  if (!Number.isFinite(n) || n <= 0) return DEFAULT_TIMEOUT_MS;
  return Math.min(n, MAX_TIMEOUT_MS);
}

function statusInfo() {
  return {
    connected: pluginConnected(),
    lastPollSecondsAgo: lastPoll ? Math.round((Date.now() - lastPoll.at) / 1000) : null,
    file: lastPoll ? lastPoll.file : null,
    queued: queue.length,
    running: pending.size - queue.length,
  };
}

const NOT_CONNECTED = 'The Figma plugin is not connected. In the Figma desktop app open the file, then run Plugins → Development → Abziyar Bridge and keep its small panel open.';

async function submit(job, timeoutMs) {
  if (await tryOwnPort()) {
    if (!pluginConnected()) return { ok: false, error: NOT_CONNECTED };
    return enqueueLocal(job, clampTimeout(timeoutMs));
  }
  const st = await remote('/status');
  if (!st.connected) return { ok: false, error: NOT_CONNECTED };
  return remote('/job', { job, timeoutMs });
}

async function status() {
  if (await tryOwnPort()) return { ...statusInfo(), bridge: 'this process' };
  return { ...(await remote('/status')), bridge: 'another bridge process on this machine' };
}

// ---------------------------------------------------------------- MCP side
const TOOLS = [
  {
    name: 'figma_run',
    description: 'Run JavaScript inside the Figma desktop app through the Abziyar Bridge plugin (Figma Plugin API, documentAccess dynamic-page). The code is the body of an async function with `figma` in scope; use `return` to send a value back (nodes come back as {id,name,type}). Use async APIs such as figma.getNodeByIdAsync and page.loadAsync().',
    inputSchema: {
      type: 'object',
      properties: {
        code: { type: 'string', description: 'Async function body, e.g. "return figma.root.children.map(p => p.name)"' },
        timeoutMs: { type: 'number', description: `Default ${DEFAULT_TIMEOUT_MS}, max ${MAX_TIMEOUT_MS}` },
      },
      required: ['code'],
    },
  },
  {
    name: 'figma_status',
    description: 'Whether the Abziyar Bridge plugin has polled the bridge in the last 30 s, and which Figma file it is running in.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'figma_screenshot',
    description: 'Export a Figma node as PNG via the plugin and save it to tools/figma-bridge/shots/<name>.png. Returns the file path; open it with the Read tool to see it.',
    inputSchema: {
      type: 'object',
      properties: {
        nodeId: { type: 'string', description: 'Node id, e.g. "9:806"' },
        scale: { type: 'number', description: 'Export scale, default 1' },
        name: { type: 'string', description: 'File name without extension (default: node id)' },
      },
      required: ['nodeId'],
    },
  },
];

function text(obj, isError = false) {
  return { content: [{ type: 'text', text: typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2) }], isError };
}

async function callTool(name, args = {}) {
  if (name === 'figma_status') return text(await status());
  if (name === 'figma_run') {
    if (typeof args.code !== 'string' || !args.code.trim()) return text('figma_run needs a non-empty "code" string.', true);
    const r = await submit({ id: crypto.randomUUID(), type: 'run', code: args.code }, args.timeoutMs);
    return r.ok ? text(r.value === undefined ? null : r.value) : text(r.error, true);
  }
  if (name === 'figma_screenshot') {
    if (typeof args.nodeId !== 'string' || !args.nodeId) return text('figma_screenshot needs "nodeId".', true);
    const scale = Number(args.scale) > 0 ? Math.min(Number(args.scale), 4) : 1;
    const shot = safeName(args.name, safeName(args.nodeId.replace(':', '-'), 'shot'));
    const r = await submit({ id: crypto.randomUUID(), type: 'screenshot', nodeId: args.nodeId, scale, name: shot }, 60_000);
    return r.ok ? text(r.value) : text(r.error, true);
  }
  return text(`Unknown tool: ${name}`, true);
}

function reply(id, result) { process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result }) + '\n'); }
function replyError(id, code, message) { process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } }) + '\n'); }

async function onMessage(msg) {
  const { id, method, params } = msg;
  const isRequest = id !== undefined && id !== null;
  try {
    switch (method) {
      case 'initialize':
        return reply(id, {
          protocolVersion: '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'figma-bridge', version: '1.0.0' },
        });
      case 'notifications/initialized':
      case 'notifications/cancelled':
        return;
      case 'ping':
        return reply(id, {});
      case 'tools/list':
        return reply(id, { tools: TOOLS });
      case 'tools/call':
        return reply(id, await callTool(params && params.name, params && params.arguments));
      default:
        if (isRequest) replyError(id, -32601, `Method not found: ${method}`);
    }
  } catch (e) {
    if (isRequest) reply(id, text(`Bridge error: ${e && e.message || e}`, true));
  }
}

const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (line) => {
  if (!line.trim()) return;
  let msg;
  try { msg = JSON.parse(line); } catch { return replyError(null, -32700, 'Parse error'); }
  onMessage(msg);
});
rl.on('close', () => { log('stdin closed, exiting'); process.exit(0); });

tryOwnPort().then((ok) => { if (!ok) log(`port ${PORT} is in use; forwarding jobs to the bridge that owns it`); });
