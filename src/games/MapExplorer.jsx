import React, { useMemo, useRef, useState } from 'react';
import { useLesson } from '../lessons.js';
import RoundRunner from '../components/RoundRunner.jsx';
import Choice from '../components/Choice.jsx';

function Find({ p, d, src, onDone }) {
  const W = d.width, H = d.height;
  const ref = useRef(null);
  const [wrong, setWrong] = useState([]);
  const [found, setFound] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const click = (e) => {
    if (found || revealed) return;
    const r = ref.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H;
    const [cx, cy, hw, hh] = p.box;
    if (Math.abs(x - cx) <= hw && Math.abs(y - cy) <= hh) setFound(true);
    else { const w = [...wrong, { x, y }]; setWrong(w); if (w.length >= 3) setRevealed(true); }
  };
  const [cx, cy, hw, hh] = p.box;
  const box = { left: `${((cx - hw) / W) * 100}%`, top: `${((cy - hh) / H) * 100}%`, width: `${((hw * 2) / W) * 100}%`, height: `${((hh * 2) / H) * 100}%`, position: 'absolute', transform: 'none' };
  return (
    <div className="card">
      <p className="mode" title="Tap the place on the map">اضْغَطْ عَلَى الْمَكَانِ فِي الْخَرِيطَةِ</p>
      <h2 className="big-prompt" title={p.en}>{p.ar}</h2>
      <div className="mapbox" ref={ref} onClick={click} style={{ cursor: 'crosshair' }}>
        <img src={src} alt="Map" draggable="false" />
        {wrong.map((w, i) => <span key={i} className="hot miss" style={{ left: `${(w.x / W) * 100}%`, top: `${(w.y / H) * 100}%`, width: 26, height: 26, borderRadius: '50%' }} />)}
        {(found || revealed) && <span className="hot found" style={box} />}
      </div>
      {wrong.length > 0 && !found && !revealed && <p className="feedback bad">حَاوِلْ مَرَّةً أُخْرَى 💪 <small className="en">Try again</small></p>}
      {(found || revealed) && (
        <div className="feedback"><span className={found ? 'good' : 'bad'}>{found ? <>أَحْسَنْتَ! ✨ <span className="gain">+{wrong.length ? 5 : 10} XP</span></> : 'هُنَا!'}</span>
          <button className="btn" onClick={() => onDone({ firstTry: found && wrong.length === 0, revealed })}>التَّالِي <small>Next</small></button></div>
      )}
    </div>
  );
}

// Tap places on an image. data: { image, width, height, places: [{ id, ar, en, box: [cx, cy, halfW, halfH] }], lineQuestions: [{ q, en, ok, opts }] }
export default function MapExplorer({ activity, onExit }) {
  const d = activity.data;
  const lesson = useLesson();
  const src = lesson.base + d.image;
  const rounds = useMemo(() => [...d.places.map((p) => ({ t: 'find', p })), ...d.lineQuestions.map((q) => ({ t: 'line', ...q }))], [d]);
  return (
    <RoundRunner title={activity.ar} titleEn={`${activity.sub}. ${activity.hint}`} rounds={rounds} onExit={onExit} icon={activity.icon}
      render={(r, done) => r.t === 'find' ? <Find key={r.p.id} p={r.p} d={d} src={src} onDone={done} /> : (
        <div className="card">
          <p className="mode" title="Look at the legend of the map">انْظُرْ إِلَى الْخَرِيطَةِ</p>
          <p className="cloze" title={r.en}>{r.q}</p>
          <div className="mapbox"><img src={src} alt="Map" draggable="false" /></div>
          <Choice options={r.opts.map(([ar, en]) => ({ label: ar, hint: en, ok: ar === r.ok }))} onDone={done} />
        </div>
      )} />
  );
}
