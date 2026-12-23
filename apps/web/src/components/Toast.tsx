import { useEffect, useState } from 'react';

/**
 * A short message that slides up at the bottom of the screen. Good news fades out by itself;
 * problems stay until closed so they aren't missed.
 */
export function Toast({ text, bad, busy, action, onClose }: { text: string; bad?: boolean; busy?: boolean; action?: { label: string; run: () => void }; onClose: () => void }) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (bad || busy || paused) return;
    // Longer messages stay up longer: about 4 s plus a little per word.
    // One with a button (such as Undo) stays the full 12 s, so there is time to press it.
    const ms = action ? 12000 : Math.min(12000, 4000 + text.split(/\s+/).length * 180);
    const t = setTimeout(onClose, ms);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, bad, busy, paused, !!action, onClose]);
  return (
    <div className="toasts" aria-live={bad ? 'assertive' : 'polite'}>
      <div
        className={`toast${bad ? ' bad' : ''}`}
        role={bad ? 'alert' : 'status'}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        {busy ? <span className="spinner" aria-hidden="true" /> : <span className="toast-dot" aria-hidden="true">{bad ? '!' : '✓'}</span>}
        <span className="toast-text">{text}</span>
        {action && <button className="ghost toast-action" onClick={action.run}>{action.label}</button>}
        {!busy && (
          <button className="ghost icon" onClick={onClose} aria-label="Dismiss message" title="Dismiss">
            <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        )}
      </div>
    </div>
  );
}
