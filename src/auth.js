import { attachSync, hydrate } from './store.js';

export async function api(path, { method = 'GET', body } = {}) {
  const r = await fetch('/api' + path, { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || 'Something went wrong'), { status: r.status });
  return j;
}

let timer = null, latest = null;
export async function flush() {
  clearTimeout(timer); timer = null;
  if (latest) { const s = latest; latest = null; try { await api('/state', { method: 'PUT', body: s }); } catch { /* retried on the next change */ } }
}
// Students: progress is saved to the server shortly after every change.
export function startSync(state) {
  hydrate(state);
  attachSync((s) => { latest = s; clearTimeout(timer); timer = setTimeout(flush, 700); });
}
export function stopSync() { attachSync(null); hydrate(null); latest = null; clearTimeout(timer); }
window.addEventListener('pagehide', () => { if (latest) fetch('/api/state', { method: 'PUT', credentials: 'same-origin', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(latest) }); });
