import React, { useMemo, useState } from 'react';
import Shell from '../components/Shell.jsx';
import { QUESTIONS } from '../data.js';
import { addXp, awardBadge, BADGES } from '../store.js';
import { shuffle } from '../arabic.js';

// Book exercise "choose the correct answer" (p. 93, question 1) joins the ladder as the final boss question.
const BOOK_Q = { ar: '﴿إِلَّا تَنصُرُوهُ فَقَدْ نَصَرَهُ اللَّهُ﴾ الَّذِي نَصَرَهُ اللهُ فِي هَذِهِ الْآيَةِ هُوَ:', en: 'Who is the one God supported in this verse? (book p. 93, question 1)',
  opts: [{ ar: 'أَبُو بَكْرٍ الصِّدِّيقُ', en: 'Abu Bakr al-Siddiq' }, { ar: 'الرَّسُولُ ﷺ', en: 'the Messenger' }, { ar: 'عَبْدُ اللهِ بْنُ أَبِي بَكْرٍ', en: 'Abdullah ibn Abi Bakr' }, { ar: 'عَلِيُّ بْنُ أَبِي طَالِبٍ', en: 'Ali ibn Abi Talib' }],
  a: 1, hint: 'Page 93, exercise 1: think about who left Makkah.', station: 4 };

export default function BossQuiz({ onExit }) {
  const list = useMemo(() => [...shuffle(QUESTIONS), BOOK_Q], []);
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
    <Shell title="التَّحَدِّي" titleEn="Boss Quiz: climb the ladder" onExit={onExit}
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
