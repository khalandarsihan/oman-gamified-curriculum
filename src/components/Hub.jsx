import React from 'react';
import { useStore, useLessonProgress, setSupport, BADGES } from '../store.js';
import { useLesson } from '../lessons.js';
import { GROUPS } from '../activities.js';
import UserBar from './UserBar.jsx';

function Cards({ items, onGo }) {
  return (
    <div className="grid">
      {items.map((g) => (
        <button key={g.id} className="gcard" onClick={() => onGo(g.id)} title={g.hint}>
          <span className="gi">{g.icon}</span><span className="gt">{g.ar}</span><span className="gs">{g.sub}</span>
        </button>
      ))}
    </div>
  );
}

// The hub of one lesson: its activities, grouped. Everything comes from lesson.json.
export default function Hub({ onGo, user, onLogout, onBack }) {
  const st = useStore();
  const lesson = useLesson();
  const progress = useLessonProgress();
  const known = lesson.words.filter((w) => (progress.words[w.id]?.box || 0) >= 3).length;
  const groups = Object.keys(GROUPS).filter((k) => lesson.activities.some((a) => a.group === k));
  return (
    <div className="screen hub">
      <UserBar user={user} onBack={onBack} backLabel="Lessons" onLogout={onLogout} />
      <h1 title={lesson.title.en}>{lesson.title.ar}</h1>
      <div className="hubstats">
        <span className="chip dark" title="Experience points in this lesson">⭐ {progress.xp} XP</span>
        <span className="chip dark" title="Words you know well">📚 {known} / {lesson.words.length}</span>
        {progress.badges.map((b) => <span key={b} className="chip dark" title={BADGES[b].en}>{BADGES[b].icon}</span>)}
      </div>
      {groups.map((k) => (
        <React.Fragment key={k}>
          <h2 className="sec" title={GROUPS[k].en}>{GROUPS[k].icon} {GROUPS[k].ar} <small className="en">{GROUPS[k].en}</small></h2>
          <Cards items={lesson.activities.filter((a) => a.group === k)} onGo={onGo} />
        </React.Fragment>
      ))}
      <div className="seg" title="How much English help to show in cards and sentences">
        {[['open', 'English'], ['hover', 'Hover'], ['off', 'Hidden']].map(([k, label]) => (
          <button key={k} className={st.support === k ? 'on' : ''} onClick={() => setSupport(k)}>{label}</button>
        ))}
      </div>
    </div>
  );
}
