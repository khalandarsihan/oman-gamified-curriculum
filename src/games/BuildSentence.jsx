import React, { useMemo } from 'react';
import RoundRunner from '../components/RoundRunner.jsx';
import TileBuilder from '../components/TileBuilder.jsx';
import Annotated from '../components/Annotated.jsx';
import { shuffle } from '../arabic.js';

function plan(SENTENCES) {
  const lv = (n) => shuffle(SENTENCES.filter((s) => s.level === n));
  return [...lv(1).slice(0, 3), ...lv(2).slice(0, 3), ...lv(3).slice(0, 2)];
}

// dir "ar": see English, build the Arabic. dir "en": see Arabic, build the English.
// data: { sentences: [{ id, level, ar: [phrases], en: [phrases] }] };  config: { dir }
export default function BuildSentence({ activity, onExit }) {
  const SENTENCES = activity.data.sentences;
  const rounds = useMemo(() => plan(SENTENCES), [SENTENCES]);
  const toAr = activity.config.dir === 'ar';
  return (
    <RoundRunner title={activity.ar} titleEn={`${activity.sub}. ${activity.hint}`}
      rounds={rounds} onExit={onExit} icon={activity.icon}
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
