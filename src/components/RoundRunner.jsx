import React, { useState } from 'react';
import Shell from './Shell.jsx';
import { addXp, useStore } from '../store.js';

// Runs a list of rounds. `render(round, done)` shows one round; call done({ firstTry, revealed }) when it is finished.
export default function RoundRunner({ title, titleEn, rounds, render, onExit, icon = '🏆', doneAr = 'أَحْسَنْتَ!' }) {
  const [idx, setIdx] = useState(0);
  const [res, setRes] = useState([]);
  const [run, setRun] = useState(0);
  const st = useStore();
  const done = (r) => {
    if (!r.revealed) addXp(r.firstTry ? 10 : 5);
    setRes((x) => [...x, r]); setIdx((i) => i + 1);
  };
  if (idx >= rounds.length) {
    const first = res.filter((r) => r.firstTry).length;
    const stars = first >= rounds.length * 0.8 ? 3 : first >= rounds.length * 0.5 ? 2 : 1;
    return (
      <div className="screen end">
        <div className="badge">{icon}</div>
        <h1>{doneAr}</h1>
        <div className="stars">{[1, 2, 3].map((n) => <span key={n} className={n <= stars ? 'on' : ''}>★</span>)}</div>
        <p className="big-xp" title="Correct on the first try">{first} / {rounds.length} ✓</p>
        <p title="Experience points">⭐ {st.xp} XP</p>
        <button className="btn big" onClick={() => { setIdx(0); setRes([]); setRun((r) => r + 1); }}>مَرَّةً أُخْرَى <small>Play again</small></button>
        <button className="link" onClick={onExit} title="Home">🏠</button>
      </div>
    );
  }
  return (
    <Shell title={title} titleEn={titleEn} onExit={onExit} extra={<span className="chip" title="Round">{idx + 1}/{rounds.length}</span>}>
      <div key={run + '-' + idx} className="vq">{render(rounds[idx], done, idx)}</div>
    </Shell>
  );
}
