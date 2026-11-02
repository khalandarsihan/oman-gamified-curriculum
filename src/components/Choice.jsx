import React, { useMemo, useState } from 'react';
import { shuffle } from '../arabic.js';

// Single choice with 2 tries. options: [{ label, hint, ok }]
export default function Choice({ options, onDone, ltr = false }) {
  const opts = useMemo(() => shuffle(options), []); // eslint-disable-line
  const [wrong, setWrong] = useState([]);
  const [status, setStatus] = useState('asking');
  const pick = (i) => {
    if (status !== 'asking' || wrong.includes(i)) return;
    if (opts[i].ok) setStatus('right');
    else { const w = [...wrong, i]; setWrong(w); if (w.length >= 2) setStatus('revealed'); }
  };
  return (
    <>
      <ul className="opts">
        {opts.map((o, i) => (
          <li key={i}><button title={o.hint} disabled={status !== 'asking' || wrong.includes(i)}
            className={'opt' + (ltr ? ' ltr' : '') + (wrong.includes(i) ? ' wrong' : '') + (status !== 'asking' && o.ok ? ' right' : '')}
            onClick={() => pick(i)}>{o.label}</button></li>
        ))}
      </ul>
      {wrong.length > 0 && status === 'asking' && <p className="feedback bad">لَيْسَ بَعْدُ! حَاوِلْ مَرَّةً أُخْرَى 💪</p>}
      {status !== 'asking' && (
        <div className="feedback">
          <span className={status === 'right' ? 'good' : 'bad'}>{status === 'right' ? <>أَحْسَنْتَ! ✨ <span className="gain">+{wrong.length ? 5 : 10} XP</span></> : 'هَذِهِ هِيَ الْإِجَابَةُ'}</span>
          <button className="btn" onClick={() => onDone({ firstTry: status === 'right' && wrong.length === 0, revealed: status === 'revealed' })}>التَّالِي <small>Next</small></button>
        </div>
      )}
    </>
  );
}
