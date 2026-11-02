// Run with: npm test   (starts the server on a spare port with a throwaway database; random test passwords)
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ogc-test-'));
process.env.DATA_DIR = dir;
const { createUser, db } = await import('../server/lib.js');
const rnd = () => crypto.randomBytes(9).toString('base64url');
const TP = rnd(), SP = rnd(), SP2 = rnd();
createUser({ username: 'teach', role: 'teacher', password: TP });

const PORT = 5300 + Math.floor(Math.random() * 500);
const server = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', 'server/index.js'], { env: { ...process.env, PORT: String(PORT), DATA_DIR: dir }, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1500));
const base = `http://127.0.0.1:${PORT}`;
const call = async (method, p, body, cookie, raw) => {
  const r = await fetch(base + p, { method, headers: { 'Content-Type': raw ? 'text/plain' : 'application/json', ...(cookie ? { cookie } : {}) }, body: body === undefined ? undefined : raw ? body : JSON.stringify(body) });
  return { s: r.status, j: await r.json().catch(() => ({})), c: (r.headers.get('set-cookie') || '').split(';')[0], h: r.headers.get('set-cookie') || '' };
};
let failed = 0;
const t = (name, ok) => { console.log((ok ? 'PASS ' : 'FAIL ') + name); if (!ok) failed++; };
const L1 = 'g6-s1-islamic-u2l6', L2 = 'g6-s1-maths-m1l1';
const prog = (xp, lessons) => ({ xp, support: 'hover', lessons });
try {
  let r = await call('GET', '/api/me'); t('me without login = 401', r.s === 401);
  r = await call('POST', '/api/login', { username: 'teach', password: 'wrong-' + rnd() }); t('wrong password = 401', r.s === 401);
  r = await call('POST', '/api/login', { username: 'nobody', password: 'x' }); t('unknown user = same 401 message', r.s === 401 && r.j.error === 'Wrong username or password');
  r = await call('POST', '/api/login', { username: 'teach', password: TP }); t('teacher login ok', r.s === 200 && r.j.user.role === 'teacher');
  t('cookie is HttpOnly + SameSite', /HttpOnly/.test(r.h) && /SameSite=Lax/.test(r.h));
  const tc = r.c;
  r = await call('POST', '/api/students', { username: 'anna', password: SP, display: 'Anna' }, tc); t('teacher creates student', r.s === 200);
  r = await call('POST', '/api/students', { username: 'anna', password: SP }, tc); t('duplicate username = 409', r.s === 409);
  r = await call('POST', '/api/students', { username: 'a b', password: SP }, tc); t('bad username = 400', r.s === 400);
  r = await call('POST', '/api/login', { username: 'anna', password: SP }); t('student login ok', r.s === 200 && r.j.user.role === 'student');
  const sc = r.c;
  t('new student starts with empty per-lesson progress', JSON.stringify(r.j.state.lessons) === '{}');
  r = await call('GET', '/api/students', undefined, sc); t('student cannot list students = 403', r.s === 403);
  r = await call('POST', '/api/students', { username: 'bob', password: SP }, sc); t('student cannot create students = 403', r.s === 403);

  // per-lesson progress
  const good = prog(150, { [L1]: { xp: 120, words: { ghar: { box: 3, seen: 4, right: 3, wrong: 1 } }, badges: ['firstRound'], kbd: 2 }, [L2]: { xp: 30, words: {}, badges: [], kbd: 0 } });
  r = await call('PUT', '/api/state', good, sc); t('saves progress for two lessons', r.s === 200);
  r = await call('PUT', '/api/state', prog(5, { 'BAD ID!': { xp: 1, words: {}, badges: [], kbd: 0 } }), sc); t('bad lesson id rejected', r.s === 400);
  r = await call('PUT', '/api/state', prog(5, { [L1]: { xp: -4, words: {}, badges: [], kbd: 0 } }), sc); t('negative lesson xp rejected', r.s === 400);
  r = await call('PUT', '/api/state', { xp: 5, words: {}, badges: [], support: 'hover' }, sc); t('old flat shape no longer accepted for writing', r.s === 400);
  r = await call('GET', '/api/me', undefined, sc); t('progress comes back per lesson', r.j.state.xp === 150 && r.j.state.lessons[L1].words.ghar.box === 3 && r.j.state.lessons[L2].xp === 30);
  r = await call('GET', '/api/students', undefined, tc);
  const row = r.j.students[0];
  t('teacher sees totals and per-lesson detail', row.xp === 150 && row.known === 1 && Object.keys(row.lessons).length === 2 && row.lessons[L1].known === 1 && row.badges === 1);
  r = await call('PUT', '/api/state', 'xp=1', sc, true); t('non-JSON write refused = 415', r.s === 415);

  // old saves (before lessons existed) are converted automatically
  db.prepare('UPDATE users SET state = ? WHERE username = ?').run(JSON.stringify({ xp: 85, words: { ghar: { box: 2, seen: 2, right: 2, wrong: 0 } }, badges: ['firstRound'], support: 'open', kbd: 1 }), 'anna');
  r = await call('GET', '/api/me', undefined, sc);
  t('old flat save is converted to the first lesson', r.j.state.lessons[L1].xp === 85 && r.j.state.lessons[L1].words.ghar.box === 2 && r.j.state.support === 'open');
  r = await call('GET', '/api/students', undefined, tc); t('teacher view also reads old saves', r.j.students[0].lessons[L1].known === 0 && r.j.students[0].xp === 85);

  // passwords and accounts
  r = await call('POST', '/api/password', { current: SP, next: SP2 }, sc); t('student changes own password', r.s === 200);
  r = await call('POST', '/api/login', { username: 'anna', password: SP }); t('old password no longer works', r.s === 401);
  const id = (await call('GET', '/api/students', undefined, tc)).j.students[0].id;
  r = await call('POST', `/api/students/${id}/password`, { password: SP }, tc); t('teacher resets password', r.s === 200);
  r = await call('GET', '/api/me', undefined, sc); t('reset logs the student out everywhere', r.s === 401);
  r = await call('POST', '/api/login', { username: 'anna', password: SP }); const sc2 = r.c; t('login with the reset password', r.s === 200);
  r = await call('POST', `/api/students/${id}/disabled`, { disabled: true }, tc); t('teacher disables student', r.s === 200);
  r = await call('GET', '/api/me', undefined, sc2); t('disabled student loses the session', r.s === 401);
  r = await call('POST', '/api/login', { username: 'anna', password: SP }); t('disabled student cannot log in', r.s === 401);
  await call('POST', '/api/logout', {}, tc); r = await call('GET', '/api/me', undefined, tc); t('logout ends the session', r.s === 401);
  for (let i = 0; i < 5; i++) await call('POST', '/api/login', { username: 'teach', password: 'bad' + i });
  r = await call('POST', '/api/login', { username: 'teach', password: TP }); t('brute force limited = 429 (even with the right password)', r.s === 429);
} finally {
  server.kill(); fs.rmSync(dir, { recursive: true, force: true });
}
console.log(failed ? `\n${failed} FAILED` : '\nall passed');
process.exit(failed ? 1 : 0);
