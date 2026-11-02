import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLesson } from '../lessons.js';
import { KEY_ROWS, shuffle, norm, arabicMatches, englishMatches, speak } from '../arabic.js';
import { useStore, useLessonProgress, addXp, recordAnswer, wordBox, wordSeen, awardBadge, BADGES } from '../store.js';
import ArabicKeyboard from './ArabicKeyboard.jsx';
import Draggable from './Draggable.jsx';

const ROUND = 10;
const WEIGHT = [6, 4, 3, 2, 1]; // new words are practised most

function pickWords(WORDS, n) {
  const pool = WORDS.map((w) => ({ id: w.id, w: WEIGHT[wordBox(w.id)] + (wordSeen(w.id) === 0 ? 2 : 0) }));
  const out = [];
  while (out.length < n && pool.length) {
    const total = pool.reduce((s, p) => s + p.w, 0);
    let r = Math.random() * total, k = 0;
    for (; k < pool.length - 1; k++) { r -= pool[k].w; if (r <= 0) break; }
    out.push(pool[k].id); pool.splice(k, 1);
  }
  return out;
}

// Which question styles a word can get at its current level. Tap/drag is the easy end, the keyboard the hard end.
function modesFor(dir, box) {
  if (dir === 'ae') return box <= 1 ? ['tap'] : box === 2 ? ['tap', 'typeEn'] : ['typeEn', 'tap'];
  return [['tap'], ['tiles'], ['tiles', 'kbdLight'], ['kbdLight', 'tiles'], ['kbdFull', 'kbdLight']][box];
}

const MODE_LABEL = {
  tap: ['اخْتَرْ', 'Choose'],
  tiles: ['رَتِّبِ الْحُرُوفَ', 'Drag or tap the letters'],
  kbdLight: ['اكْتُبْ بِالْحُرُوفِ', 'Type with the letters'],
  kbdFull: ['اكْتُبْ بِلَوْحَةِ الْمَفَاتِيحِ', 'Type with the keyboard'],
  typeEn: ['اكْتُبْ بِالْإِنْجِلِيزِيَّةِ', 'Type in English'],
};

function Question({ word, dir, forceTap, onDone }) {
  const st = useStore();
  const WORDS = useLesson().words;
  const box = wordBox(word.id);
  const [mode, setMode] = useState(() => (forceTap ? 'tap' : shuffle(modesFor(dir, box))[0]));
  const target = norm(word.ar);

  // ---- per-question set-up (made once) ----
  const setup = useMemo(() => {
    const others = shuffle(WORDS.filter((w) => w.id !== word.id));
    const sameType = others.filter((w) => w.type === word.type);
    const distract = [...sameType, ...others.filter((w) => w.type !== word.type)].slice(0, 3);
    const opts = shuffle([word, ...distract]).map((w) => ({ id: w.id, label: dir === 'ae' ? w.en : w.ar, ok: w.id === word.id }));
    const need = [...new Set([...target])];
    const pool = KEY_ROWS.flat().filter((c) => !need.includes(c) && !'أإآؤئىء'.includes(c));
    const shuffled = shuffle(pool);
    const tiles = shuffle([...target, ...shuffled.slice(0, 2)]).map((ch, i) => ({ ch, i }));
    const light = shuffle([...need, ...shuffled.slice(2, 5)]);
    return { opts, tiles, light };
  }, []); // eslint-disable-line

  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState('asking'); // asking | right | revealed
  const [picked, setPicked] = useState([]); // wrong option ids
  const [sel, setSel] = useState([]); // tiles: tile indexes; kbd: letters
  const [text, setText] = useState('');
  const [shake, setShake] = useState(false);
  const usedKbd = mode === 'kbdLight' || mode === 'kbdFull';

  const answerStr = mode === 'tiles' ? sel.map((i) => setup.tiles[i].ch).join('') : sel.join('');

  const finish = (firstTry, revealed) => {
    recordAnswer(word.id, firstTry, firstTry && usedKbd);
    if (!revealed) addXp(firstTry ? 10 : 5);
    setStatus(revealed ? 'revealed' : 'right');
    if (revealed) { /* nothing to award */ } else speak(word);
    onDoneRef.current = { firstTry, revealed };
  };
  const onDoneRef = useRef(null);

  const wrong = () => {
    const t = tries + 1;
    setTries(t); setShake(true); setTimeout(() => setShake(false), 400);
    if (t >= 2) finish(false, true);
  };
  const check = () => {
    if (status !== 'asking') return;
    const ok = mode === 'typeEn' ? englishMatches(text, word) : arabicMatches(answerStr, word);
    if (ok) finish(tries === 0, false); else { wrong(); if (mode !== 'typeEn') setSel([]); }
  };
  const chooseOpt = (o) => {
    if (status !== 'asking' || picked.includes(o.id)) return;
    if (o.ok) finish(tries === 0, false); else { setPicked((p) => [...p, o.id]); wrong(); }
  };

  // physical Arabic keyboard also works
  useEffect(() => {
    if (!(mode === 'kbdLight' || mode === 'kbdFull') || status !== 'asking') return undefined;
    const h = (e) => {
      if (e.key === 'Backspace') setSel((s) => s.slice(0, -1));
      else if (e.key === 'Enter') check();
      else if (/^[ء-ي]$/.test(e.key)) setSel((s) => [...s, e.key]);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  const prompt = dir === 'ae'
    ? <div className="prompt ar" title="Say it aloud!">{word.ar}<button className="icon dark" onClick={() => speak(word)} title="Listen">🔊</button></div>
    : <div className="prompt en">{word.en}</div>;
  const hintLetter = tries > 0 && status === 'asking' ? (dir === 'ae' ? word.en.replace(/^(the|a|an|to)\s+/i, '')[0] : word.ar.replace(/[ً-ٰٟ]/g, '')[0]) : null;

  const rightSide = (
    <div className="result">
      <div className="ra">{word.ar} <button className="icon dark" onClick={() => speak(word)} title="Listen">🔊</button></div>
      <div className="re">{word.en}</div>
      {word.ex && (
        <div className="ex" title={st.support === 'hover' ? word.exEn : undefined}>
          <div className="exa">{word.ex} <button className="icon dark" onClick={() => speak(word, 'ex')} title="Listen to the sentence">🔊</button></div>
          {st.support === 'open' && <div className="exe">{word.exEn}</div>}
        </div>
      )}
    </div>
  );

  return (
    <div className={'card vq' + (shake ? ' shake' : '')}>
      <div className="modes" title="Choose how you want to answer">
        {(dir === 'ae' ? [['tap', 'Choose', '👆'], ['typeEn', 'Type', '⌨️']]
          : [['tap', 'Choose', '👆'], ['tiles', 'Drag letters', '🔤'], ['kbdLight', 'Type', '⌨️'], ['kbdFull', 'Full keyboard', '⌨️']]
        ).map(([m, label, ic]) => (
          <button key={m} className={mode === m ? 'on' : ''} disabled={status !== 'asking'}
            onClick={() => { setMode(m); setSel([]); setText(''); }}>{ic} {label}</button>
        ))}
      </div>
      <p className="mode" title={MODE_LABEL[mode][1]}>{MODE_LABEL[mode][0]}</p>
      {prompt}

      {mode === 'tap' && (
        <ul className="opts">
          {setup.opts.map((o) => {
            const bad = picked.includes(o.id), good = status !== 'asking' && o.ok;
            return (
              <li key={o.id}>
                <button className={'opt' + (dir === 'ae' ? ' ltr' : '') + (bad ? ' wrong' : '') + (good ? ' right' : '')}
                  disabled={status !== 'asking' || bad} onClick={() => chooseOpt(o)}>{o.label}</button>
              </li>
            );
          })}
        </ul>
      )}

      {(mode === 'tiles' || mode === 'kbdLight' || mode === 'kbdFull') && (
        <>
          <div className="answer" dir="rtl" data-drop="answer">
            {sel.length === 0 && <span className="ph">{hintLetter ? `${hintLetter} …` : '…'}</span>}
            {sel.map((v, k) => (
              <button key={k} className="chip-l" disabled={status !== 'asking'}
                onClick={() => setSel((s) => s.filter((_, j) => j !== k))}>{mode === 'tiles' ? setup.tiles[v].ch : v}</button>
            ))}
          </div>
          {mode === 'tiles' ? (
            <div className="tiles" dir="rtl">
              {setup.tiles.map((t) => (
                <Draggable key={t.i} className="tile" disabled={sel.includes(t.i) || status !== 'asking'}
                  onTap={() => setSel((s) => [...s, t.i])}
                  onDropOn={(name) => name === 'answer' && setSel((s) => (s.includes(t.i) ? s : [...s, t.i]))}>{t.ch}</Draggable>
              ))}
            </div>
          ) : (
            <ArabicKeyboard letters={mode === 'kbdLight' ? setup.light : undefined} disabled={status !== 'asking'}
              onKey={(c) => setSel((s) => [...s, c])} onBack={() => setSel((s) => s.slice(0, -1))} onClear={() => setSel([])} />
          )}
          {status === 'asking' && <button className="btn" onClick={check} disabled={!sel.length}>تَحَقَّقْ <small>Check</small></button>}
        </>
      )}

      {mode === 'typeEn' && status === 'asking' && (
        <div className="typeEn">
          <input autoFocus value={text} placeholder={hintLetter ? `${hintLetter}…` : 'English'} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && check()} />
          <button className="btn" onClick={check} disabled={!text.trim()}>تَحَقَّقْ <small>Check</small></button>
        </div>
      )}

      {tries > 0 && status === 'asking' && <p className="feedback bad">لَيْسَ بَعْدُ! حَاوِلْ مَرَّةً أُخْرَى 💪</p>}
      {status !== 'asking' && (
        <>
          <p className={'feedback ' + (status === 'right' ? 'good' : 'bad')}>
            {status === 'right' ? <>أَحْسَنْتَ! ✨ <span className="gain">+{tries === 0 ? 10 : 5} XP</span></> : 'هَذِهِ هِيَ الْإِجَابَةُ، سَنُعِيدُهَا قَرِيبًا'}
          </p>
          {rightSide}
          <button className="btn" onClick={() => onDone(onDoneRef.current)}>التَّالِي <small>Next</small></button>
        </>
      )}
    </div>
  );
}

function Intro({ word, onGo }) {
  const st = useStore();
  return (
    <div className="card vq intro">
      <p className="mode" title="A new word">كَلِمَةٌ جَدِيدَةٌ ✨</p>
      <div className="prompt ar">{word.ar}<button className="icon dark" onClick={() => speak(word)} title="Listen">🔊</button></div>
      <div className="re big">{word.en}</div>
      {word.ex && (
        <div className="ex" title={st.support === 'hover' ? word.exEn : undefined}>
          <div className="exa">{word.ex} <button className="icon dark" onClick={() => speak(word, 'ex')} title="Listen to the sentence">🔊</button></div>
          {st.support === 'open' && <div className="exe">{word.exEn}</div>}
          {st.support === 'off' && <div className="exe faint">· · ·</div>}
        </div>
      )}
      <button className="btn" onClick={onGo}>فَهِمْتُ <small>Got it</small></button>
    </div>
  );
}

// config: { dir: 'ae' | 'ea' | 'mix' }; the words come from the lesson
export default function VocabGame({ activity, onExit }) {
  const dirProp = activity.config.dir;
  const lesson = useLesson();
  const WORDS = lesson.words, byId = lesson.byId;
  const progress = useLessonProgress();
  const [queue, setQueue] = useState(() => pickWords(WORDS, ROUND));
  const [idx, setIdx] = useState(0);
  const [introDone, setIntroDone] = useState(false);
  const [results, setResults] = useState([]);
  const [newBadges, setNewBadges] = useState([]);
  const [round, setRound] = useState(0);
    const dirs = useMemo(() => queue.map(() => (dirProp === 'mix' ? (Math.random() < 0.5 ? 'ae' : 'ea') : dirProp)), [queue, dirProp]);
  const st = useStore();

  const newSet = useMemo(() => new Set(queue.filter((id) => wordSeen(id) === 0)), [queue]);

  const done = idx >= queue.length;
  const word = !done ? byId[queue[idx]] : null;
  const isNew = word && newSet.has(word.id) && !introDone;

  const onDone = (r) => {
    setResults((x) => [...x, { id: queue[idx], ...r }]);
    setIdx((i) => i + 1); setIntroDone(false);
  };

  useEffect(() => {
    if (!done || results.length === 0) return;
    const got = [];
    if (awardBadge('firstRound')) got.push('firstRound');
    if (WORDS.filter((w) => wordBox(w.id) >= 2).length >= 10 && awardBadge('tenWords')) got.push('tenWords');
    if ((progress.kbd || 0) >= 5 && awardBadge('typist')) got.push('typist');
    setNewBadges(got);
  }, [done]); // eslint-disable-line

  const again = () => { setQueue(pickWords(WORDS, ROUND)); setIdx(0); setResults([]); setIntroDone(false); setNewBadges([]); setRound((r) => r + 1); };
  const title = dirProp === 'ae' ? 'عَرَبِيٌّ ← English' : dirProp === 'ea' ? 'English ← عَرَبِيٌّ' : 'عَرَبِيٌّ ⇄ English';

  if (done) {
    const firstTry = results.filter((r) => r.firstTry).length;
    const missed = results.filter((r) => !r.firstTry).map((r) => byId[r.id]);
    return (
      <div className="screen end">
        <div className="badge">📚</div>
        <h1>أَحْسَنْتَ!</h1>
        <p className="big-xp" title="Correct on the first try">{firstTry} / {results.length} ✓</p>
        <p title="Experience points">⭐ {st.xp} XP</p>
        {newBadges.map((b) => <p key={b} className="newbadge" title={BADGES[b].en}>{BADGES[b].icon} {BADGES[b].ar}</p>)}
        {missed.length > 0 && (
          <div className="missed"><p>لِنَتَدَرَّبْ عَلَى:</p>
            {missed.map((w) => <span key={w.id} className="miss" title={w.en}>{w.ar}</span>)}
          </div>
        )}
        <button className="btn big" onClick={again}>جَوْلَةٌ جَدِيدَةٌ <small>New round</small></button>
        <button className="link" onClick={onExit} title="Home">🏠</button>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="bar">
        <div className="title"><button className="icon" onClick={onExit} title="Home">🏠</button> {title}</div>
        <div className="stats">
          <span className="chip" title="Experience points">⭐ {st.xp}</span>
          <span className="chip" title="Question">{idx + 1}/{queue.length}</span>
        </div>
      </header>
      <main className="vwrap">
        {isNew
          ? <Intro key={'i' + round + idx} word={word} onGo={() => setIntroDone(true)} />
          : <Question key={round + '-' + idx} word={word} dir={dirs[idx]} forceTap={newSet.has(word.id)} onDone={onDone} />}
      </main>
    </div>
  );
}
