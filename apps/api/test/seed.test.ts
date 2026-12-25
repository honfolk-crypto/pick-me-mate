import { expect, it } from 'vitest';
import { seedDatabase } from '../src/seed';
import { createTestDb } from './helpers';

it('forgets an old Wikimedia picture when the catalogue has none, but keeps other saved pictures', async () => {
  const db = await createTestDb();
  const image = async (slug: string) => (await db.query('select image from parts where slug = $1', [slug]))[0].image;
  const [old, own] = ['gpu-sapphire-pulse-radeon-rx-9070-xt', 'gpu-sapphire-pulse-radeon-rx-9070'];
  await db.query('update parts set image = $1 where slug = $2', ['/parts/commons/sapphire-pulse-rx-9070-xt.webp', old]);
  await db.query('update parts set image = $1 where slug = $2', ['/parts/own-photo.webp', own]);
  await seedDatabase(db);
  expect(await image(old)).toBeNull();
  expect(await image(own)).toBe('/parts/own-photo.webp');
  await db.close();
}, 60_000);
