import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { specSchemas } from '../src/routes/admin';

const parts: { slug: string; category: keyof typeof specSchemas; specs: unknown }[] = JSON.parse(
  readFileSync(new URL('../../../packages/shared/data/parts.json', import.meta.url), 'utf8'),
);

/** Where a field of `a` is missing from `b`, at any depth. */
function dropped(a: unknown, b: unknown, at = ''): string[] {
  if (a === null || typeof a !== 'object') return [];
  return Object.entries(a).flatMap(([k, v]) => {
    const to = (b as Record<string, unknown>)[k];
    return to === undefined ? [`${at}${k}`] : dropped(v, to, `${at}${k}.`);
  });
}

describe('admin part specs', () => {
  it('accepts every part in parts.json without dropping any field', () => {
    const bad: string[] = [];
    for (const p of parts) {
      const r = specSchemas[p.category].safeParse(p.specs);
      if (!r.success) bad.push(`${p.slug}: ${r.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
      else for (const field of dropped(p.specs, r.data)) bad.push(`${p.slug}: ${field} dropped`);
    }
    expect(bad).toEqual([]);
  });
});
