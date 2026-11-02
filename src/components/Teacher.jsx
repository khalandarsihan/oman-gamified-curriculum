import React, { useCallback, useEffect, useState } from 'react';
import { api } from '../auth.js';
import { useCatalog, loadLesson } from '../lessons.js';
import { BADGES } from '../store.js';

const ago = (t) => (t ? new Date(t).toLocaleString() : 'never');

// The words of one lesson, coloured by this student's level.
function LessonWords({ entry, progress }) {
  const [lesson, setLesson] = useState(null);
  useEffect(() => { loadLesson(entry).then(setLesson).catch(() => {}); }, [entry]);
  return (
    <div className="lessonbox">
      <b>{entry.title.en}</b> <small>({entry.title.ar}) · XP {progress.xp} · known {progress.known} / {entry.wordCount} · tried {progress.seen}</small>
      <div className="wgrid">
        {lesson && lesson.words.map((w) => { const x = progress.words[w.id]; return (
          <span key={w.id} className={'wchip l' + (x ? x.box : 'n')} title={x ? `${w.en}: level ${x.box}, ${x.right} right, ${x.wrong} wrong` : `${w.en}: not tried`}>{w.ar}</span>
        ); })}
      </div>
    </div>
  );
}

export default function Teacher({ user, onLogout, onPreview }) {
  const [students, setStudents] = useState([]);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({ display: '', username: '', password: '' });
  const [open, setOpen] = useState(null);
  const { cat } = useCatalog();
  const entries = cat ? Object.fromEntries(cat.lessons.map((l) => [l.id, l])) : {};
  const load = useCallback(() => api('/students').then((r) => setStudents(r.students)).catch((e) => setMsg(e.message)), []);
  useEffect(() => { load(); }, [load]);

  const add = async (e) => {
    e.preventDefault(); setMsg('');
    try { await api('/students', { method: 'POST', body: form }); setForm({ display: '', username: '', password: '' }); setMsg('Student added.'); load(); }
    catch (err) { setMsg(err.message); }
  };
  const reset = async (s) => {
    const password = window.prompt(`New password for ${s.username} (at least 4 characters):`);
    if (!password) return;
    try { await api(`/students/${s.id}/password`, { method: 'POST', body: { password } }); setMsg(`Password changed for ${s.username}.`); } catch (err) { setMsg(err.message); }
  };
  const toggle = async (s) => { try { await api(`/students/${s.id}/disabled`, { method: 'POST', body: { disabled: !s.disabled } }); load(); } catch (err) { setMsg(err.message); } };

  return (
    <div className="page teacher">
      <header className="bar">
        <div className="title">👩‍🏫 {user.display}</div>
        <div className="stats">
          <button className="btn ghost" onClick={onPreview}>🎮 Preview games</button>
          <button className="btn ghost" onClick={onLogout}>Log out</button>
        </div>
      </header>
      <main className="tmain">
        <section className="card">
          <h2>Add a student</h2>
          <form className="tform" onSubmit={add}>
            <input placeholder="Name (shown in the app)" value={form.display} onChange={(e) => setForm({ ...form, display: e.target.value })} />
            <input placeholder="Username" value={form.username} autoCapitalize="none" onChange={(e) => setForm({ ...form, username: e.target.value })} required />
            <input placeholder="Password (min 4)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            <button className="btn">Add</button>
          </form>
          {msg && <p className="tmsg" role="status">{msg}</p>}
        </section>
        <section className="card">
          <h2>Students</h2>
          {students.length === 0 ? <p>No students yet.</p> : (
            <table className="ttable">
              <thead><tr><th>Student</th><th>XP</th><th>Lessons</th><th>Words known</th><th>Words tried</th><th>Badges</th><th>Last login</th><th /></tr></thead>
              <tbody>
                {students.map((s) => (
                  <React.Fragment key={s.id}>
                    <tr className={s.disabled ? 'off' : ''}>
                      <td><b>{s.display}</b><br /><small>{s.username}{s.disabled ? ' (disabled)' : ''}</small></td>
                      <td>{s.xp}</td><td>{Object.keys(s.lessons).length}</td><td>{s.known}</td><td>{s.seen}</td>
                      <td>{Object.values(s.lessons).flatMap((l) => l.badges).map((b, i) => <span key={i} title={BADGES[b]?.en}>{BADGES[b]?.icon}</span>)}</td>
                      <td>{ago(s.lastLogin)}</td>
                      <td className="tact">
                        <button onClick={() => setOpen(open === s.id ? null : s.id)}>Words</button>
                        <button onClick={() => reset(s)}>New password</button>
                        <button onClick={() => toggle(s)}>{s.disabled ? 'Enable' : 'Disable'}</button>
                      </td>
                    </tr>
                    {open === s.id && (
                      <tr><td colSpan="8">
                        {Object.keys(s.lessons).length === 0 && <small>No lessons played yet.</small>}
                        {Object.entries(s.lessons).map(([id, p]) => entries[id] && <LessonWords key={id} entry={entries[id]} progress={p} />)}
                        <small>Colour = level (grey: not tried, then 0 to 4 darker green). Hover a word for details.</small>
                      </td></tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </main>
    </div>
  );
}
