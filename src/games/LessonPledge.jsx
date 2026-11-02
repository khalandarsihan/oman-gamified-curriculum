import React, { useState } from 'react';
import Shell from '../components/Shell.jsx';
import TileBuilder from '../components/TileBuilder.jsx';
import { PLEDGES } from '../content.js';
import { addXp } from '../store.js';

export default function LessonPledge({ onExit }) {
  const [phase, setPhase] = useState('pick');
  const [picked, setPicked] = useState([]);
  const [k, setK] = useState(0);
  const toggle = (i) => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : p.length < 4 ? [...p, i] : p));
  const finish = () => { addXp(20); setPhase('card'); };

  return (
    <Shell title="عَهْدُ الدَّرْسِ" titleEn="Lesson Pledge: what I learned (book p. 93)" onExit={onExit}>
      <div className="vq">
        {phase === 'pick' && (
          <div className="card">
            <p className="mode" title="Choose 4 lessons from the Hijra to apply in your life">اخْتَرْ أَرْبَعَةَ دُرُوسٍ أُطَبِّقُهَا فِي حَيَاتِي ({picked.length}/4)</p>
            <ul className="checks">
              {PLEDGES.map((p, i) => (
                <li key={i}><button className={picked.includes(i) ? 'sel' : ''} title={p.en} onClick={() => toggle(i)}>{picked.includes(i) ? '☑ ' : '☐ '}{p.ar.join(' ')}</button></li>
              ))}
            </ul>
            <button className="btn" disabled={picked.length !== 4} onClick={() => { setK(0); setPhase('build'); }}>ابْدَأْ <small>Start</small></button>
          </div>
        )}
        {phase === 'build' && (
          <div className="card" key={k}>
            <p className="mode" title="Build the pledge from the pieces">ابْنِ الْعَهْدَ ({k + 1}/4)</p>
            <p className="sub-q">{PLEDGES[picked[k]].en}</p>
            <TileBuilder expected={PLEDGES[picked[k]].ar} onDone={() => (k + 1 >= 4 ? finish() : setK(k + 1))} />
          </div>
        )}
        {phase === 'card' && (
          <div className="pledgecard">
            <div className="badge">🌟</div>
            <h2 title="My pledge from the blessed Hijra">عَهْدِي مِنَ الْهِجْرَةِ الْمُبَارَكَةِ</h2>
            <ol>{picked.map((i) => <li key={i} title={PLEDGES[i].how}>{PLEDGES[i].ar.join(' ')}.</li>)}</ol>
            <p className="gain">+20 XP</p>
            <p className="sub-q">📸 Take a screenshot to keep your pledge!</p>
            <button className="btn" onClick={() => { setPicked([]); setPhase('pick'); }}>مَرَّةً أُخْرَى <small>Again</small></button>
            <button className="link" onClick={onExit} title="Home">🏠</button>
          </div>
        )}
      </div>
    </Shell>
  );
}
