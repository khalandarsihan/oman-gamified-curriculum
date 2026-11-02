import React, { useState } from 'react';
import RoundRunner from '../components/RoundRunner.jsx';
import TileBuilder from '../components/TileBuilder.jsx';
import { WHYHOW, CHALLENGES } from '../content.js';

function Challenges({ onDone }) {
  const [sel, setSel] = useState([]);
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState('asking');
  const toggle = (i) => status === 'asking' && setSel((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]));
  const check = () => {
    const good = CHALLENGES.opts.every((o, i) => o.ok === sel.includes(i));
    if (good) setStatus('right'); else { const t = tries + 1; setTries(t); if (t >= 2) setStatus('revealed'); }
  };
  return (
    <div className="card">
      <p className="mode" title="Choose all the correct answers">اخْتَرْ كُلَّ الْإِجَابَاتِ الصَّحِيحَةَ</p>
      <p className="cloze" title={CHALLENGES.qen}>{CHALLENGES.q}</p>
      <ul className="checks">
        {CHALLENGES.opts.map((o, i) => {
          const show = status !== 'asking';
          return <li key={i}><button title={o.en} className={sel.includes(i) ? 'sel' : ''} style={show ? { borderColor: o.ok ? 'var(--green)' : '#e0d2ad', background: o.ok ? '#d9f7e3' : undefined } : undefined} onClick={() => toggle(i)}>{sel.includes(i) ? '☑ ' : '☐ '}{o.ar}</button></li>;
        })}
      </ul>
      {tries > 0 && status === 'asking' && <p className="feedback bad">لَيْسَ بَعْدُ! الْإِجَابَاتُ الصَّحِيحَةُ أَكْثَرُ 💪 <small className="en">Not yet. There is more than one correct answer.</small></p>}
      {status === 'asking' ? <button className="btn" onClick={check} disabled={!sel.length}>تَحَقَّقْ <small>Check</small></button> : (
        <div className="feedback"><span className={status === 'right' ? 'good' : 'bad'}>{status === 'right' ? <>أَحْسَنْتَ! ✨ <span className="gain">+{tries ? 5 : 10} XP</span></> : 'هَذِهِ هِيَ الْإِجَابَاتُ'}</span>
          <button className="btn" onClick={() => onDone({ firstTry: status === 'right' && tries === 0, revealed: status === 'revealed' })}>التَّالِي <small>Next</small></button></div>
      )}
    </div>
  );
}

const ROUNDS = [WHYHOW[0], WHYHOW[1], { challenges: true }, WHYHOW[2]];

export default function WhyHow({ onExit }) {
  return (
    <RoundRunner title="لِمَاذَا وَكَيْفَ" titleEn="Why-and-How: the questions of the book (p. 92 and p. 94)" rounds={ROUNDS} onExit={onExit} icon="💡"
      render={(r, done) => r.challenges ? <Challenges onDone={done} /> : (
        <div className="card">
          <p className="mode" title="Build the answer from the pieces. Hover a piece to see its meaning.">ابْنِ الْإِجَابَةَ</p>
          <h2 className="big-prompt" title={r.qen}>{r.q}</h2>
          <TileBuilder expected={r.ans} extra={r.extra} hints={r.hints} onDone={done} />
          <p className="sub-q">{r.full}</p>
        </div>
      )} />
  );
}
