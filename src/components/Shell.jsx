import React from 'react';
import { useStore } from '../store.js';

export default function Shell({ title, titleEn, onExit, extra, children }) {
  const st = useStore();
  return (
    <div className="page">
      <header className="bar">
        <div className="title" title={titleEn}><button className="icon" onClick={onExit} title="Home">🏠</button> {title}</div>
        <div className="stats">{extra}<span className="chip" title="Experience points">⭐ {st.xp}</span></div>
      </header>
      <main className="vwrap">{children}</main>
    </div>
  );
}
