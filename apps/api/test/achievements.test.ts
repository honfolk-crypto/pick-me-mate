import type { FastifyInstance } from 'fastify';
import { PRESET_BUILDS } from '@pcbuilder/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Db } from '../src/db';
import { createTestApp, sessionCookie, signUp } from './helpers';

let app: FastifyInstance;
let db: Db;
const who: string[] = [];
beforeAll(async () => {
  ({ app, db } = await createTestApp());
  // Straight into the table for the extra people who only like things: signing up is rate limited.
  for (const n of ['alice', 'bobby']) who.push(sessionCookie(await app.inject({ method: 'POST', url: '/api/auth/register', payload: signUp(`${n}@example.com`, 'correct horse') })));
}, 60_000);
afterAll(async () => { await app.close(); await db.close(); });

const slot = { on: true, color: 'Black', rgb: 'none', glow: '#00e5ff' };
const fans = { front: { size: 120, dir: 'in', slots: [slot] }, rear: { size: 120, dir: 'out', slots: [slot] } };
const parts = { ...PRESET_BUILDS[0]!.parts, mon: null };
const good = { parts, radPos: null, fans };
const call = async (method: 'GET' | 'POST' | 'PUT' | 'DELETE', url: string, cookie?: string, payload?: object) => {
  const res = await app.inject({ method, url, payload, headers: cookie ? { cookie } : {} });
  return { status: res.statusCode, body: JSON.parse(res.body) };
};
const mine = async (cookie: string) => (await call('GET', '/api/me/achievements', cookie)).body.earned.map((e: { key: string }) => e.key).sort();

describe('achievements', () => {
  let slug: string;

  it('needs a login', async () => {
    expect((await call('GET', '/api/me/achievements')).status).toBe(401);
    expect((await call('POST', '/api/me/achievements', undefined, { actions: ['turn'] })).status).toBe(401);
    expect(await mine(who[0]!)).toEqual([]);
  });

  it('takes the browser\'s word only for things done on screen', async () => {
    const r = await call('POST', '/api/me/achievements', who[1]!, { actions: ['turn', 'like', 'small'], builds: [] });
    expect(r.body.earned.map((e: { key: string }) => e.key)).toEqual(['turn']);
    expect((await call('POST', '/api/me/achievements', who[1]!, { actions: ['nope'] })).status).toBe(400);
  });

  it('works out again what a build from before logging in earned, and keeps no copy of it', async () => {
    const r = await call('POST', '/api/me/achievements', who[1]!, { builds: [good, { ...good, parts: { case: 'case-not-real' } }] });
    expect(r.body.earned.map((e: { key: string }) => e.key).sort()).toEqual(['air', 'fit', 'full', 'turn']);
    expect((await call('GET', '/api/me/builds', who[1]!)).body.builds).toEqual([]);
  });

  it('awards on saving and sharing, and keeps them after the build is deleted', async () => {
    slug = (await call('POST', '/api/builds', who[0]!, { name: 'Mine', data: good })).body.slug;
    expect(await mine(who[0]!)).toEqual(['air', 'fit', 'full', 'save']);
    const extra = (await call('POST', '/api/builds', who[0]!, { name: 'Spare', data: good })).body.slug;
    await call('DELETE', `/api/builds/${extra}`, who[0]!);
    expect(await mine(who[0]!)).toContain('save');
  });

  it('shows the level beside the name on shared builds only', async () => {
    const share = (author?: string) => call('PUT', `/api/builds/${slug}/share`, who[0]!, { public: true, author });
    expect((await call('GET', `/api/builds/${slug}`)).body.share.level).toBeNull();
    // 10 + 20 + 20 + 20 + 20 for sharing = 90 points.
    expect((await share('Alice')).body.share.level).toBe(3);
    expect((await call('GET', '/api/gallery')).body.items[0].share.level).toBe(3);
    expect((await share()).body.share.level).toBeNull();
    expect(JSON.stringify((await call('GET', '/api/gallery')).body)).not.toContain('achievements');
  });

  it('counts likes from other people, not the owner', async () => {
    await call('POST', `/api/builds/${slug}/like`, who[0]!);
    await db.query(`insert into users (email, password_hash) select 'fan' || n || '@example.com', 'x' from generate_series(1, 4) n`);
    await db.query(`insert into build_likes (build_id, user_id) select b.id, u.id from builds b, users u where b.slug = $1 and u.email like 'fan%'`, [slug]);
    expect(await mine(who[0]!)).not.toContain('like');
    await call('POST', `/api/builds/${slug}/like`, who[1]!);
    expect(await mine(who[0]!)).toContain('like');
  });

  it('counts builds saved before achievements existed on the first look', async () => {
    await db.query('delete from user_achievements');
    expect(await mine(who[0]!)).toEqual(['air', 'fit', 'full', 'like', 'save', 'share']);
  });

  it('goes when the account goes', async () => {
    await db.query(`delete from users where email = 'alice@example.com'`);
    expect(await db.query('select 1 from user_achievements a left join users u on u.id = a.user_id where u.id is null')).toEqual([]);
  });
});
