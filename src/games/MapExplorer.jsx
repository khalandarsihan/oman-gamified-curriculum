import React, { useRef, useState } from 'react';
import RoundRunner from '../components/RoundRunner.jsx';
import Choice from '../components/Choice.jsx';

// Hotspots in pixels of public/map.png (616 x 1080): [centre x, centre y, half width, half height]
const W = 616, H = 1080;
const PLACES = [
  { id: 'makkah', ar: 'مَكَّةُ الْمُكَرَّمَةُ', en: 'Makkah', box: [548, 912, 55, 45] },
  { id: 'hudaybiyya', ar: 'الْحُدَيْبِيَةُ', en: 'Hudaybiyyah', box: [442, 893, 50, 28] },
  { id: 'jeddah', ar: 'جُدَّةُ', en: 'Jeddah', box: [190, 888, 45, 28] },
  { id: 'quba', ar: 'قُبَاءُ', en: 'Quba', box: [340, 44, 45, 28] },
  { id: 'madinah', ar: 'الْمَدِينَةُ الْمُنَوَّرَةُ', en: 'Madinah', box: [492, 44, 90, 28] },
  { id: 'sea', ar: 'الْبَحْرُ الْأَحْمَرُ', en: 'the Red Sea', box: [80, 600, 75, 170] },
];
const ROUNDS = [
  ...PLACES.map((p) => ({ t: 'find', p })),
  { t: 'line', q: 'أَيُّ خَطٍّ هُوَ الطَّرِيقُ الَّذِي سَلَكَهُ الرَّسُولُ ﷺ؟', en: 'Which line is the road the Messenger took?', ok: 'الْأَخْضَرُ', opts: [['الْأَخْضَرُ', 'the green one'], ['الْأَحْمَرُ', 'the red one']] },
  { t: 'line', q: 'أَيُّ خَطٍّ هُوَ طَرِيقُ الْقَوَافِلِ آنَذَاكَ؟', en: 'Which line is the road of the caravans back then?', ok: 'الْأَحْمَرُ', opts: [['الْأَخْضَرُ', 'the green one'], ['الْأَحْمَرُ', 'the red one']] },
];

function Find({ p, onDone }) {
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
        <img src="/map.png" alt="Map of the Hijra route" draggable="false" />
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

export default function MapExplorer({ onExit }) {
  return (
    <RoundRunner title="مُسْتَكْشِفُ الْخَرِيطَةِ" titleEn="Map Explorer (book p. 92)" rounds={ROUNDS} onExit={onExit} icon="🗺️"
      render={(r, done) => r.t === 'find' ? <Find key={r.p.id} p={r.p} onDone={done} /> : (
        <div className="card">
          <p className="mode" title="Look at the legend of the map">انْظُرْ إِلَى الْخَرِيطَةِ</p>
          <p className="cloze" title={r.en}>{r.q}</p>
          <div className="mapbox"><img src="/map.png" alt="Map" draggable="false" /></div>
          <Choice options={r.opts.map(([ar, en]) => ({ label: ar, hint: en, ok: ar === r.ok }))} onDone={done} />
        </div>
      )} />
  );
}
