import React from 'react';
import RoundRunner from '../components/RoundRunner.jsx';
import TileBuilder from '../components/TileBuilder.jsx';

// Put events (or any list of sentences) in the right order. data: { rounds: [{ title, en, events: [{ ar, en }] }] }
export default function StoryBuilder({ activity, onExit }) {
  return (
    <RoundRunner title={activity.ar} titleEn={`${activity.sub}. ${activity.hint}`} rounds={activity.data.rounds} onExit={onExit} icon={activity.icon}
      render={(r, done) => (
        <div className="card">
          <p className="mode" title="Put the events in the right order">رَتِّبِ الْأَحْدَاثَ</p>
          <h2 className="big-prompt" title={r.en}>{r.title}</h2>
          <TileBuilder expected={r.events.map((e) => e.ar)} hints={Object.fromEntries(r.events.map((e) => [e.ar, e.en]))} onDone={done} />
        </div>
      )} />
  );
}
