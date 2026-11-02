// Arabic helpers: strip vowels, normalise letter variants, compare typed answers.
export const strip = (s) => s.replace(/[ً-ٰٟۖ-ۭـﷺ]/g, '');
export const norm = (s) =>
  strip(s).replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/[ؤ]/g, 'و').replace(/[ئ]/g, 'ي').replace(/\s+/g, '').trim();
export const noAl = (s) => (s.startsWith('ال') && s.length > 3 ? s.slice(2) : s);

// Full on-screen keyboard (only used at the highest mastery level)
export const KEY_ROWS = [
  ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج', 'د'],
  ['ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ك', 'ط', 'ذ'],
  ['ء', 'ؤ', 'ر', 'ى', 'ة', 'و', 'ز', 'ظ', 'أ', 'إ', 'آ', 'ئ'],
];

export function shuffle(a) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

// Does the typed text match the Arabic word (with or without vowels, with or without al-)?
export function arabicMatches(typed, word) {
  const t = norm(typed);
  if (!t) return false;
  const target = norm(word.ar);
  return t === target || t === noAl(target) || noAl(t) === target;
}

// English answer: case-insensitive, ignores "the"/"a", allows one typo.
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
const cleanEn = (s) => s.toLowerCase().replace(/^(the|a|an|to)\s+/, '').replace(/[^a-z ]/g, '').trim();
export function englishMatches(typed, word) {
  const t = cleanEn(typed);
  if (!t) return false;
  return [word.en, ...(word.enAlt || [])].some((e) => {
    const c = cleanEn(e);
    return t === c || (c.length > 4 && lev(t, c) <= 1);
  });
}

let current;
// Plays the recorded audio for a word (kind "ex" = its example sentence). Falls back to the browser voice if the file is missing.
export function speak(word, kind = '') {
  try {
    if (current) current.pause();
    const file = `/audio/${word.id}${kind === 'ex' ? '-ex' : ''}.mp3`;
    current = new Audio(file);
    current.play().catch(() => {
      const u = new SpeechSynthesisUtterance(kind === 'ex' ? word.ex : word.ar);
      u.lang = 'ar-SA'; u.rate = 0.8; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
    });
  } catch { /* audio optional */ }
}
