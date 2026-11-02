// Run this yourself:  npm run create-teacher
// It asks for a username and password in the terminal. Nothing is stored in a file except the hashed password.
import readline from 'node:readline';
import { db, createUser, setPassword, USERNAME_RE } from '../server/lib.js';

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
const ask = (q, hidden) => new Promise((resolve) => {
  if (!hidden) return rl.question(q, resolve);
  const out = rl.output; const write = rl._writeToOutput;
  rl._writeToOutput = (s) => { if (s.includes(q)) write.call(rl, s); }; // hide typed characters
  rl.question(q, (a) => { rl._writeToOutput = write; out.write('\n'); resolve(a); });
});
const username = (await ask('Teacher username: ')).trim();
if (!USERNAME_RE.test(username)) { console.error('Username: 3-24 letters, numbers, dot, dash or underscore'); process.exit(1); }
const p1 = await ask('Password (at least 8 characters): ', true);
const p2 = await ask('Repeat password: ', true);
rl.close();
if (p1 !== p2) { console.error('Passwords do not match'); process.exit(1); }
if (p1.length < 8) { console.error('Password is too short'); process.exit(1); }
const existing = db.prepare('SELECT id, role FROM users WHERE username = ?').get(username);
if (existing && existing.role !== 'teacher') { console.error('That username belongs to a student'); process.exit(1); }
if (existing) { setPassword(existing.id, p1); console.log('Teacher password updated.'); }
else { createUser({ username, display: username, role: 'teacher', password: p1 }); console.log('Teacher account created.'); }
