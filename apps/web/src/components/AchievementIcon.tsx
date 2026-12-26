import type { AchievementKey } from '@pcbuilder/shared';

const PATHS: Record<AchievementKey, string> = {
  save: 'M5 3h11l4 4v14H5zM8 3v5h7V3M8 21v-7h8v7',
  full: 'M5 3h14v18H5zM9 7h6M9 11h6M9 17h.01',
  fit: 'M4 12.5l5 5L20 6.5',
  fix: 'M14.5 6.5a4.5 4.5 0 0 1 5.8-1.3l-3 3 1.5 1.5 3-3a4.5 4.5 0 0 1-6 5.6L8 20l-4-4 7.7-7.8a4.5 4.5 0 0 1 2.8-1.7z',
  turn: 'M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5',
  light: 'M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  air: 'M3 8h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 18h7',
  water: 'M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z',
  small: 'M7 9h10v11H7zM12 2v4M10 4.5l2 2 2-2',
  three: 'M3 8h5v12H3zM10 4h5v16h-5zM17 10h4v10h-4z',
  share: 'M4 12v8h16v-8M16 6l-4-4-4 4M12 2v14',
  like: 'M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z',
};

export function AchievementIcon({ id }: { id: AchievementKey }) {
  return <span className="ach-ico"><svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[id]} /></svg></span>;
}
