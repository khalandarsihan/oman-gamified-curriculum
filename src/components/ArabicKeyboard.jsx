import React from 'react';
import { KEY_ROWS } from '../arabic.js';

// `letters`: small keyboard (needed letters + a few distractors). Without it: the full keyboard.
export default function ArabicKeyboard({ letters, onKey, onBack, onClear, disabled }) {
  const rows = letters ? [letters] : KEY_ROWS;
  return (
    <div className="kbd" dir="rtl">
      {rows.map((row, r) => (
        <div className="kbd-row" key={r}>
          {row.map((ch, i) => (
            <button key={ch + i} className="key" disabled={disabled} onClick={() => onKey(ch)}>{ch}</button>
          ))}
        </div>
      ))}
      <div className="kbd-row">
        <button className="key wide" disabled={disabled} onClick={onBack} title="Delete the last letter">⌫</button>
        <button className="key wide" disabled={disabled} onClick={onClear} title="Clear everything">✖</button>
      </div>
    </div>
  );
}
