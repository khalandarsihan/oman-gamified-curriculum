import React, { useMemo, useState } from 'react';
import { shuffle } from '../arabic.js';
import Draggable from './Draggable.jsx';

// Build an ordered answer from phrase tiles (tap or drag). expected = array of strings in the right order.
export default function TileBuilder({ expected, extra = [], rtl = true, hints = {}, onDone, checkLabel }) {
  const tiles = useMemo(() => shuffle([...expected, ...extra]).map((t, i) => ({ t, i })), []); // eslint-disable-line
  const [sel, setSel] = useState([]);
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState('asking');
  const [marks, setMarks] = useState([]);
  const [shake, setShake] = useState(false);
  const dir = rtl ? 'rtl' : 'ltr';
  const answer = sel.map((i) => tiles[i].t);

  const check = () => {
    if (status !== 'asking') return;
    if (answer.length === expected.length && answer.every((t, k) => t === expected[k])) { setStatus('right'); setMarks(answer.map(() => true)); return; }
    const t = tries + 1; setTries(t); setShake(true); setTimeout(() => setShake(false), 400);
    setMarks(answer.map((x, k) => x === expected[k]));
    if (t >= 2) { setStatus('revealed'); }
  };
  const add = (i) => { if (status === 'asking' && !sel.includes(i)) { setSel((s) => [...s, i]); setMarks([]); } };

  return (
    <div className={'builder' + (shake ? ' shake' : '')}>
      <div className="answer" dir={dir} data-drop="answer">
        {status === 'revealed'
          ? expected.map((t, k) => <span key={k} className="slot ok" title={hints[t]}>{t}</span>)
          : <>
            {sel.length === 0 && <span className="ph">…</span>}
            {sel.map((v, k) => (
              <button key={k} className={'slot' + (marks[k] === true ? ' ok' : marks[k] === false ? ' bad' : '')} title={hints[tiles[v].t]}
                disabled={status !== 'asking'} onClick={() => { setSel((s) => s.filter((_, j) => j !== k)); setMarks([]); }}>{tiles[v].t}</button>
            ))}
          </>}
      </div>
      {status === 'asking' && (
        <div className="tiles" dir={dir}>
          {tiles.map((t) => (
            <Draggable key={t.i} className="tile phrase" disabled={sel.includes(t.i)} title={hints[t.t]}
              onTap={() => add(t.i)} onDropOn={(name) => name === 'answer' && add(t.i)}>{t.t}</Draggable>
          ))}
        </div>
      )}
      {status === 'asking' && (
        <div className="row">
          <button className="btn" onClick={check} disabled={!sel.length}>{checkLabel || 'تَحَقَّقْ'} <small>Check</small></button>
          <button className="btn ghost" onClick={() => { setSel([]); setMarks([]); }} disabled={!sel.length}>✖</button>
        </div>
      )}
      {tries > 0 && status === 'asking' && <p className="feedback bad">قَرِيبٌ! الْخَطَأُ بِاللَّوْنِ الْأَحْمَرِ 💪 <small className="en">Close! Red tiles are in the wrong place.</small></p>}
      {status !== 'asking' && (
        <>
          <p className={'feedback ' + (status === 'right' ? 'good' : 'bad')}>
            {status === 'right' ? <>أَحْسَنْتَ! ✨ <span className="gain">+{tries === 0 ? 10 : 5} XP</span></> : 'هَذَا هُوَ التَّرْتِيبُ الصَّحِيحُ'}
          </p>
          <button className="btn" onClick={() => onDone({ firstTry: status === 'right' && tries === 0, revealed: status === 'revealed' })}>التَّالِي <small>Next</small></button>
        </>
      )}
    </div>
  );
}
