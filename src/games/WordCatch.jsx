import React, { useEffect, useReducer, useRef, useState } from 'react';
import Shell from '../components/Shell.jsx';
import { useLesson } from '../lessons.js';
import { shuffle } from '../arabic.js';
import { addXp } from '../store.js';

const ARENA_H = 420;
export default function WordCatch({ activity, onExit }) {
  const WORDS = useLesson().words;
  const [phase, setPhase] = useState('menu');
  const [dir, setDir] = useState('ea');
  const [result, setResult] = useState(null);
  const [, force] = useReducer((n) => n + 1, 0);
  const arena = useRef(null);
  const g = useRef(null);

  const start = (d) => {
    setDir(d);
    g.current = { items: [], bx: 0.5, lives: 3, score: 0, time: 45, spawn: 0.3, id: 0, caught: 0, target: shuffle(WORDS)[0], d };
    setPhase('play');
  };

  useEffect(() => {
    if (phase !== 'play') return undefined;
    let raf, last = performance.now();
    const step = (t) => {
      const s = g.current, dt = Math.min(0.05, (t - last) / 1000); last = t;
      const W = arena.current ? arena.current.clientWidth : 500;
      s.time -= dt; s.spawn -= dt;
      if (s.spawn <= 0) {
        s.spawn = 0.9;
        const ok = Math.random() < 0.4;
        const w = ok ? s.target : shuffle(WORDS.filter((x) => x.id !== s.target.id))[0];
        s.items.push({ id: s.id++, x: 60 + Math.random() * (W - 120), y: -30, v: 70 + Math.random() * 50, w, ok });
      }
      const bx = s.bx * W;
      s.items = s.items.filter((it) => {
        it.y += it.v * dt;
        if (it.y > ARENA_H - 70 && Math.abs(it.x - bx) < 62) {
          if (it.ok) { s.score += 1; s.caught += 1; if (s.caught % 4 === 0) s.target = shuffle(WORDS.filter((x) => x.id !== s.target.id))[0]; }
          else s.lives -= 1;
          return false;
        }
        return it.y < ARENA_H;
      });
      if (s.lives <= 0 || s.time <= 0) { addXp(s.score * 2); setResult({ score: s.score }); setPhase('end'); return; }
      force(); raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    const key = (e) => { if (e.key === 'ArrowLeft') g.current.bx = Math.max(0.05, g.current.bx - 0.06); if (e.key === 'ArrowRight') g.current.bx = Math.min(0.95, g.current.bx + 0.06); };
    window.addEventListener('keydown', key);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', key); };
  }, [phase]);

  const move = (e) => { const r = arena.current.getBoundingClientRect(); g.current.bx = Math.min(0.95, Math.max(0.05, (e.clientX - r.left) / r.width)); };

  if (phase === 'menu' || phase === 'end') {
    return (
      <Shell title={activity.ar} titleEn={activity.sub} onExit={onExit}>
        <div className="vq"><div className="card" style={{ textAlign: 'center' }}>
          {phase === 'end' && <><div className="badge">🧺</div><p className="big-xp" title="Words caught">{result.score}</p><p className="gain">+{result.score * 2} XP</p></>}
          <p className="mode" title="Catch the words that match, and avoid the wrong ones. Move the basket with the mouse, your finger or the arrow keys.">حَرِّكِ السَّلَّةَ وَاصْطَدِ الْكَلِمَةَ الصَّحِيحَةَ!</p>
          <div className="row">
            <button className="btn big" onClick={() => start('ea')} title="See English, catch the Arabic">English → عَرَبِيٌّ</button>
            <button className="btn big" onClick={() => start('ae')} title="See Arabic, catch the English">عَرَبِيٌّ → English</button>
          </div>
        </div></div>
      </Shell>
    );
  }

  const s = g.current;
  return (
    <Shell title={activity.ar} titleEn={activity.sub} onExit={onExit}
      extra={<><span className="chip" title="Caught">🧺 {s.score}</span><span className="chip" title="Lives">{'❤️'.repeat(Math.max(0, s.lives))}</span><span className="chip" title="Seconds left">⏱ {Math.max(0, Math.ceil(s.time))}</span></>}>
      <div className="vq" style={{ width: 'min(600px,100%)' }}>
        <div className="target" title="Catch this word">{dir === 'ea' ? s.target.en : <span style={{ fontFamily: 'Amiri,serif', fontSize: '2rem' }}>{s.target.ar}</span>}</div>
        <div className="arena" ref={arena} onPointerMove={move} onPointerDown={move}>
          {s.items.map((it) => (
            <div key={it.id} className="falling" style={{ left: it.x, top: it.y, direction: dir === 'ea' ? 'rtl' : 'ltr', fontFamily: dir === 'ea' ? 'Amiri,serif' : 'system-ui' }}>
              {dir === 'ea' ? it.w.ar : it.w.en}
            </div>
          ))}
          <div className="basket" style={{ left: `${s.bx * 100}%` }}>🧺</div>
        </div>
      </div>
    </Shell>
  );
}
