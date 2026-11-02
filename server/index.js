import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { db, createUser, setPassword, verifyPassword, USERNAME_RE } from './lib.js';

const PORT = Number(process.env.PORT || 5181);
const HOST = process.env.HOST || '127.0.0.1'; // set HOST=0.0.0.0 to reach it from other devices on your network
const SESSION_DAYS = 14;
const app = express();
app.disable('x-powered-by');
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY)); // behind Caddy: use the real visitor address for the login limit
app.use(express.json({ limit: '200kb' }));
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin' });
  // Any change must be sent as JSON (a plain cross-site form cannot do that), in addition to SameSite cookies.
  if (req.method !== 'GET' && req.path.startsWith('/api/') && !req.is('application/json')) return res.status(415).json({ error: 'JSON only' });
  next();
});

// ---------- sessions ----------
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
function cookie(req, name) {
  const m = (req.headers.cookie || '').split(';').map((c) => c.trim()).find((c) => c.startsWith(name + '='));
  return m ? decodeURIComponent(m.slice(name.length + 1)) : null;
}
function startSession(req, res, userId) {
  const raw = crypto.randomBytes(32).toString('hex');
  db.prepare('INSERT INTO sessions (token, user_id, expires) VALUES (?,?,?)').run(sha(raw), userId, Date.now() + SESSION_DAYS * 864e5);
  const secure = req.secure || req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
  res.set('Set-Cookie', `sid=${raw}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_DAYS * 86400}${secure}`);
}
function auth(req, res, next) {
  const raw = cookie(req, 'sid');
  if (raw) {
    const row = db.prepare('SELECT u.id, u.username, u.display, u.role, u.disabled, s.expires FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?').get(sha(raw));
    if (row && row.expires > Date.now() && !row.disabled) { req.user = row; return next(); }
  }
  res.status(401).json({ error: 'Not signed in' });
}
const teacherOnly = (req, res, next) => (req.user.role === 'teacher' ? next() : res.status(403).json({ error: 'Teacher only' }));

// ---------- progress shape ----------
// Current shape: { xp, support, lessons: { [lessonId]: { xp, words, badges, kbd } } }.
// Older saves were one flat record that belonged to the first lesson; convert it when read.
const LEGACY_LESSON = 'g6-s1-islamic-u2l6';
function normalizeState(raw) {
  const s = typeof raw === 'string' ? JSON.parse(raw || '{}') : raw || {};
  if (s.lessons) return { xp: s.xp || 0, support: s.support || 'hover', lessons: s.lessons };
  if (!s.words && !s.xp) return { xp: 0, support: s.support || 'hover', lessons: {} };
  return { xp: s.xp || 0, support: s.support || 'hover', lessons: { [LEGACY_LESSON]: { xp: s.xp || 0, words: s.words || {}, badges: s.badges || [], kbd: s.kbd || 0 } } };
}
const LESSON_ID_RE = /^[a-z0-9-]{3,60}$/;
function cleanLesson(l) {
  if (!l || typeof l !== 'object' || !Number.isFinite(l.xp) || l.xp < 0 || l.xp >= 1e7 || typeof l.words !== 'object' || !Array.isArray(l.badges)) return null;
  return { xp: Math.floor(l.xp), words: l.words, badges: l.badges.filter((b) => typeof b === 'string').slice(0, 50), kbd: Number(l.kbd) || 0 };
}

// ---------- login (with a simple brute-force limit) ----------
const fails = new Map();
const LIMIT = 5, WINDOW = 10 * 60e3;
function throttled(key) { const f = fails.get(key); return f && f.count >= LIMIT && Date.now() - f.first < WINDOW; }
function noteFail(key) { const f = fails.get(key); if (!f || Date.now() - f.first > WINDOW) fails.set(key, { count: 1, first: Date.now() }); else f.count += 1; }

app.post('/api/login', (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');
  const key = `${req.ip}|${username.toLowerCase()}`;
  if (throttled(key)) return res.status(429).json({ error: 'Too many tries. Please wait 10 minutes.' });
  const u = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  // Same work and same message whether or not the user exists.
  const ok = u ? verifyPassword(password, u.salt, u.hash) : (verifyPassword(password, 'x'.repeat(32), '00'.repeat(64)), false);
  if (!u || !ok || u.disabled) { noteFail(key); return res.status(401).json({ error: 'Wrong username or password' }); }
  fails.delete(key);
  db.prepare('UPDATE users SET last_login = ? WHERE id = ?').run(Date.now(), u.id);
  startSession(req, res, u.id);
  res.json({ user: { id: u.id, username: u.username, display: u.display, role: u.role }, state: normalizeState(u.state) });
});
app.post('/api/logout', (req, res) => {
  const raw = cookie(req, 'sid');
  if (raw) db.prepare('DELETE FROM sessions WHERE token = ?').run(sha(raw));
  res.set('Set-Cookie', 'sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0').json({ ok: true });
});
app.get('/api/me', auth, (req, res) => {
  const u = db.prepare('SELECT state FROM users WHERE id = ?').get(req.user.id);
  res.json({ user: { id: req.user.id, username: req.user.username, display: req.user.display, role: req.user.role }, state: normalizeState(u.state) });
});

// ---------- student progress ----------
app.put('/api/state', auth, (req, res) => {
  const s = req.body;
  const ok = s && typeof s === 'object' && Number.isFinite(s.xp) && s.xp >= 0 && s.xp < 1e7 && ['open', 'hover', 'off'].includes(s.support) && s.lessons && typeof s.lessons === 'object' && !Array.isArray(s.lessons);
  if (!ok) return res.status(400).json({ error: 'Bad progress data' });
  const lessons = {};
  for (const [id, l] of Object.entries(s.lessons)) {
    const c = LESSON_ID_RE.test(id) && cleanLesson(l);
    if (!c) return res.status(400).json({ error: 'Bad progress data' });
    lessons[id] = c;
  }
  if (Object.keys(lessons).length > 500) return res.status(400).json({ error: 'Too many lessons' });
  db.prepare('UPDATE users SET state = ? WHERE id = ?').run(JSON.stringify({ xp: Math.floor(s.xp), support: s.support, lessons }), req.user.id);
  res.json({ ok: true });
});
app.post('/api/password', auth, (req, res) => {
  const u = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  const { current, next } = req.body || {};
  if (!verifyPassword(String(current || ''), u.salt, u.hash)) return res.status(401).json({ error: 'Current password is wrong' });
  const min = u.role === 'teacher' ? 8 : 4;
  if (String(next || '').length < min) return res.status(400).json({ error: `New password needs at least ${min} characters` });
  setPassword(u.id, String(next));
  startSession(req, res, u.id);
  res.json({ ok: true });
});

// ---------- teacher ----------
const summary = (u) => {
  const st = normalizeState(u.state);
  const lessons = {};
  let known = 0, seen = 0, badges = 0;
  for (const [id, l] of Object.entries(st.lessons)) {
    const words = Object.values(l.words || {});
    const k = words.filter((w) => w.box >= 3).length;
    lessons[id] = { xp: l.xp || 0, known: k, seen: words.length, badges: l.badges || [], words: l.words || {} };
    known += k; seen += words.length; badges += (l.badges || []).length;
  }
  return { id: u.id, username: u.username, display: u.display, disabled: !!u.disabled, lastLogin: u.last_login, xp: st.xp || 0, known, seen, badges, lessons };
};
app.get('/api/students', auth, teacherOnly, (req, res) => {
  res.json({ students: db.prepare("SELECT * FROM users WHERE role = 'student' ORDER BY username").all().map(summary) });
});
app.post('/api/students', auth, teacherOnly, (req, res) => {
  const username = String(req.body.username || '').trim(), password = String(req.body.password || ''), display = String(req.body.display || '').trim().slice(0, 40);
  if (!USERNAME_RE.test(username)) return res.status(400).json({ error: 'Username: 3-24 letters, numbers, dot, dash or underscore' });
  if (password.length < 4) return res.status(400).json({ error: 'Password needs at least 4 characters' });
  if (db.prepare('SELECT 1 FROM users WHERE username = ?').get(username)) return res.status(409).json({ error: 'That username is taken' });
  createUser({ username, display: display || username, role: 'student', password });
  res.json({ ok: true });
});
app.post('/api/students/:id/password', auth, teacherOnly, (req, res) => {
  const u = db.prepare("SELECT id FROM users WHERE id = ? AND role = 'student'").get(Number(req.params.id));
  if (!u) return res.status(404).json({ error: 'No such student' });
  if (String(req.body.password || '').length < 4) return res.status(400).json({ error: 'Password needs at least 4 characters' });
  setPassword(u.id, String(req.body.password));
  res.json({ ok: true });
});
app.post('/api/students/:id/disabled', auth, teacherOnly, (req, res) => {
  const r = db.prepare("UPDATE users SET disabled = ? WHERE id = ? AND role = 'student'").run(req.body.disabled ? 1 : 0, Number(req.params.id));
  if (req.body.disabled) db.prepare('DELETE FROM sessions WHERE user_id = ?').run(Number(req.params.id));
  res.json({ ok: r.changes > 0 });
});

// ---------- serve the built app ----------
const dist = path.resolve('dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}
setInterval(() => db.prepare('DELETE FROM sessions WHERE expires < ?').run(Date.now()), 3600e3).unref();
app.listen(PORT, HOST, () => console.log(`Hijra server on http://${HOST}:${PORT}`));
