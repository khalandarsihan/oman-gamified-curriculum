import React, { useMemo, useState } from 'react';
import RoundRunner from '../components/RoundRunner.jsx';
import Choice from '../components/Choice.jsx';
import { FEELINGS, FEELING_WORDS } from '../content.js';
import { shuffle } from '../arabic.js';
import Draggable from '../components/Draggable.jsx';

function Sort({ onDone }) {
  const cards = useMemo(() => shuffle(FEELINGS).map((c, i) => ({ ...c, i })), []);
  const [placed, setPlaced] = useState({}); // i -> side
  const [held, setHeld] = useState(null);
  const [errs, setErrs] = useState(0);
  const [flash, setFlash] = useState(null);
  const drop = (side, idx) => {
    const i = idx ?? held; if (i == null || placed[i]) return;
    if (cards.find((c) => c.i === i).side === side) { setPlaced((p) => ({ ...p, [i]: side })); setHeld(null); }
    else { setErrs((e) => e + 1); setFlash(i); setTimeout(() => setFlash(null), 500); setHeld(null); }
  };
  const left = cards.filter((c) => !placed[c.i]);
  const finished = left.length === 0;
  const bucket = (side, title, en) => (
    <div className={'bucket' + (held != null ? ' ready' : '')} data-drop={side} onClick={() => drop(side)}>
      <h3 title={en}>{title}</h3>
      {cards.filter((c) => placed[c.i] === side).map((c) => <div key={c.i} className="card-s ok" title={c.en}>{c.ar}</div>)}
    </div>
  );
  return (
    <div className="card">
      <p className="mode" title="Sort each feeling: who felt it? Tap a card then tap a box, or drag it.">مَنْ شَعَرَ بِهَذَا؟ صَنِّفِ الْبِطَاقَاتِ</p>
      <div className="cols">{bucket('q', 'قُرَيْشٌ', 'Quraysh')}{bucket('m', 'أَهْلُ الْمَدِينَةِ', 'The people of Madinah')}</div>
      <div className="pool">
        {left.map((c) => (
          <Draggable key={c.i} className={'card-s' + (held === c.i ? ' sel' : '') + (flash === c.i ? ' bad' : '')} title={c.en}
            onTap={() => setHeld(held === c.i ? null : c.i)} onDropOn={(side) => drop(side, c.i)}>{c.ar}</Draggable>
        ))}
      </div>
      {errs > 0 && !finished && <p className="feedback bad">لَيْسَ هُنَا! 💪 <small className="en">Not there. Try the other box.</small></p>}
      {finished && <div className="feedback"><span className="good">أَحْسَنْتَ! ✨ <span className="gain">+{errs === 0 ? 10 : 5} XP</span></span>
        <button className="btn" onClick={() => onDone({ firstTry: errs === 0, revealed: false })}>التَّالِي <small>Next</small></button></div>}
    </div>
  );
}

const ROUNDS = [{ t: 'sort' }, { t: 'word', side: 'q' }, { t: 'word', side: 'm' }];

export default function FeelingsSort({ onExit }) {
  return (
    <RoundRunner title="الْمَشَاعِرُ" titleEn="Feelings Sort: compare Quraysh and the people of Madinah (book p. 94)" rounds={ROUNDS} onExit={onExit} icon="🎭"
      render={(r, done) => r.t === 'sort' ? <Sort onDone={done} /> : (
        <div className="card">
          <p className="mode" title="What was the main feeling?">مَا الشُّعُورُ الْأَسَاسِيُّ؟</p>
          <p className="cloze" title={FEELING_WORDS[r.side].en}>مَشَاعِرُ {FEELING_WORDS[r.side].ar}: ______</p>
          <Choice options={FEELING_WORDS[r.side].opts.map(([ar, en]) => ({ label: ar, hint: en, ok: ar === FEELING_WORDS[r.side].answer }))} onDone={done} />
        </div>
      )} />
  );
}
