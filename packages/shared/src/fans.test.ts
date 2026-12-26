import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { applyRadiatorFans, buildFanState, fanBill, fanCount, fanPriceCents, fanTotalCents, fillPack, presetFanState, rowBlocked, setZoneSize, stockReverse, zoneReverse, type CaseSpecs, type CoolSpecs, type FanProduct, type Part } from './index';

const parts: Part<any>[] = JSON.parse(readFileSync(new URL('../data/parts.json', import.meta.url), 'utf8'));
const verified = parts.find((p) => p.category === 'case' && p.specs.sv === 1 && p.specs.stock.length > 0) as Part<CaseSpecs>;
const aio = parts.find((p) => p.category === 'cool' && p.type === 'AIO' && p.specs.r === 360) as Part<CoolSpecs>;

describe('fan pricing', () => {
  it("doesn't charge for the fans that come with the case", () => {
    const s = presetFanState(verified.specs, 'starter');
    expect(fanTotalCents(s, verified.specs)).toBe(0);
    expect(fanTotalCents(s)).toBeGreaterThan(0);
  });
  it('charges for fans added beyond the ones in the box', () => {
    const c = verified.specs;
    const s = presetFanState(c, 'airflow');
    const all = fanTotalCents(s);
    const paid = fanTotalCents(s, c);
    expect(paid).toBeLessThan(all);
    expect(paid).toBeGreaterThanOrEqual(0);
  });
  it("doesn't charge for the fans that ship with an AIO", () => {
    const c = parts.find((p) => p.category === 'case' && p.specs.zones.some((z: any) => z.id === 'top' && z.opts['120'] >= 3))!.specs as CaseSpecs;
    let s = presetFanState(c, 'silent');
    s = { ...s, top: { ...s.top!, slots: s.top!.slots.map((f) => ({ ...f, on: false })) } };
    const before = fanTotalCents(s, c);
    s = applyRadiatorFans(c, s, aio, 'top');
    expect(fanTotalCents(s, c, aio, 'top')).toBe(before);
    expect(fanTotalCents(s, c)).toBe(before + 3 * fanPriceCents(s.top!.slots[0]!));
  });
});

describe('fan products and packs', () => {
  const lancool = parts.find((p) => p.slug === 'case-lian-li-lancool-216') as Part<CaseSpecs>;
  const fan = (slug: string) => parts.find((p) => p.slug === slug)! as unknown as FanProduct;
  const pack3 = fan('fan-arctic-p12-pro-reverse-3-pack');
  const single = fan('fan-noctua-nf-a12x25-g2-pwm');
  const pack2 = fan('fan-noctua-nf-a14x25-g2-pwm-sx2-pp-2-pack');
  const lookup = (slug: string) => fan(slug);
  const empty = () => {
    const s = buildFanState(lancool.specs);
    for (const id of Object.keys(s)) s[id] = { ...s[id]!, slots: s[id]!.slots.map((f) => ({ ...f, on: false })) };
    return s;
  };

  it('marks the reverse-blade fans in the catalogue', () => {
    const rev = parts.filter((p) => p.category === 'fan' && p.specs.rev === 1).map((p) => p.slug);
    expect(rev).toContain('fan-arctic-p12-pro-reverse');
    expect(rev).toContain('fan-arctic-p12-pro-reverse-3-pack');
    expect(rev).toContain('fan-lian-li-uni-fan-sl-inf-120-reverse-blade');
    expect(single.specs.rev).toBeUndefined();
  });

  it('a 3-pack fills three fan spots and counts as three fans in one box', () => {
    let s = empty();
    const at120 = Object.keys(s).filter((id) => s[id]!.size === 120);
    s = fillPack(s, pack3.slug, 3, { c: lancool.specs, caseFan: pack3 });
    expect(fanCount(s)).toBe(3);
    const bill = fanBill(s, { c: lancool.specs, caseFan: pack3 });
    expect(bill.lines).toEqual([expect.objectContaining({ slug: pack3.slug, fans: 3, perPack: 3, packs: 1, spare: 0 })]);
    expect(at120.length).toBeGreaterThan(0);
  });

  it('a fourth fan of a 3-pack model takes a second box, with two spare', () => {
    let s = fillPack(empty(), pack3.slug, 4, { c: lancool.specs, caseFan: pack3 });
    const l = fanBill(s, { c: lancool.specs, caseFan: pack3 }).lines[0]!;
    expect([l.fans, l.packs, l.spare]).toEqual([4, 2, 2]);
    s = fillPack(s, pack3.slug, 4, { c: lancool.specs, caseFan: pack3 });
    expect(fanCount(s)).toBe(4);
  });

  it('lets each position use its own fan model, counted and boxed separately', () => {
    let s = empty();
    const ids = Object.keys(s);
    const a = ids.find((id) => s[id]!.size === 120 || lancool.specs.zones.find((z) => z.id === id)!.opts['120'])!;
    const b = ids.find((id) => id !== a && lancool.specs.zones.find((z) => z.id === id)!.opts['140'])!;
    s = setZoneSize(lancool.specs, s, a, 120);
    s = setZoneSize(lancool.specs, s, b, 140);
    s = { ...s, [a]: { ...s[a]!, model: single.slug, slots: s[a]!.slots.map((f, i) => ({ ...f, on: i < 2 })) } };
    s = { ...s, [b]: { ...s[b]!, model: pack2.slug, slots: s[b]!.slots.map((f, i) => ({ ...f, on: i < 1 })) } };
    const bill = fanBill(s, { c: lancool.specs, lookup });
    const by = Object.fromEntries(bill.lines.map((l) => [l.slug, l]));
    expect(by[single.slug]).toMatchObject({ fans: 2, packs: 2, spare: 0 });
    expect(by[pack2.slug]).toMatchObject({ fans: 1, packs: 1, spare: 1 });
    expect(bill.plain.fans).toBe(0);
  });

  it('fans with no model picked are plain fans at the sample price', () => {
    let s = empty();
    const id = Object.keys(s)[0]!;
    s = { ...s, [id]: { ...s[id]!, model: 'none', slots: s[id]!.slots.map((f, i) => ({ ...f, on: i === 0 })) } };
    const bill = fanBill(s, { c: lancool.specs, caseFan: pack3, lookup });
    expect(bill.plain).toEqual({ fans: 1, cents: fanPriceCents(s[id]!.slots[0]!) });
  });

  it('charges for a fan picked to replace the ones that come with the case', () => {
    const c = lancool.specs;
    const s = presetFanState(c, 'starter');
    const [id, n, size] = c.stock.find(([, , mm]) => mm === 120 || mm === 140)!;
    const pick: FanProduct = { slug: 'fan-test-pick', specs: { size, n: 1 } };
    const find = (slug: string) => (slug === pick.slug ? pick : undefined);
    const before = fanBill(s, { c, lookup: find });
    expect(before.lines).toEqual([]);
    expect(before.freeIn[id]).toBe(n);
    const after = fanBill({ ...s, [id]: { ...s[id]!, model: pick.slug } }, { c, lookup: find });
    expect(after.lines).toEqual([expect.objectContaining({ slug: pick.slug, fans: n, packs: n })]);
    expect(after.free).toBe(before.free - n);
    expect(after.freeIn[id]).toBeUndefined();
  });

  it('says whether included fans come with the case or the cooler', () => {
    const s = applyRadiatorFans(lancool.specs, presetFanState(lancool.specs, 'starter'), aio, 'top');
    const bill = fanBill(s, { c: lancool.specs, cooler: aio, radPos: 'top' });
    expect(bill.freeFrom.cooler).toBe(3);
    expect(bill.freeFrom.case + bill.freeFrom.cooler).toBe(bill.free);
  });

  it('knows which positions use reverse-blade fans', () => {
    const z = buildFanState(lancool.specs);
    const id = Object.keys(z).find((k) => z[k]!.size === 120)!;
    expect(zoneReverse(z[id]!, pack3, lookup)).toBe(true);
    expect(zoneReverse(z[id]!, single, lookup)).toBe(false);
    expect(zoneReverse({ ...z[id]!, model: 'fan-lian-li-uni-fan-sl-inf-120-reverse-blade' }, single, lookup)).toBe(true);
    expect(zoneReverse({ ...z[id]!, model: 'none' }, pack3, lookup)).toBe(false);
  });
});

describe("the case's own reverse-blade fans", () => {
  it('are turned round until another fan is picked, and only name positions that hold included fans', () => {
    const flow = parts.find((p) => p.slug === 'case-lian-li-o11-dynamic-mini-v2-flow') as Part<CaseSpecs>;
    const s = presetFanState(flow.specs, 'starter');
    expect(stockReverse(flow.specs, 'side', s.side!)).toBe(true);
    expect(stockReverse(flow.specs, 'side', { ...s.side!, model: 'none' })).toBe(false);
    expect(stockReverse(flow.specs, 'side', { ...s.side!, model: 'fan-corsair-rs120' })).toBe(false);
    expect(stockReverse(flow.specs, 'top', s.top!)).toBe(false);
    for (const p of parts.filter((x) => x.specs.rs)) for (const id of p.specs.rs) expect(p.specs.stock.map((x: [string]) => x[0]), p.slug).toContain(id);
  });
});

describe('second row of fans (Corsair 9000D)', () => {
  const c = parts.find((p) => p.slug === 'case-corsair-9000d-rgb-airflow')!.specs as CaseSpecs;
  const row = c.zones.find((z) => z.row2 === 'front')!;
  it('has room only beside 120 mm fans', () => {
    const show = presetFanState(c, 'show');
    expect(rowBlocked(row, show)).toBe(false);
    expect(show[row.id]!.slots.every((f) => f.on)).toBe(true);
    expect(rowBlocked(row, setZoneSize(c, show, 'front', 140))).toBe(true);
  });
  it('stays empty when a quick setup puts 140 mm fans in the first row', () => {
    const s = presetFanState(c, 'airflow');
    expect(s.front!.size).toBe(140);
    expect(s[row.id]!.slots.some((f) => f.on)).toBe(false);
  });
});
