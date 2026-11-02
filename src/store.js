import { useEffect, useState } from 'react';

const BADGES = {
  firstRound: { ar: 'الْخُطْوَةُ الْأُولَى', en: 'First step: finished a vocabulary round', icon: '👣' },
  tenWords: { ar: 'جَامِعُ الْكَلِمَاتِ', en: 'Word collector: 10 words at level 2 or higher', icon: '📚' },
  typist: { ar: 'كَاتِبٌ مَاهِرٌ', en: 'Skilled writer: 5 words typed with the keyboard', icon: '⌨️' },
  boss: { ar: 'بَطَلُ التَّحَدِّي', en: 'Boss champion: finished the Boss Quiz', icon: '🏆' },
  hero: { ar: 'بَطَلُ الرِّحْلَةِ', en: 'Journey hero: finished the journey map', icon: '🏅' },
};
export { BADGES };

const LEGACY_LESSON = 'g6-s1-islamic-u2l6'; // progress saved before lessons existed belonged to this lesson
const emptyLesson = () => ({ xp: 0, words: {}, badges: [], kbd: 0 });
const defaults = () => ({ xp: 0, support: 'hover', lessons: {} });
// Older saves were one flat record; move them into the first lesson.
function migrate(s) {
  if (!s) return defaults();
  if (s.lessons) return { ...defaults(), ...s };
  return { xp: s.xp || 0, support: s.support || 'hover', lessons: { [LEGACY_LESSON]: { xp: s.xp || 0, words: s.words || {}, badges: s.badges || [], kbd: s.kbd || 0 } } };
}
let state = defaults();
let current = null; // id of the lesson being played
let sync = null; // set after login: sends progress to the server
const subs = new Set();
function save() {
  state = { ...state }; subs.forEach((f) => f());
  if (sync) sync(state);
}
function lessonRef() {
  if (!current) throw new Error('No lesson selected');
  if (!state.lessons[current]) state.lessons[current] = emptyLesson();
  return state.lessons[current];
}
// Load a user's progress (after login) or clear it (after logout).
export function hydrate(s) { state = migrate(s); subs.forEach((f) => f()); }
export function attachSync(fn) { sync = fn; }
export function setLesson(id) { current = id; subs.forEach((f) => f()); }
export const getState = () => state;
export const progressOf = (st, id) => (st.lessons && st.lessons[id]) || emptyLesson();
export function useStore() {
  const [, set] = useState(0);
  useEffect(() => { const f = () => set((n) => n + 1); subs.add(f); return () => subs.delete(f); }, []);
  return state;
}
// Progress of the current lesson (words, badges, keyboard count), re-rendering on change.
export function useLessonProgress() { const st = useStore(); return progressOf(st, current); }
export function addXp(n) { state.xp += n; lessonRef().xp += n; save(); }
export function setSupport(mode) { state.support = mode; save(); }
export function awardBadge(id) {
  const L = lessonRef();
  if (L.badges.includes(id)) return false;
  L.badges = [...L.badges, id]; save(); return true;
}
// box 0 = new, 4 = well known
export function recordAnswer(id, firstTry, typedWithKeyboard = false) {
  const L = lessonRef();
  const w = L.words[id] || { box: 0, seen: 0, right: 0, wrong: 0 };
  w.seen += 1;
  if (firstTry) { w.right += 1; w.box = Math.min(4, w.box + 1); } else { w.wrong += 1; w.box = Math.max(0, w.box - 1); }
  w.last = Date.now();
  L.words = { ...L.words, [id]: w };
  if (firstTry && typedWithKeyboard) L.kbd = (L.kbd || 0) + 1;
  save();
}
export const wordBox = (id) => ((current && state.lessons[current]?.words[id]) ? state.lessons[current].words[id].box : 0);
export const wordSeen = (id) => ((current && state.lessons[current]?.words[id]) ? state.lessons[current].words[id].seen : 0);
export function resetAll() { state = defaults(); save(); }
