import type { KeyboardEvent } from 'react';

export type TabId = 'parts' | 'fans' | 'cables' | 'fit' | 'power';
export interface PanelTab { id: TabId; label: string; badge?: string; tone?: 'ok' | 'warn' | 'bad' }

/** The tabs of the panel beside the 3D view. On phones they sit along the bottom of the screen (styles.css). */
export function PanelTabs({ tabs, active, onOpen }: { tabs: PanelTab[]; active: TabId; onOpen: (id: TabId) => void }) {
  const move = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = tabs[(tabs.findIndex((t) => t.id === active) + step + tabs.length) % tabs.length]!;
    onOpen(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };
  return (
    <div className="panel-tabs" role="tablist" aria-label="Build" onKeyDown={move}>
      {tabs.map((t) => (
        <button key={t.id} id={`tab-${t.id}`} role="tab" aria-selected={t.id === active} aria-controls="panel-body" tabIndex={t.id === active ? 0 : -1} onClick={() => onOpen(t.id)}>
          {t.label}
          {t.badge && <span className={`badge ${t.tone ?? ''}`}>{t.badge}</span>}
        </button>
      ))}
    </div>
  );
}
