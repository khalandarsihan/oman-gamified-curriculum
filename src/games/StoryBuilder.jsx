import React from 'react';
import RoundRunner from '../components/RoundRunner.jsx';
import TileBuilder from '../components/TileBuilder.jsx';
import { STORY_ROUNDS } from '../content.js';

export default function StoryBuilder({ onExit }) {
  return (
    <RoundRunner title="بِنَاءُ الْقِصَّةِ" titleEn="Story Builder: put the events in order" rounds={STORY_ROUNDS} onExit={onExit} icon="📜"
      render={(r, done) => (
        <div className="card">
          <p className="mode" title="Put the events in the right order">رَتِّبِ الْأَحْدَاثَ</p>
          <h2 className="big-prompt" title={r.en}>{r.title}</h2>
          <TileBuilder expected={r.events.map((e) => e.ar)} hints={Object.fromEntries(r.events.map((e) => [e.ar, e.en]))} onDone={done} />
        </div>
      )} />
  );
}
