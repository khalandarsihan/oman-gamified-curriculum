// Scans public/content/**/lesson.json, checks each lesson, and writes public/content/index.json.
//   npm run content:index          (also runs automatically before dev and build)
// A broken lesson stops the build, so a typo in a lesson file can never reach the pupils.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('public/content');
const ACTIVITY_TYPES = ['journey', 'sequence', 'verse', 'explorer', 'whyhow', 'pledge', 'sorter', 'boss', 'vocab', 'builder', 'drills', 'catch', 'wordlist'];
const curriculum = JSON.parse(fs.readFileSync(path.join(ROOT, 'curriculum.json'), 'utf8'));
const subjects = new Set(curriculum.subjects.map((s) => s.id));

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p); else if (e.name === 'lesson.json') yield p;
  }
}
const errors = [], warnings = [], lessons = [], ids = new Set();
for (const file of walk(ROOT)) {
  const rel = path.relative(ROOT, path.dirname(file));
  const err = (m) => errors.push(`${rel}: ${m}`);
  let l;
  try { l = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { err('lesson.json is not valid JSON: ' + e.message); continue; }
  if (!/^[a-z0-9-]{3,60}$/.test(l.id || '')) err('id must be lowercase letters, numbers, dashes');
  if (ids.has(l.id)) err('duplicate id ' + l.id); ids.add(l.id);
  if (!subjects.has(l.subject)) err('unknown subject ' + l.subject);
  if (!l.title?.ar || !l.title?.en) err('title needs ar and en');
  const wordIds = new Set();
  for (const w of l.words || []) {
    if (!w.id || !w.ar || !w.en) err(`word needs id, ar, en: ${JSON.stringify(w).slice(0, 60)}`);
    if (wordIds.has(w.id)) err('duplicate word id ' + w.id); wordIds.add(w.id);
    if (!fs.existsSync(path.join(path.dirname(file), 'audio', `${w.id}.mp3`))) warnings.push(`${rel}: no audio for word ${w.id}`);
  }
  const actIds = new Set();
  for (const a of l.activities || []) {
    if (!ACTIVITY_TYPES.includes(a.type)) err(`activity ${a.id}: unknown type ${a.type}`);
    if (actIds.has(a.id)) err('duplicate activity id ' + a.id); actIds.add(a.id);
    if (!a.ar || !a.sub) err(`activity ${a.id}: needs ar and sub (titles)`);
    if (a.data?.image && !fs.existsSync(path.join(path.dirname(file), a.data.image))) err(`activity ${a.id}: image ${a.data.image} is missing`);
    for (const q of a.data?.questions || []) if (!(q.a >= 0 && q.a < (q.opts || []).length)) err(`activity ${a.id}: a question has no valid correct answer`);
  }
  lessons.push({ id: l.id, path: rel.split(path.sep).join('/'), grade: l.grade, semester: l.semester, subject: l.subject, unit: l.unit, lesson: l.lesson,
    title: l.title, status: l.status || 'draft', wordCount: (l.words || []).length, activityCount: (l.activities || []).length });
}
lessons.sort((a, b) => a.grade - b.grade || a.semester - b.semester || a.subject.localeCompare(b.subject) || (a.unit || 0) - (b.unit || 0) || (a.lesson || 0) - (b.lesson || 0));
warnings.forEach((w) => console.warn('warning: ' + w));
if (errors.length) { errors.forEach((e) => console.error('ERROR: ' + e)); process.exit(1); }
fs.writeFileSync(path.join(ROOT, 'index.json'), JSON.stringify({ lessons }, null, 1) + '\n');
console.log(`content index: ${lessons.length} lesson(s)`);
