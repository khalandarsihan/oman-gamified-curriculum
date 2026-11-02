import React, { useMemo, useState } from 'react';
import Shell from '../components/Shell.jsx';
import { addXp, awardBadge, BADGES } from '../store.js';
import { shuffle } from '../arabic.js';

// data: { questions: [{ ar, en, opts: [{ ar, en }], a, hint }], final?: question }  (the final one always comes last)
export default function BossQuiz({ activity, onExit }) {
  const list = useMemo(() => [...shuffle(activity.data.questions), ...(activity.data.final ? [activity.data.final] : [])], []); // eslint-disable-line
  const [i, setI] = useState(0);
  const [state, setState] = useState('asking'); // asking | right | lost | won
  const [removed, setRemoved] = useState([]);
  const [wrongPick, setWrongPick] = useState(null);
  const [life, setLife] = useState({ half: true, hint: true, skip: true });
  const [showHint, setShowHint] = useState(false);
  const [badge, setBadge] = useState(false);
  const q = list[i];

  const pick = (k) => {
    if (state !== 'asking') return;
    if (k === q.a) { addXp(10); setState(i + 1 >= list.length ? 'won' : 'right'); if (i + 1 >= list.length && awardBadge('boss')) setBadge(true); }
    else { setWrongPick(k); setState('lost'); }
  };
  const next = () => { setI(i + 1); setState('asking'); setRemoved([]); setShowHint(false); setWrongPick(null); };
  const restart = () => { setI(0); setState('asking'); setRemoved([]); setLife({ half: true, hint: true, skip: true }); setShowHint(false); setWrongPick(null); };
  const half = () => { const w = shuffle(q.opts.map((_, k) => k).filter((k) => k !== q.a)).slice(0, 2); setRemoved(w); setLife((l) => ({ ...l, half: false })); };

  return (
    <Shell title={activity.ar} titleEn={`${activity.sub}. ${activity.hint}`} onExit={onExit}
      extra={<span className="chip" title="Question">{i + 1}/{list.length}</span>}>
      <div className="vq">
        <div className="card">
          <div className="lifelines">
            <button disabled={!life.half || state !== 'asking'} onClick={half} title="Remove two wrong answers">50:50</button>
            <button disabled={!life.hint || state !== 'asking'} onClick={() => { setShowHint(true); setLife((l) => ({ ...l, hint: false })); }} title="Show a hint">💡</button>
            <button disabled={!life.skip || state !== 'asking' || i + 1 >= list.length} onClick={() => { setLife((l) => ({ ...l, skip: false })); next(); }} title="Skip this question once">⏭</button>
          </div>
          <h2 className="q" title={q.en}>{q.ar}</h2>
          <ul className="opts">
            {q.opts.map((o, k) => (
              <li key={k}><button title={o.en} disabled={state !== 'asking' || removed.includes(k)}
                className={'opt' + (removed.includes(k) ? ' wrong' : '') + (state !== 'asking' && k === q.a ? ' right' : '') + (wrongPick === k ? ' wrong' : '')}
                onClick={() => pick(k)}>{o.ar}</button></li>
            ))}
          </ul>
          {showHint && state === 'asking' && <p className="hint">{q.hint}</p>}
          {state === 'right' && <div className="feedback"><span className="good">أَحْسَنْتَ! ✨ <span className="gain">+10 XP</span></span><button className="btn" onClick={next}>التَّالِي <small>Next</small></button></div>}
          {state === 'lost' && <div className="feedback"><span className="bad">وَصَلْتَ إِلَى السُّؤَالِ {i + 1} 💪 <small className="en">You reached question {i + 1}. Try again!</small></span><button className="btn" onClick={restart}>مَرَّةً أُخْرَى <small>Again</small></button></div>}
          {state === 'won' && <div className="feedback"><span className="good">🏆 أَنْتَ الْبَطَلُ! {badge && <span title={BADGES.boss.en}>{BADGES.boss.icon} {BADGES.boss.ar}</span>}</span><button className="btn" onClick={restart}>مَرَّةً أُخْرَى <small>Again</small></button></div>}
        </div>
      </div>
    </Shell>
  );
}
