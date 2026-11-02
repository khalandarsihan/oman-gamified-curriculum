import React, { useMemo } from 'react';
import RoundRunner from '../components/RoundRunner.jsx';
import TileBuilder from '../components/TileBuilder.jsx';
import Annotated from '../components/Annotated.jsx';
import { SENTENCES } from '../content.js';
import { shuffle } from '../arabic.js';

function plan() {
  const lv = (n) => shuffle(SENTENCES.filter((s) => s.level === n));
  return [...lv(1).slice(0, 3), ...lv(2).slice(0, 3), ...lv(3).slice(0, 2)];
}

// dir "ar": see English, build the Arabic. dir "en": see Arabic, build the English.
export default function BuildSentence({ dir, onExit }) {
  const rounds = useMemo(plan, []);
  const toAr = dir === 'ar';
  return (
    <RoundRunner title={toAr ? 'ابْنِ بِالْعَرَبِيَّةِ' : 'ابْنِ بِالْإِنْجِلِيزِيَّةِ'} titleEn={toAr ? 'Build in Arabic: see the English sentence, build the Arabic' : 'Build in English: see the Arabic sentence, build the English'}
      rounds={rounds} onExit={onExit} icon={toAr ? '🧱' : '🧩'}
      render={(s, done) => {
        const others = shuffle(SENTENCES.filter((x) => x.id !== s.id)).flatMap((x) => (toAr ? x.ar : x.en));
        const extra = others.filter((t) => !(toAr ? s.ar : s.en).includes(t)).slice(0, 2);
        return (
          <div className="card">
            <p className="mode" title={toAr ? 'Build the Arabic sentence from the pieces' : 'Build the English sentence from the pieces'}>{toAr ? 'ابْنِ الْجُمْلَةَ بِالْعَرَبِيَّةِ' : 'ابْنِ الْجُمْلَةَ بِالْإِنْجِلِيزِيَّةِ'}</p>
            {toAr
              ? <h2 className="big-prompt enl">{s.en.join(' ')}.</h2>
              : <h2 className="big-prompt" title="Hover over the words you know to see their meaning"><Annotated text={s.ar.join(' ') + '.'} /></h2>}
            <TileBuilder expected={toAr ? s.ar : s.en} extra={extra} rtl={toAr} onDone={done} />
          </div>
        );
      }} />
  );
}
