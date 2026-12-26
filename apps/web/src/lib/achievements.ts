import { ACHIEVEMENTS, ACTION_KEYS, buildAchievements, checkCompat, levelFor, type AchievementKey, type BuildData } from '@pcbuilder/shared';
import { useSyncExternalStore } from 'react';
import { api, ApiError, type EarnedAchievement, type User } from '../api';
import { toBuildData, toResolved, type BuilderState } from '../store';

/**
 * Achievements in this browser. Without a login they are kept here only; logging in moves them to the account, where
 * the server works the build ones out again from the builds that earned them.
 */
export interface Progress {
  v: 1;
  /** The account this belongs to, or null while nobody is logged in. */
  user: number | null;
  /** What has been earned, and when (ISO). */
  earned: Partial<Record<AchievementKey, string>>;
  /** The builds that earned something and aren't on an account yet. */
  builds: BuildData[];
}

const KEY = 'pmm-achievements';
const MAX_BUILDS = 8;
const empty = (user: number | null = null): Progress => ({ v: 1, user, earned: {}, builds: [] });

function read(): Progress {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Progress | null;
    if (p?.v === 1 && p.earned && Array.isArray(p.builds)) return p;
  } catch {
    /* Private mode, or something else wrote there: start afresh. */
  }
  return empty();
}

let progress: Progress = typeof localStorage === 'undefined' ? empty() : read();
/** Just earned, waiting to be shown. */
let news: AchievementKey[] = [];
/** Each achievement is announced once per visit, whatever the server says about it later. */
const announced = new Set<AchievementKey>();
/** The level before the news, to tell whether it went up. */
let levelBefore = 1;
const listeners = new Set<() => void>();
let snap = { progress, news, levelBefore };

function change(next: Progress, earned: AchievementKey[] = []) {
  const announce = earned.filter((k) => !announced.has(k));
  announce.forEach((k) => announced.add(k));
  if (announce.length) {
    if (!news.length) levelBefore = levelFor(Object.keys(progress.earned)).level;
    news = [...news, ...announce];
  }
  progress = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    /* Private mode or storage full: progress lasts as long as the page is open. */
  }
  publish();
}
function publish() {
  snap = { progress, news, levelBefore };
  listeners.forEach((f) => f());
}

// Another tab earned something: keep both tabs the same.
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key === KEY) { progress = read(); publish(); } });

const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
const getSnap = () => snap;
export const useAchievements = () => useSyncExternalStore(subscribe, getSnap, getSnap);
export const dismissNews = () => { news = []; publish(); };

const has = (k: AchievementKey) => !!progress.earned[k];
const now = () => new Date().toISOString();
/** The build without the pump screen's picture, which earns nothing and is large. */
const slim = ({ lcd: _lcd, ...b }: BuildData): BuildData => b;

/** Take over what the server says the account has. Only things earned while already logged in here are news. */
function fromServer(userId: number, list: EarnedAchievement[], quiet: boolean) {
  if (progress.user !== userId) return; // logged out, or someone else logged in, while waiting
  const earned = Object.fromEntries(list.map((e) => [e.key, e.at])) as Progress['earned'];
  const fresh = quiet ? [] : list.map((e) => e.key).filter((k) => !has(k) && ACHIEVEMENTS.some((a) => a.key === k));
  change({ v: 1, user: userId, earned, builds: [] }, fresh);
}

/** Send what was just earned to the account. If that fails, it stays here and goes with the next one. */
async function send(userId: number, quiet: boolean) {
  const actions = ACTION_KEYS.filter(has);
  const sent = progress;
  try {
    const r = sent.builds.length || actions.length ? await api.keepAchievements(actions, sent.builds) : await api.myAchievements();
    // Something was earned while this was on its way: send again so it isn't lost.
    if (progress !== sent && progress.user === userId) return void (await send(userId, quiet));
    fromServer(userId, r.earned, quiet);
  } catch (e) {
    // Offline or busy: try again next time. A build the server can't read never will be, so let it go.
    if (e instanceof ApiError && e.status === 400 && progress === sent) change({ ...progress, builds: [] });
  }
}

/** Who is logged in, as soon as a page knows. Moves progress made without a login onto the account. */
export function achievementsFor(user: User | null): void {
  if (!user) {
    // Logged out: the account keeps its own progress, and the next person starts clean.
    if (progress.user != null) change(empty());
    return;
  }
  const same = progress.user === user.id;
  if (!same) change(progress.user == null ? { ...progress, user: user.id } : empty(user.id));
  void send(user.id, !same);
}

/** Look again after saving or sharing, which the server counts. */
export function refreshAchievements(): void {
  if (progress.user != null) void send(progress.user, false);
}

function earn(keys: AchievementKey[], build?: BuildData) {
  const fresh = keys.filter((k) => !has(k));
  if (!fresh.length) return;
  const at = now();
  change(
    {
      ...progress,
      earned: { ...progress.earned, ...Object.fromEntries(fresh.map((k) => [k, at])) },
      builds: build ? [...progress.builds, slim(build)].slice(-MAX_BUILDS) : progress.builds,
    },
    fresh,
  );
  if (progress.user != null) void send(progress.user, false);
}

/** Something done on screen that leaves nothing in the build to check. */
export const earnAction = (key: 'fix' | 'turn') => earn([key]);

const resolve = (s: BuilderState) => toResolved(s.parts, s.radPos, s.extra, s.gpuMount, s.gpuKit);

/** True when one part was swapped for another and that cleared the last fit problem. Taking parts out doesn't count. */
export function fixedAProblem(was: BuilderState, is: BuilderState): boolean {
  const cats = [...new Set([...Object.keys(was.parts), ...Object.keys(is.parts)])] as (keyof BuilderState['parts'])[];
  const changed = cats.filter((k) => was.parts[k]?.slug !== is.parts[k]?.slug);
  if (changed.length !== 1 || !was.parts[changed[0]!] || !is.parts[changed[0]!]) return false;
  return checkCompat(resolve(was)).length > 0 && checkCompat(resolve(is)).length === 0;
}

/** Look at the build after a change made by the person (not one just opened). */
export function lookAtBuild(was: BuilderState, is: BuilderState): void {
  if (!has('fix') && fixedAProblem(was, is)) earnAction('fix');
  earn(buildAchievements(resolve(is), is.fans), toBuildData(is));
}
