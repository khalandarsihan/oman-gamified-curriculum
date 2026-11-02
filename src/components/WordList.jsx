import React, { useState } from 'react';
import { useLesson } from '../lessons.js';
import { speak } from '../arabic.js';
import { useStore, useLessonProgress, setSupport } from '../store.js';

export default function WordList({ activity, onExit }) {
  const st = useStore();
  const WORDS = useLesson().words;
  const progress = useLessonProgress();
  const [open, setOpen] = useState({});
  return (
    <div className="page">
      <header className="bar">
        <div className="title"><button className="icon" onClick={onExit} title="Back">🏠</button> {activity.ar}</div>
        <div className="seg" title="How much English to show">
          {[['open', 'English'], ['hover', 'Hover'], ['off', 'Hidden']].map(([k, label]) => (
            <button key={k} className={st.support === k ? 'on' : ''} onClick={() => setSupport(k)}>{label}</button>
          ))}
        </div>
      </header>
      <ul className="wlist">
        {WORDS.map((w) => {
          const box = progress.words[w.id]?.box || 0;
          const show = st.support === 'open' || open[w.id];
          return (
            <li key={w.id} className="witem">
              <button className="icon dark" onClick={() => speak(w)} title="Listen">🔊</button>
              <span className="wa" title={st.support === 'hover' ? w.en : undefined}>{w.ar}</span>
              <span className="we" onClick={() => setOpen((o) => ({ ...o, [w.id]: !o[w.id] }))}>
                {show ? w.en : st.support === 'off' ? '· · ·' : ''}
              </span>
              <span className="dots" title={`Level ${box} of 4`}>{[0, 1, 2, 3].map((i) => <i key={i} className={i < box ? 'on' : ''} />)}</span>
              <small className="wp">p.{w.page}</small>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
