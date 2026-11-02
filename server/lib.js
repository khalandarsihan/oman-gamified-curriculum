// Shared by the server and the create-teacher script: database + password hashing.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DATA = path.resolve(process.env.DATA_DIR || 'data');
fs.mkdirSync(DATA, { recursive: true });
export const db = new DatabaseSync(path.join(DATA, 'app.db'));
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  display TEXT,
  role TEXT NOT NULL CHECK (role IN ('student','teacher')),
  salt TEXT NOT NULL,
  hash TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT '{}',
  created INTEGER NOT NULL,
  last_login INTEGER,
  disabled INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,   -- sha256 of the cookie value
  user_id INTEGER NOT NULL,
  expires INTEGER NOT NULL
);`);

export const USERNAME_RE = /^[A-Za-z0-9_.-]{3,24}$/;

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}
export function verifyPassword(password, salt, hash) {
  const a = Buffer.from(crypto.scryptSync(password, salt, 64).toString('hex'), 'hex');
  const b = Buffer.from(hash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
export function createUser({ username, display, role, password }) {
  const { salt, hash } = hashPassword(password);
  db.prepare('INSERT INTO users (username, display, role, salt, hash, created) VALUES (?,?,?,?,?,?)')
    .run(username, display || username, role, salt, hash, Date.now());
}
export function setPassword(id, password) {
  const { salt, hash } = hashPassword(password);
  db.prepare('UPDATE users SET salt=?, hash=? WHERE id=?').run(salt, hash, id);
  db.prepare('DELETE FROM sessions WHERE user_id=?').run(id); // log the user out everywhere
}
