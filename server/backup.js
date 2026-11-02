// Consistent copy of the database: node server/backup.js /path/to/backups  (keeps the newest 14)
import fs from 'node:fs';
import path from 'node:path';
import { db } from './lib.js';

const dir = path.resolve(process.argv[2] || 'backups');
fs.mkdirSync(dir, { recursive: true });
const name = `app-${new Date().toISOString().slice(0, 10)}.db`;
const file = path.join(dir, name);
fs.rmSync(file, { force: true });
db.exec(`VACUUM INTO '${file.replace(/'/g, "''")}'`);
fs.chmodSync(file, 0o600);
const old = fs.readdirSync(dir).filter((f) => /^app-.*\.db$/.test(f)).sort().slice(0, -14);
old.forEach((f) => fs.rmSync(path.join(dir, f)));
console.log(`Backup written: ${file}`);
