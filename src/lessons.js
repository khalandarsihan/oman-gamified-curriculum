import { createContext, useContext, useEffect, useState } from 'react';

// Lessons are plain data in /content (see tools/build-index.js). Nothing about a specific lesson lives in the code.
const BASE = '/content/';
let curriculumP, indexP;
const cache = {};

const getJson = (url) => fetch(url).then((r) => { if (!r.ok) throw new Error(`Could not load ${url}`); return r.json(); });
export const loadCurriculum = () => (curriculumP ||= getJson(BASE + 'curriculum.json'));
export const loadIndex = () => (indexP ||= getJson(BASE + 'index.json'));

export async function loadLesson(entry) {
  if (cache[entry.id]) return cache[entry.id];
  const base = `${BASE}${entry.path}/`;
  const l = await getJson(base + 'lesson.json');
  l.base = base;
  l.words = (l.words || []).map((w) => ({ ...w, audio: `${base}audio/${w.id}.mp3`, audioEx: `${base}audio/${w.id}-ex.mp3` }));
  l.byId = Object.fromEntries(l.words.map((w) => [w.id, w]));
  l.activityById = Object.fromEntries((l.activities || []).map((a) => [a.id, a]));
  cache[entry.id] = l;
  return l;
}

export function useCatalog() {
  const [cat, setCat] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => { Promise.all([loadCurriculum(), loadIndex()]).then(([curriculum, index]) => setCat({ curriculum, lessons: index.lessons })).catch((e) => setError(e.message)); }, []);
  return { cat, error };
}

const Ctx = createContext(null);
export const LessonProvider = Ctx.Provider;
export const useLesson = () => useContext(Ctx);
