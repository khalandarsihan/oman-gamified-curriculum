import React, { useEffect, useState } from 'react';
import Login from './components/Login.jsx';
import Teacher from './components/Teacher.jsx';
import Picker from './components/Picker.jsx';
import Hub from './components/Hub.jsx';
import { ACTIVITY_COMPONENTS } from './activities.js';
import { LessonProvider, loadLesson } from './lessons.js';
import { setLesson } from './store.js';
import { api, flush, startSync, stopSync } from './auth.js';

// picker -> lesson hub -> activity. The lesson is plain data; the activity type decides which game plays it.
function Games({ user, onLogout, onBack }) {
  const [lesson, setLessonData] = useState(null);
  const [activityId, setActivityId] = useState(null);
  const [error, setError] = useState('');

  const open = (entry) => {
    setError('');
    loadLesson(entry).then((l) => { setLesson(l.id); setLessonData(l); setActivityId(null); }).catch((e) => setError(e.message));
  };
  const toPicker = () => { setLessonData(null); setActivityId(null); };

  if (!lesson) {
    return <>{error && <p className="feedback bad" role="alert" style={{ textAlign: 'center' }}>{error}</p>}<Picker user={user} onOpen={open} onLogout={onLogout} onBack={onBack} /></>;
  }
  const activity = activityId ? lesson.activityById[activityId] : null;
  const Game = activity ? ACTIVITY_COMPONENTS[activity.type] : null;
  return (
    <LessonProvider value={lesson}>
      {Game
        ? <Game key={activity.id} activity={activity} onExit={() => setActivityId(null)} />
        : <Hub user={user} onLogout={onLogout} onBack={toPicker} onGo={setActivityId} />}
    </LessonProvider>
  );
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
