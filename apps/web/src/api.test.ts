import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './api';

describe('the parts of a category', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([0, 499, 500, 553, 1201])('are all fetched when there are %i', async (total) => {
    const all = Array.from({ length: total }, (_, id) => ({ id }));
    const calls: string[] = [];
    vi.stubGlobal('fetch', async (path: string) => {
      calls.push(path);
      const q = new URL(path, 'http://x').searchParams;
      const [from, n] = [Number(q.get('offset')), Number(q.get('limit'))];
      expect(n).toBeLessThanOrEqual(500);
      return new Response(JSON.stringify({ items: all.slice(from, from + n), total }));
    });
    const got = await api.parts('case');
    expect(got.items).toEqual(all);
    expect(calls).toHaveLength(Math.max(1, Math.ceil(total / 500)));
  });
});
