import { useEffect, useState } from 'react';

const BADGES = {
  firstRound: { ar: 'الْخُطْوَةُ الْأُولَى', en: 'First step: finished a vocabulary round', icon: '👣' },
  tenWords: { ar: 'جَامِعُ الْكَلِمَاتِ', en: 'Word collector: 10 words at level 2 or higher', icon: '📚' },
  typist: { ar: 'كَاتِبٌ مَاهِرٌ', en: 'Skilled writer: 5 words typed with the keyboard', icon: '⌨️' },
  boss: { ar: 'بَطَلُ التَّحَدِّي', en: 'Boss champion: finished the Boss Quiz', icon: '🏆' },
  hero: { ar: 'بَطَلُ الْهِجْرَةِ', en: 'Hero of the Hijra: finished the journey', icon: '🏅' },
};
export { BADGES };

const defaults = () => ({ xp: 0, words: {}, badges: [], support: 'hover', kbd: 0 });
let state = defaults();
let sync = null; // set after login: sends progress to the server
const subs = new Set();
function save() {
  state = { ...state }; subs.forEach((f) => f());
  if (sync) sync(state);
}
// Load a user's progress (after login) or clear it (after logout).
export function hydrate(s) { state = { ...defaults(), ...(s || {}) }; subs.forEach((f) => f()); }
export function attachSync(fn) { sync = fn; }
export const getState = () => state;
export function useStore() {
  const [, set] = useState(0);
  useEffect(() => { const f = () => set((n) => n + 1); subs.add(f); return () => subs.delete(f); }, []);
  return state;
}
export function addXp(n) { state.xp += n; save(); }
export function setSupport(mode) { state.support = mode; save(); }
export function awardBadge(id) {
  if (state.badges.includes(id)) return false;
  state.badges = [...state.badges, id]; save(); return true;
}
// box 0 = new, 4 = well known
export function recordAnswer(id, firstTry, typedWithKeyboard = false) {
  const w = state.words[id] || { box: 0, seen: 0, right: 0, wrong: 0 };
  w.seen += 1;
  if (firstTry) { w.right += 1; w.box = Math.min(4, w.box + 1); } else { w.wrong += 1; w.box = Math.max(0, w.box - 1); }
  w.last = Date.now();
  state.words = { ...state.words, [id]: w };
  if (firstTry && typedWithKeyboard) state.kbd = (state.kbd || 0) + 1;
  save();
}
export const wordBox = (id) => (state.words[id] ? state.words[id].box : 0);
export const wordSeen = (id) => (state.words[id] ? state.words[id].seen : 0);
export function resetAll() { state = defaults(); save(); }
