import React from 'react';
import { useLesson } from '../lessons.js';
import { norm, noAl } from '../arabic.js';

const INDEXES = new WeakMap();
function indexOf(words) {
  if (!INDEXES.has(words)) { const m = new Map(); words.forEach((w) => { const n = norm(w.ar); m.set(n, w); m.set(noAl(n), w); }); INDEXES.set(words, m); }
  return INDEXES.get(words);
}
function lookup(INDEX, token) {
  let n = norm(token).replace(/[،؛.؟:]/g, '');
  const tries = [n, noAl(n)];
  for (const p of ['و', 'ف', 'ب', 'ل', 'كال', 'بال', 'لل']) if (n.startsWith(p) && n.length > p.length + 2) { const r = n.slice(p.length); tries.push(r, noAl(r), 'ال' + r); }
  for (const t of tries) if (INDEX.has(t)) return INDEX.get(t);
  return null;
}
// Arabic sentence where known vocabulary words show their English meaning on hover.
export default function Annotated({ text }) {
  const INDEX = indexOf(useLesson().words);
  return <>{text.split(' ').map((t, i) => {
    const w = lookup(INDEX, t);
    return <React.Fragment key={i}><span className={w ? 'known' : undefined} title={w ? w.en : undefined}>{t}</span>{' '}</React.Fragment>;
  })}</>;
}
