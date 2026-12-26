-- Achievements: which ones each account has earned, and when. Once earned, an achievement stays, even if the build is
-- deleted later. Levels are worked out from these (packages/shared/src/achievements.ts), so they aren't stored.
create table user_achievements (
  user_id integer not null references users(id) on delete cascade,
  key text not null,
  earned_at timestamptz not null default now(),
  primary key (user_id, key)
);
