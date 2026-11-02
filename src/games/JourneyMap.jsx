import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { addXp, awardBadge } from '../store.js';
import { useLesson } from '../lessons.js';

const PATH_D =
  'M 300 540 C 340 470, 210 470, 235 405 S 110 335, 150 270 S 275 205, 235 140 S 165 85, 205 45';
const XP_FIRST = 10, XP_SECOND = 5, XP_LATE = 2, STREAK_BONUS = 5;

// ---- tiny sound effects (WebAudio, no files) ---------------------------------
let audioCtx;
function beep(freqs, dur = 0.12, muted) {
  if (muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    freqs.forEach((f, i) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.frequency.value = f; o.type = 'triangle';
      g.gain.setValueAtTime(0.0001, audioCtx.currentTime + i * dur);
      g.gain.exponentialRampToValueAtTime(0.15, audioCtx.currentTime + i * dur + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + (i + 1) * dur);
      o.connect(g).connect(audioCtx.destination);
      o.start(audioCtx.currentTime + i * dur); o.stop(audioCtx.currentTime + (i + 1) * dur + 0.02);
    });
  } catch { /* sound is optional */ }
}

// Hook for a future Moodle write-back (web service / LTI). For the prototype it only logs and saves locally.
function postScore(result) {
  const key = 'ogc-best-' + result.lesson;
  console.log('[hijra-game] score', result);
  try {
    const best = JSON.parse(localStorage.getItem(key) || '{"xp":0}');
    if (result.xp > best.xp) localStorage.setItem(key, JSON.stringify(result));
  } catch { /* ignore */ }
}

function bestScore(lessonId) {
  try { return JSON.parse(localStorage.getItem('ogc-best-' + lessonId) || 'null'); } catch { return null; }
}

export default function JourneyMap({ activity, onExit }) {
  const lessonData = useLesson();
  const { stations: STATIONS, questions: QUESTIONS, verse: VERSE, seaLabel, subtitle, end } = activity.data;
  const LESSON = { title: lessonData.title.ar, titleEn: lessonData.title.en };
  const FRACTIONS = STATIONS.map((_, i) => i / (STATIONS.length - 1));
  const [phase, setPhase] = useState('start'); // start | play | end
  const [muted, setMuted] = useState(false);
  const [qi, setQi] = useState(0);
  const [wrong, setWrong] = useState([]); // wrong option indexes for the current question
  const [solved, setSolved] = useState(false);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [firstTry, setFirstTry] = useState(0);
  const [gain, setGain] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [arrival, setArrival] = useState(null); // station index just reached
  const [stationIdx, setStationIdx] = useState(0);

  // ---- map / traveler ------------------------------------------------------
  const pathRef = useRef(null);
  const [total, setTotal] = useState(1);
  const [stops, setStops] = useState([]);
  const [len, setLen] = useState(0);
  const [pos, setPos] = useState({ x: 300, y: 540 });
  const raf = useRef(0);

  useEffect(() => {
    const p = pathRef.current; if (!p) return;
    const L = p.getTotalLength();
    setTotal(L);
    setStops(FRACTIONS.map((f) => { const pt = p.getPointAtLength(f * L); return { x: pt.x, y: pt.y }; }));
    const s = p.getPointAtLength(0); setPos({ x: s.x, y: s.y });
  }, [phase]);

  const travelTo = useCallback((idx, done) => {
    const p = pathRef.current; if (!p) return;
    const from = len, to = FRACTIONS[idx] * total, t0 = performance.now(), D = 1400;
    cancelAnimationFrame(raf.current);
    const step = (t) => {
      const k = Math.min(1, (t - t0) / D), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const cur = from + (to - from) * e;
      const pt = p.getPointAtLength(cur);
      setLen(cur); setPos({ x: pt.x, y: pt.y });
      if (k < 1) raf.current = requestAnimationFrame(step); else done && done();
    };
    raf.current = requestAnimationFrame(step);
  }, [len, total]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // ---- game flow -------------------------------------------------------------
  const q = QUESTIONS[qi];
  const station = STATIONS[q ? q.station : 0];

  const start = () => {
    setPhase('play'); setQi(0); setWrong([]); setSolved(false); setXp(0); setStreak(0); setFirstTry(0);
    setGain(null); setShowHint(false); setStationIdx(0); setArrival(0); setLen(0);
    if (stops[0]) setPos(stops[0]);
    beep([440, 554, 660], 0.1, muted);
  };

  const answer = (i) => {
    if (solved || wrong.includes(i)) return;
    if (i === q.a) {
      const tries = wrong.length;
      let pts = tries === 0 ? XP_FIRST : tries === 1 ? XP_SECOND : XP_LATE;
      let ns = tries === 0 ? streak + 1 : 0;
      let bonus = 0;
      if (tries === 0 && ns > 0 && ns % 3 === 0) bonus = STREAK_BONUS;
      setStreak(ns); setXp((x) => x + pts + bonus);
      if (tries === 0) setFirstTry((f) => f + 1);
      setGain({ pts: pts + bonus, bonus }); setSolved(true); setShowHint(false);
      beep([523, 659, 784], 0.1, muted);
    } else {
      setWrong((w) => [...w, i]); setStreak(0); setShowHint(true);
      beep([196], 0.2, muted);
    }
  };

  const next = () => {
    const ni = qi + 1;
    setWrong([]); setSolved(false); setGain(null); setShowHint(false);
    if (ni >= QUESTIONS.length) {
      const res = { xp, firstTry, total: QUESTIONS.length, lesson: lessonData.id, at: new Date().toISOString() };
      postScore(res); addXp(xp); awardBadge('hero'); setPhase('end'); beep([523, 659, 784, 1047], 0.15, muted); return;
    }
    setQi(ni);
    const ns = QUESTIONS[ni].station;
    if (ns !== stationIdx) {
      setArrival(null);
      travelTo(ns, () => { setStationIdx(ns); setArrival(ns); beep([392, 523], 0.12, muted); });
    }
  };

  const stars = firstTry >= 9 ? 3 : firstTry >= 6 ? 2 : 1;
  const traveling = arrival === null;
  const best = useMemo(() => bestScore(lessonData.id), [phase]); // eslint-disable-line

  // ---- screens ---------------------------------------------------------------
  if (phase === 'start') {
    return (
      <div className="screen start">
        <h1 title={LESSON.titleEn}>{activity.ar}</h1>
        <p className="sub" title={subtitle.en}>{subtitle.ar}</p>
        <p className="verse" title={VERSE.en}>{VERSE.ar}</p>
        <div className="route-preview" aria-hidden="true">{STATIONS.map((s) => <span key={s.id} title={s.en}>{s.icon}</span>)}</div>
        <button className="btn big" onClick={start}>ابْدَأِ الرِّحْلَةَ <small>Start</small></button>
        <button className="link" onClick={onExit} title="Home">🏠</button>
        {best && <p className="best" title="Best score on this device">🏅 {best.xp} XP</p>}
        <p className="tip">مَرِّرِ الْفَأْرَةَ عَلَى الْكَلِمَاتِ لِتَرَى مَعْنَاهَا بِالْإِنْجِلِيزِيَّةِ · <small>Hover over words to see the English meaning</small></p>
      </div>
    );
  }

  if (phase === 'end') {
    return (
      <div className="screen end">
        <div className="badge" title="Hero of the Hijra">🏅</div>
        <h1 title={end.title.en}>{end.title.ar}</h1>
        <p className="sub" title={end.sub.en}>{end.sub.ar}</p>
        <div className="stars" aria-label={`${stars} stars`}>{[1, 2, 3].map((n) => <span key={n} className={n <= stars ? 'on' : ''}>★</span>)}</div>
        <p className="big-xp" title="Experience points">{xp} XP</p>
        <p title="Correct on the first try">{firstTry} / {QUESTIONS.length} ✓</p>
        <p className="verse" title={VERSE.en}>{VERSE.ar}</p>
        <button className="btn big" onClick={start}>مَرَّةً أُخْرَى <small>Play again</small></button>
        <button className="link" onClick={onExit} title="Home">🏠</button>
      </div>
    );
  }

  return (
    <div className="game">
      <header className="bar">
        <div className="title" title={LESSON.titleEn}><button className="icon" onClick={onExit} title="Home">🏠</button> {LESSON.title}</div>
        <div className="stats">
          <span className="chip" title="Experience points">⭐ {xp}</span>
          <span className="chip" title="Answers in a row">🔥 {streak}</span>
          <span className="chip" title="Question">{qi + 1}/{QUESTIONS.length}</span>
          <button className="icon" onClick={() => setMuted((m) => !m)} title={muted ? 'Sound off' : 'Sound on'}>{muted ? '🔇' : '🔊'}</button>
        </div>
      </header>

      <main className="layout">
        <section className="map" aria-label="map">
          <svg viewBox="0 0 400 600" role="img" aria-label="Route of the Hijra">
            <defs>
              <linearGradient id="sea" x1="0" x2="1"><stop offset="0" stopColor="#4fb3e8" /><stop offset="1" stopColor="#9bd5f3" /></linearGradient>
              <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6e4b3" /><stop offset="1" stopColor="#efc98a" /></linearGradient>
            </defs>
            <rect width="400" height="600" fill="url(#sand)" />
            <path d="M0 0 H70 C95 120 40 230 75 330 C100 430 55 520 85 600 H0 Z" fill="url(#sea)" />
            <text x="12" y="300" className="sea-label" transform="rotate(-90 12 300)"><title>{seaLabel.en}</title>{seaLabel.ar}</text>
            <path ref={pathRef} d={PATH_D} className="route" />
            <path d={PATH_D} className="route done" style={{ strokeDasharray: `${len} ${total}` }} />
            {stops.map((s, i) => (
              <g key={STATIONS[i].id} transform={`translate(${s.x} ${s.y})`} className={i <= stationIdx ? 'stop reached' : 'stop'}>
                <title>{STATIONS[i].en}</title>
                <circle r="17" />
                <text className="stop-icon" y="6">{STATIONS[i].icon}</text>
                <text className="stop-name" x="26" y="5">{STATIONS[i].ar}</text>
              </g>
            ))}
            <g transform={`translate(${pos.x} ${pos.y - 26})`} className={traveling ? 'traveler moving' : 'traveler'}>
              <text className="traveler-icon" textAnchor="middle">🐪</text>
            </g>
          </svg>
        </section>

        <section className="panel">
          {arrival !== null && (
            <div className="story" title={STATIONS[arrival].storyEn}>
              <b>{STATIONS[arrival].icon} {STATIONS[arrival].ar}</b>
              <p>{STATIONS[arrival].story}</p>
            </div>
          )}

          <div className={'card' + (traveling ? ' dim' : '')}>
            <h2 className="q" title={q.en}>{q.ar}</h2>
            <ul className="opts">
              {q.opts.map((o, i) => {
                const isWrong = wrong.includes(i), isRight = solved && i === q.a;
                return (
                  <li key={i}>
                    <button
                      className={'opt' + (isWrong ? ' wrong' : '') + (isRight ? ' right' : '')}
                      title={o.en}
                      disabled={traveling || solved || isWrong}
                      onClick={() => answer(i)}
                    >{o.ar}</button>
                  </li>
                );
              })}
            </ul>

            {wrong.length > 0 && !solved && (
              <p className="feedback bad" title="Not quite, try again!">
                لَيْسَ بَعْدُ، حَاوِلْ مَرَّةً أُخْرَى! 💪
                <button className="link" onClick={() => setShowHint((s) => !s)}>💡</button>
              </p>
            )}
            {showHint && !solved && <p className="hint">{q.hint}</p>}

            {solved && (
              <div className="feedback good">
                <span title="Excellent!">أَحْسَنْتَ! ✨</span>
                <span className="gain">+{gain.pts} XP{gain.bonus ? ' 🔥' : ''}</span>
                <button className="btn" onClick={next}>{qi + 1 >= QUESTIONS.length ? 'النِّهَايَةُ' : 'التَّالِي'} <small>{qi + 1 >= QUESTIONS.length ? 'Finish' : 'Next'}</small></button>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
