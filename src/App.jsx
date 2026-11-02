import React, { useEffect, useState } from 'react';
import Login from './components/Login.jsx';
import Teacher from './components/Teacher.jsx';
import { api, flush, startSync, stopSync } from './auth.js';
import Hub from './components/Hub.jsx';
import VocabGame from './components/VocabGame.jsx';
import WordList from './components/WordList.jsx';
import JourneyMap from './games/JourneyMap.jsx';
import StoryBuilder from './games/StoryBuilder.jsx';
import VerseBuilder from './games/VerseBuilder.jsx';
import MapExplorer from './games/MapExplorer.jsx';
import WhyHow from './games/WhyHow.jsx';
import LessonPledge from './games/LessonPledge.jsx';
import FeelingsSort from './games/FeelingsSort.jsx';
import BossQuiz from './games/BossQuiz.jsx';
import BuildSentence from './games/BuildSentence.jsx';
import Drills from './games/Drills.jsx';
import WordCatch from './games/WordCatch.jsx';

function Games({ user, onLogout, onBack }) {
  const [screen, setScreen] = useState('hub');
  const home = () => setScreen('hub');
  const k = screen; // key forces a fresh game each time it is opened
  switch (screen) {
    case 'journey': return <JourneyMap key={k} onExit={home} />;
    case 'story': return <StoryBuilder key={k} onExit={home} />;
    case 'verse': return <VerseBuilder key={k} onExit={home} />;
    case 'map': return <MapExplorer key={k} onExit={home} />;
    case 'whyhow': return <WhyHow key={k} onExit={home} />;
    case 'pledge': return <LessonPledge key={k} onExit={home} />;
    case 'feelings': return <FeelingsSort key={k} onExit={home} />;
    case 'boss': return <BossQuiz key={k} onExit={home} />;
    case 'build-ar': return <BuildSentence key={k} dir="ar" onExit={home} />;
    case 'build-en': return <BuildSentence key={k} dir="en" onExit={home} />;
    case 'drills': return <Drills key={k} onExit={home} />;
    case 'catch': return <WordCatch key={k} onExit={home} />;
    case 'words': return <WordList onExit={home} />;
    default:
      if (screen.startsWith('vocab-')) return <VocabGame key={screen} dir={screen.slice(6)} onExit={home} />;
      return <Hub onGo={setScreen} user={user} onLogout={onLogout} onBack={onBack} />;
  }
}

export default function App() {
  const [me, setMe] = useState(undefined); // undefined = checking, null = signed out
  const [preview, setPreview] = useState(false);
  useEffect(() => { api('/me').then((r) => { if (r.user.role === 'student') startSync(r.state); setMe(r.user); }).catch(() => setMe(null)); }, []);
  const login = (r) => { if (r.user.role === 'student') startSync(r.state); setMe(r.user); };
  const logout = async () => { await flush(); await api('/logout', { method: 'POST', body: {} }).catch(() => {}); stopSync(); setPreview(false); setMe(null); };
  if (me === undefined) return <div className="screen"><p>…</p></div>;
  if (me === null) return <Login onLogin={login} />;
  if (me.role === 'teacher' && !preview) return <Teacher user={me} onLogout={logout} onPreview={() => setPreview(true)} />;
  return <Games user={me} onLogout={logout} onBack={me.role === 'teacher' ? () => setPreview(false) : null} />;
}
