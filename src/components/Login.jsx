import React, { useState } from 'react';
import { api } from '../auth.js';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try { onLogin(await api('/login', { method: 'POST', body: { username, password } })); }
    catch (err) { setError(err.message); setBusy(false); }
  };
  return (
    <div className="screen">
      <h1 title="The Blessed Hijra">الْهِجْرَةُ الْمُبَارَكَةُ</h1>
      <form className="card loginbox" onSubmit={submit}>
        <p className="mode" title="Log in">تَسْجِيلُ الدُّخُولِ <small className="en">Log in</small></p>
        <label>اسْمُ الْمُسْتَخْدِمِ <small className="en">Username</small>
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" autoFocus required />
        </label>
        <label>كَلِمَةُ السِّرِّ <small className="en">Password</small>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </label>
        {error && <p className="feedback bad" role="alert">{error}</p>}
        <button className="btn big" disabled={busy}>دُخُولٌ <small>Log in</small></button>
        <p className="tip">Ask your teacher for your username and password.</p>
      </form>
    </div>
  );
}
