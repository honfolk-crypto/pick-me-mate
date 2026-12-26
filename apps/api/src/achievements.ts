import { ACTION_KEYS, buildAchievements, CASES_WANTED, LIKES_WANTED, withCurrentParts, type AchievementKey, type BuildData } from '@pcbuilder/shared';
import type { Db } from './db';
import { HttpError } from './errors';
import { resolveBuild } from './routes/compat';

export interface Earned { key: AchievementKey; at: string }

/** What a build earns, or nothing if it names a part that isn't in the catalogue. */
export async function earnedByBuild(db: Db, raw: BuildData): Promise<AchievementKey[]> {
  const data = withCurrentParts(raw);
  try {
    const b = await resolveBuild(db, data.parts, data.radPos, data.extraStor);
    return buildAchievements({ ...b, gpuMount: data.gpuMount ?? null, gpuKit: data.gpuKit ?? null }, data.fans ?? {});
  } catch (e) {
    if (e instanceof HttpError) return [];
    throw e;
  }
}

/** What the account has earned by saving, sharing and being liked. */
async function earnedByAccount(db: Db, userId: number): Promise<AchievementKey[]> {
  const r = (
    await db.query<{ builds: number; cases: number; shared: boolean; likes: number }>(
      `select count(*)::int as builds,
              count(distinct b.data->'parts'->>'case')::int as cases,
              coalesce(bool_or(b.is_public), false) as shared,
              coalesce(max((select count(*) from build_likes l where l.build_id = b.id and b.is_public and l.user_id <> b.user_id)), 0)::int as likes
         from builds b where b.user_id = $1`,
      [userId],
    )
  )[0]!;
  const out: AchievementKey[] = [];
  if (r.builds > 0) out.push('save');
  if (r.cases >= CASES_WANTED) out.push('three');
  if (r.shared) out.push('share');
  if (r.likes >= LIKES_WANTED) out.push('like');
  return out;
}

export async function listEarned(db: Db, userId: number): Promise<Earned[]> {
  const rows = await db.query<{ key: AchievementKey; earned_at: Date }>('select key, earned_at from user_achievements where user_id = $1 order by earned_at, key', [userId]);
  return rows.map((r) => ({ key: r.key, at: new Date(r.earned_at).toISOString() }));
}

/** Work out what the account has earned, from what it has saved plus any builds given here, and keep it. */
export async function award(db: Db, userId: number, from: { builds?: BuildData[]; actions?: AchievementKey[] } = {}): Promise<Earned[]> {
  const keys = new Set<AchievementKey>(await earnedByAccount(db, userId));
  for (const k of from.actions ?? []) if (ACTION_KEYS.includes(k)) keys.add(k);
  for (const b of from.builds ?? []) for (const k of await earnedByBuild(db, b)) keys.add(k);
  if (keys.size) {
    // A login cookie can outlive its account, so only add rows for an account that is still there.
    await db.query(
      `insert into user_achievements (user_id, key) select u.id, k from users u, unnest($2::text[]) k where u.id = $1 on conflict do nothing`,
      [userId, [...keys]],
    );
  }
  return listEarned(db, userId);
}

/** The same, for use after a save, share or like: a hiccup here must never fail the thing the person asked for. */
export async function awardQuietly(db: Db, userId: number | null | undefined, builds: BuildData[] = [], log?: { error: (e: unknown) => void }): Promise<void> {
  if (!userId) return;
  try {
    await award(db, userId, { builds });
  } catch (e) {
    log?.error(e);
  }
}
