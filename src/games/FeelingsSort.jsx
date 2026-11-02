import React, { useMemo, useState } from 'react';
import RoundRunner from '../components/RoundRunner.jsx';
import Choice from '../components/Choice.jsx';
import { shuffle } from '../arabic.js';
import Draggable from '../components/Draggable.jsx';

function Sort({ d, onDone }) {
  const cards = useMemo(() => shuffle(d.cards).map((c, i) => ({ ...c, i })), []); // eslint-disable-line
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
      <div className="cols">{d.buckets.map((b) => bucket(b.id, b.ar, b.en))}</div>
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

// data: { buckets: [{ id, ar, en }], cards: [{ ar, en, side }], followup?: { prompt, promptEn, byBucket: { [id]: { ar, en, answer, opts: [[ar, en]] } } } }
export default function FeelingsSort({ activity, onExit }) {
  const d = activity.data;
  const FEELING_WORDS = d.followup ? d.followup.byBucket : {};
  const ROUNDS = useMemo(() => [{ t: 'sort' }, ...(d.followup ? d.buckets.map((b) => ({ t: 'word', side: b.id })) : [])], [d]);
  return (
    <RoundRunner title={activity.ar} titleEn={`${activity.sub}. ${activity.hint}`} rounds={ROUNDS} onExit={onExit} icon={activity.icon}
      render={(r, done) => r.t === 'sort' ? <Sort d={d} onDone={done} /> : (
        <div className="card">
          <p className="mode" title={d.followup.promptEn}>{d.followup.prompt}</p>
          <p className="cloze" title={FEELING_WORDS[r.side].en}>{FEELING_WORDS[r.side].ar}: ______</p>
          <Choice options={FEELING_WORDS[r.side].opts.map(([ar, en]) => ({ label: ar, hint: en, ok: ar === FEELING_WORDS[r.side].answer }))} onDone={done} />
        </div>
      )} />
  );
}
