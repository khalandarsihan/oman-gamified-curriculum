import React from 'react';
import { WORDS } from '../vocab.js';
import { useStore, setSupport, BADGES } from '../store.js';

const TEXTBOOK = [
  { id: 'journey', icon: '🐪', ar: 'رِحْلَةُ الْهِجْرَةِ', sub: 'Journey map: read and travel', en: 'Book pp. 89-90, the reading text' },
  { id: 'story', icon: '📜', ar: 'بِنَاءُ الْقِصَّةِ', sub: 'Story Builder: events in order', en: 'Book pp. 89-90' },
  { id: 'verse', icon: '📖', ar: 'بِنَاءُ الْآيَةِ', sub: 'Verse Builder: the verse', en: 'Book p. 91, "I reflect and answer"' },
  { id: 'map', icon: '🗺️', ar: 'مُسْتَكْشِفُ الْخَرِيطَةِ', sub: 'Map Explorer', en: 'Book p. 92, the map' },
  { id: 'whyhow', icon: '💡', ar: 'لِمَاذَا وَكَيْفَ', sub: 'Why-and-How: the questions', en: 'Book p. 92 questions and p. 94 reason' },
  { id: 'pledge', icon: '🌟', ar: 'عَهْدُ الدَّرْسِ', sub: 'Lesson Pledge', en: 'Book p. 93, "I understand and apply"' },
  { id: 'feelings', icon: '🎭', ar: 'الْمَشَاعِرُ', sub: 'Feelings Sort: compare', en: 'Book p. 94, compare the feelings' },
  { id: 'boss', icon: '🏆', ar: 'التَّحَدِّي', sub: 'Boss Quiz: the ladder', en: 'Book p. 93, choose the correct answer' },
];
const VOCAB = [
  { id: 'vocab-ae', icon: '🔤', ar: 'عَرَبِيٌّ ← English', sub: 'Arabic → English words', en: 'See the Arabic, find the meaning' },
  { id: 'vocab-ea', icon: '✍️', ar: 'English ← عَرَبِيٌّ', sub: 'English → Arabic words', en: 'See the English, build or type the Arabic' },
  { id: 'vocab-mix', icon: '🔀', ar: 'مَزِيجٌ', sub: 'Words, both ways mixed', en: 'Both directions mixed' },
  { id: 'build-ar', icon: '🧱', ar: 'ابْنِ بِالْعَرَبِيَّةِ', sub: 'Build the Arabic sentence', en: 'See the English sentence, build the Arabic' },
  { id: 'build-en', icon: '🧩', ar: 'ابْنِ بِالْإِنْجِلِيزِيَّةِ', sub: 'Build the English sentence', en: 'See the Arabic sentence, build the English' },
  { id: 'drills', icon: '🔁', ar: 'بَدِّلِ الْكَلِمَةَ', sub: 'Swap one word', en: 'Substitution drills, both directions' },
  { id: 'catch', icon: '🧺', ar: 'اصْطَدِ الْكَلِمَةَ', sub: 'Word Catch: arcade', en: 'Catch the matching words' },
  { id: 'words', icon: '📖', ar: 'قَائِمَةُ الْكَلِمَاتِ', sub: 'Word list and progress', en: 'All words, with sound' },
];
const LATER = [['Umm Ma bad s tent (story)', 'خَيْمَةُ أُمِّ مَعْبَدٍ'], ['Hide in the cave', 'الاِخْتِبَاءُ فِي الْغَارِ'], ['Team buzzer for live class', 'جَرَسُ الْفَرِيقِ']];

function Cards({ items, onGo }) {
  return (
    <div className="grid">
      {items.map((g) => (
        <button key={g.id} className="gcard" onClick={() => onGo(g.id)} title={g.en}>
          <span className="gi">{g.icon}</span><span className="gt">{g.ar}</span><span className="gs">{g.sub}</span>
        </button>
      ))}
    </div>
  );
}

export default function Hub({ onGo, user, onLogout, onBack }) {
  const st = useStore();
  const known = WORDS.filter((w) => (st.words[w.id]?.box || 0) >= 3).length;
  return (
    <div className="screen hub">
      <div className="userbar">
        <span className="chip dark" title="Signed in">👤 {user.display}</span>
        {onBack && <button className="btn ghost small" onClick={onBack}>⬅ Teacher page</button>}
        <button className="btn ghost small" onClick={onLogout} title="Log out">خُرُوجٌ</button>
      </div>
      <h1 title="The Blessed Hijra">الْهِجْرَةُ الْمُبَارَكَةُ</h1>
      <div className="hubstats">
        <span className="chip dark" title="Experience points">⭐ {st.xp} XP</span>
        <span className="chip dark" title="Words you know well">📚 {known} / {WORDS.length}</span>
        {st.badges.map((b) => <span key={b} className="chip dark" title={BADGES[b].en}>{BADGES[b].icon}</span>)}
      </div>
      <h2 className="sec" title="Games from the textbook activities">📘 أَنْشِطَةُ الْكِتَابِ <small className="en">Textbook activities</small></h2>
      <Cards items={TEXTBOOK} onGo={onGo} />
      <h2 className="sec" title="Words and sentences">🔤 الْمُفْرَدَاتُ وَالْجُمَلُ <small className="en">Words and sentences</small></h2>
      <Cards items={VOCAB} onGo={onGo} />
      <details className="soon"><summary>⏳ Not built yet (coming later)</summary>
        <div className="grid small">{LATER.map(([en, ar]) => <div key={en} className="gcard off" title="Not built yet"><span className="gt">{ar}</span><span className="gs">{en}</span></div>)}</div>
      </details>
      <div className="seg" title="How much English help to show in cards and sentences">
        {[['open', 'English'], ['hover', 'Hover'], ['off', 'Hidden']].map(([k, label]) => (
          <button key={k} className={st.support === k ? 'on' : ''} onClick={() => setSupport(k)}>{label}</button>
        ))}
      </div>
    </div>
  );
}
