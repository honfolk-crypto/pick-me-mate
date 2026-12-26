import { levelFor } from '@pcbuilder/shared';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { User } from '../api';
import { useAchievements } from '../lib/achievements';
import { LevelFan } from './LevelFan';
import { Menu } from './Menu';

/** Your picture in a circle, or your initial until you add one. */
export function Avatar({ user, size }: { user: User; size: number }) {
  const style = { width: size, height: size, fontSize: size * 0.45 };
  return user.photo ? (
    <img className="avatar" style={style} src={`/api/auth/photo?v=${user.id}-${encodeURIComponent(user.photo)}`} alt="" />
  ) : (
    <span className="avatar" style={style} aria-hidden="true">{(user.username ?? user.email)[0]!.toUpperCase()}</span>
  );
}

/** Your picture and name, with your level under the name. */
export function Profile({ user, size = 34 }: { user: User; size?: number }) {
  const { progress } = useAchievements();
  const { level } = levelFor(Object.keys(progress.earned));
  return (
    <span className="profile">
      <Avatar user={user} size={size} />
      <span className="profile-text"><b>{user.username ?? user.email}</b><small><LevelFan level={level} size={14} />Level {level}</small></span>
    </span>
  );
}

/** The top right corner once you're logged in: your picture, name and level, opening your menu. */
export function ProfileMenu({ user, children, className = '' }: { user: User; children: ReactNode; className?: string }) {
  return <Menu label="Account" className={`profile-menu ${className}`} icon={<Profile user={user} />}>{children}</Menu>;
}

const Icon = ({ d }: { d: string }) => <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const GEAR = 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z';

/** Your pages and the log out button, the same in every header. */
export function AccountLinks({ onLogout, achievements = true }: { onLogout: () => void; achievements?: boolean }) {
  return (
    <>
      <Link className="btn menu-link" to="/my-builds"><Icon d="M4 4h16v16H4zM4 9h16M9 4v16" />My builds</Link>
      {achievements && <Link className="btn menu-link" to="/achievements"><Icon d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3" />Achievements</Link>}
      <Link className="btn menu-link" to="/account"><Icon d={GEAR} />Account settings</Link>
      <button onClick={onLogout}><Icon d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3" />Log out</button>
    </>
  );
}
