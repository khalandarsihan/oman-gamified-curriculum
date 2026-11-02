import React, { useState } from 'react';
import { useCatalog } from '../lessons.js';
import { useStore, progressOf, BADGES } from '../store.js';
import UserBar from './UserBar.jsx';

// Grade -> semester -> subject -> lesson.
export default function Picker({ user, onOpen, onLogout, onBack }) {
  const { cat, error } = useCatalog();
  const st = useStore();
  const [grade, setGrade] = useState(null);
  const [semester, setSemester] = useState(1);
  const [subject, setSubject] = useState(null);

  if (error) return <div className="screen"><p className="feedback bad">{error}</p></div>;
  if (!cat) return <div className="screen"><p>…</p></div>;
  const { curriculum, lessons } = cat;
  const g = grade ?? curriculum.grades[0].id;
  const inTerm = lessons.filter((l) => l.grade === g && l.semester === semester);
  const sub = curriculum.subjects.find((s) => s.id === subject);
  const list = inTerm.filter((l) => l.subject === subject);
  const totalXp = st.xp;

  return (
    <div className="screen hub">
      <UserBar user={user} onBack={onBack} backLabel="Teacher page" onLogout={onLogout} />
      <h1 title="Oman Gamified Curriculum">الْمَنْهَجُ الْمُلَعَّبُ</h1>
      <div className="hubstats"><span className="chip dark" title="Experience points">⭐ {totalXp} XP</span></div>
      <div className="seg" title="Grade">
        {curriculum.grades.map((x) => <button key={x.id} className={x.id === g ? 'on' : ''} onClick={() => { setGrade(x.id); setSubject(null); }} title={x.en}>{x.ar}</button>)}
      </div>
      <div className="seg" title="Semester">
        {curriculum.semesters.map((x) => <button key={x.id} className={x.id === semester ? 'on' : ''} onClick={() => { setSemester(x.id); setSubject(null); }} title={x.en}>{x.ar}</button>)}
      </div>

      {!sub && (
        <div className="grid">
          {curriculum.subjects.map((s) => {
            const n = inTerm.filter((l) => l.subject === s.id).length;
            return (
              <button key={s.id} className={'gcard' + (n ? '' : ' off')} disabled={!n} onClick={() => setSubject(s.id)} title={s.en}>
                <span className="gi">{s.icon}</span><span className="gt">{s.ar}</span>
                <span className="gs">{n ? `${n} lesson${n > 1 ? 's' : ''}` : 'No lessons yet'}</span>
              </button>
            );
          })}
        </div>
      )}

      {sub && (
        <>
          <h2 className="sec" title={sub.en}>{sub.icon} {sub.ar} <button className="link" onClick={() => setSubject(null)} title="Back to subjects">⬅</button></h2>
          <div className="grid">
            {list.map((l) => {
              const p = progressOf(st, l.id);
              const known = Object.values(p.words).filter((w) => w.box >= 3).length;
              return (
                <button key={l.id} className="gcard lesson" onClick={() => onOpen(l)} title={l.title.en}>
                  <span className="gs">{l.unit ? `Unit ${l.unit} · Lesson ${l.lesson}` : ''}{l.status === 'draft' ? ' · draft' : ''}</span>
                  <span className="gt">{l.title.ar}</span>
                  <span className="gs">⭐ {p.xp} · 📚 {known}/{l.wordCount} {p.badges.map((b) => BADGES[b]?.icon).join('')}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
