import { levelFor } from '@pcbuilder/shared';
import { Link } from 'react-router-dom';
import { useAchievements } from '../lib/achievements';
import { LevelFan } from './LevelFan';

/** The header button with your level, which opens the achievements page. */
export function LevelChip({ className = '' }: { className?: string }) {
  const { progress } = useAchievements();
  const { level } = levelFor(Object.keys(progress.earned));
  return <Link className={`btn lvchip ${className}`} to="/achievements" title="Your level and achievements"><LevelFan level={level} size={22} />Level {level}</Link>;
}
