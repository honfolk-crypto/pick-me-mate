import { ACHIEVEMENTS, levelFor } from '@pcbuilder/shared';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from './api';
import { AchievementIcon } from './components/AchievementIcon';
import { LevelFan } from './components/LevelFan';
import { MineTabs } from './components/MineTabs';
import { SiteHeader } from './components/SiteHeader';
import { useAchievements } from './lib/achievements';

const GROUPS = [...new Set(ACHIEVEMENTS.map((a) => a.group))];

/** /achievements: your level, how far to the next one, and every achievement with how to earn it. Works without a login. */
export function AchievementsPage() {
  const { progress } = useAchievements();
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  useEffect(() => {
    document.title = 'Achievements · Pick Me Mate';
    api.me().then((r) => setLoggedIn(!!r.user), () => {});
    return () => { document.title = 'Pick Me Mate'; };
  }, []);

  const level = levelFor(Object.keys(progress.earned));
  const count = ACHIEVEMENTS.filter((a) => progress.earned[a.key]).length;
  return (
    <>
      <SiteHeader />
      <main className="page ach-page">
        <MineTabs />
        <section className="card ach-hero">
          <LevelFan level={level.level} size={112} lit />
          <div className="ach-sum">
            <h2>Level {level.level}: {level.name}</h2>
            <span className="hint">{count} of {ACHIEVEMENTS.length} achievements</span>
            <div className="ach-bar" role="progressbar" aria-label="Progress to the next level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level.progress * 100)}>
              <i style={{ width: `${level.progress * 100}%` }} />
            </div>
            <div className="ach-row">
              <b>{level.points} points</b>
              <span>{level.next ? `${level.next.toGo} to Level ${level.next.level}: ${level.next.name}` : 'Top level reached'}</span>
            </div>
          </div>
        </section>
        {loggedIn === false && (
          <p className="ach-login">
            <span>Your progress is kept in this browser. Log in to keep it on your account and to earn the ones for saving and sharing.</span>
            <Link className="btn" to="/login?next=%2Fachievements">Log in</Link>
          </p>
        )}
        {GROUPS.map((g) => (
          <section key={g} aria-label={g}>
            <h3>{g}</h3>
            <ul className="ach-grid">
              {ACHIEVEMENTS.filter((a) => a.group === g).map((a) => {
                const at = progress.earned[a.key];
                return (
                  <li key={a.key} className={at ? 'ach' : 'ach no'} title={at ? `Earned ${new Date(at).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' })}` : undefined}>
                    <AchievementIcon id={a.key} />
                    <div><b>{a.name}</b><span className="ach-state">{at ? `✓ Earned, ${a.points} points` : `${a.points} points`}</span></div>
                    <p>{a.how}</p>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <p className="hint">If you share a build in the gallery with a name on it, your level shows beside the name.</p>
      </main>
    </>
  );
}
