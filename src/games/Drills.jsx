import React, { useMemo } from 'react';
import RoundRunner from '../components/RoundRunner.jsx';
import Choice from '../components/Choice.jsx';
import { DRILLS } from '../content.js';
import { shuffle } from '../arabic.js';

export default function Drills({ onExit }) {
  const rounds = useMemo(() => shuffle(DRILLS).slice(0, 10), []);
  return (
    <RoundRunner title="بَدِّلِ الْكَلِمَةَ" titleEn="Substitution drills: swap one word" rounds={rounds} onExit={onExit} icon="🔁"
      render={(d, done) => d.kind === 'toAr' ? (
        <div className="card">
          <p className="mode" title="Choose the Arabic word that matches the English sentence">اخْتَرِ الْكَلِمَةَ الْمُنَاسِبَةَ</p>
          <p className="big-prompt enl">{d.en}</p>
          <p className="cloze">{d.frame.map((p, i) => (p === null ? <b key={i}>______</b> : <span key={i}> {p} </span>))}</p>
          <Choice options={d.opts.map((o) => ({ label: o, ok: o === d.ans }))} onDone={done} />
        </div>
      ) : (
        <div className="card">
          <p className="mode" title="What does the marked word mean?">مَا مَعْنَى الْكَلِمَةِ الْمُلَوَّنَةِ؟</p>
          <p className="cloze">{d.ar.map((p, i) => (i === d.mark ? <b key={i}> {p} </b> : <span key={i}> {p} </span>))}</p>
          <Choice ltr options={d.opts.map((o) => ({ label: o, ok: o === d.ans }))} onDone={done} />
        </div>
      )} />
  );
}
