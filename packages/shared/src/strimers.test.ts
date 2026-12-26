import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fitStrimers, strimerBill, STRIMERS, strimersFor, type StrimerChoice } from './index';

const lit = (model: string): StrimerChoice => ({ model, rgb: 'static', glow: '#ff2020', clip: 'White' });

describe('Strimers', () => {
  it('have their own id, part number, picture and store page', () => {
    expect(new Set(STRIMERS.map((s) => s.id)).size).toBe(STRIMERS.length);
    expect(new Set(STRIMERS.map((s) => s.mpn)).size).toBe(STRIMERS.length);
    for (const s of STRIMERS) {
      if (s.image) expect(existsSync(new URL(`../../../apps/web/public${s.image}`, import.meta.url)), s.id).toBe(true);
      if (s.price) expect(s.price.url).toMatch(/^https:\/\/www\.ple\.com\.au\/products\/\d+\//);
    }
  });

  it('are offered only where they plug in', () => {
    expect(strimersFor('gpu', { board: true, gpu: '3x8' }).map((s) => s.id)).toEqual(['wireless-gpu-3x8', 'plus-v2-3x8']);
    expect(strimersFor('gpu', { board: true, gpu: null })).toEqual([]);
    expect(strimersFor('board', { board: false, gpu: '16pin' })).toEqual([]);
  });

  it('follow a new card to the same line with the right plug, keeping their lights', () => {
    const s = { board: lit('wireless-24'), gpu: lit('wireless-16-12') };
    expect(fitStrimers(s, { board: true, gpu: '3x8' }).gpu).toEqual({ ...lit('wireless-gpu-3x8') });
    expect(fitStrimers(s, { board: true, gpu: '2x8' }).gpu!.model).toBe('wireless-gpu-2x8');
    expect(fitStrimers(s, { board: true, gpu: null })).toEqual({ board: s.board });
    expect(fitStrimers(s, { board: false, gpu: '16pin' })).toEqual({ gpu: s.gpu });
    expect(fitStrimers({ gpu: lit('no-such') }, { board: true, gpu: '16pin' })).toEqual({});
  });

  it('add up only prices a store gave', () => {
    const bill = strimerBill({ board: lit('wireless-24'), gpu: lit('plus-v2-16-8') });
    expect(bill).toMatchObject({ cents: 11600, priced: 1, unpriced: 1 });
    expect(strimerBill(undefined).cents).toBe(0);
  });
});
