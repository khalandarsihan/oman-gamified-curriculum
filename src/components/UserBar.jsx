import React from 'react';

export default function UserBar({ user, onBack, backLabel, onLogout }) {
  return (
    <div className="userbar">
      <span className="chip dark" title="Signed in">👤 {user.display}</span>
      {onBack && <button className="btn ghost small" onClick={onBack}>⬅ {backLabel}</button>}
      <button className="btn ghost small" onClick={onLogout} title="Log out">خُرُوجٌ</button>
    </div>
  );
}
