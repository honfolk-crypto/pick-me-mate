import { ACHIEVEMENTS, levelFor } from '@pcbuilder/shared';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dismissNews, useAchievements } from '../lib/achievements';
import { AchievementIcon } from './AchievementIcon';

/** The "Achievement earned" message, on every page. Several earned at once share one message. */
export function AchievementNews() {
  const { progress, news, levelBefore } = useAchievements();
  const navigate = useNavigate();
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!news.length || paused) return;
    const t = setTimeout(dismissNews, 9000);
    return () => clearTimeout(t);
  }, [news, paused]);

  const got = ACHIEVEMENTS.filter((a) => news.includes(a.key));
  const level = levelFor(Object.keys(progress.earned));
  const points = got.reduce((t, a) => t + a.points, 0);
  return (
    <div className="toasts ach-news" aria-live="polite">
      {got.length > 0 && (
        <div className="toast" role="status" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
          <AchievementIcon id={got[0]!.key} />
          <span className="toast-text">
            <b>{got.length === 1 ? 'Achievement' : `${got.length} achievements`} earned: {got.map((a) => a.name).join(', ')}</b>
            <small>{points} points. {level.level > levelBefore ? `You're now Level ${level.level}: ${level.name}.` : level.next ? `${level.next.toGo} to Level ${level.next.level}.` : ''}</small>
          </span>
          <button className="ghost toast-action" onClick={() => { setPaused(false); dismissNews(); navigate('/achievements'); }}>See all</button>
          <button className="ghost icon" onClick={() => { setPaused(false); dismissNews(); }} aria-label="Dismiss message" title="Dismiss">
            <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}
