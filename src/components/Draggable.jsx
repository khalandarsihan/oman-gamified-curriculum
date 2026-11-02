import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// A button that can be tapped OR dragged (mouse, finger, pen). Drop targets are elements with data-drop="name".
// onTap: plain tap. onDropOn(name): released over a drop target.
export default function Draggable({ className = '', title, disabled, onTap, onDropOn, children }) {
  const ref = useRef(null);
  const st = useRef(null);
  const [pos, setPos] = useState(null);

  const down = (e) => {
    if (disabled || e.button > 0) return;
    st.current = { x: e.clientX, y: e.clientY, moved: false };
    try { ref.current.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  };
  const move = (e) => {
    const s = st.current; if (!s) return;
    if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 8) s.moved = true;
    if (s.moved) setPos({ x: e.clientX, y: e.clientY });
  };
  const up = (e) => {
    const s = st.current; st.current = null;
    if (!s) return;
    if (s.moved) {
      setPos(null);
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const target = el && el.closest('[data-drop]');
      if (target && onDropOn) onDropOn(target.dataset.drop);
    } else if (onTap) onTap();
  };
  const cancel = () => { st.current = null; setPos(null); };

  return (
    <>
      <button ref={ref} className={className + (pos ? ' dragging' : '')} title={title} disabled={disabled} style={{ touchAction: 'none' }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel}
        onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && onTap) { e.preventDefault(); onTap(); } }}>
        {children}
      </button>
      {pos && createPortal(
        <div className={'drag-ghost ' + className} style={{ left: pos.x, top: pos.y }}>{children}</div>, document.body)}
    </>
  );
}
