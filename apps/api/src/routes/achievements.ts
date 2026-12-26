import { ACHIEVEMENT_KEYS } from '@pcbuilder/shared';
import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import type { AppDeps } from '../app';
import { award, listEarned } from '../achievements';
import { HttpError } from '../errors';
import { buildDataSchema } from './builds';

const syncBody = z.object({
  /** Things done on screen, such as turning the build right round. Only these are taken on trust. */
  actions: z.array(z.enum(ACHIEVEMENT_KEYS)).max(ACHIEVEMENT_KEYS.length).default([]),
  /** Builds that earned something in the browser. They are checked again here. */
  builds: z.array(buildDataSchema).max(8).default([]),
});

export const achievementRoutes: FastifyPluginAsync<AppDeps> = async (app, { db }) => {
  app.get('/api/me/achievements', async (req) => {
    if (!req.userId) throw new HttpError(401, 'Log in to see your achievements');
    // The first look counts the builds saved before achievements existed.
    if (!(await listEarned(db, req.userId)).length) {
      const rows = await db.query('select data from builds where user_id = $1 order by updated_at desc limit 50', [req.userId]);
      return { earned: await award(db, req.userId, { builds: rows.map((r) => r.data) }) };
    }
    return { earned: await award(db, req.userId) };
  });

  app.post('/api/me/achievements', { config: { rateLimit: { max: 30, timeWindow: '1 minute' } } }, async (req) => {
    if (!req.userId) throw new HttpError(401, 'Log in to keep your achievements');
    return { earned: await award(db, req.userId, syncBody.parse(req.body)) };
  });
};
