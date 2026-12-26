/**
 * What the views draw for a build: worked out here so the builder and the pictures on My builds always agree.
 * Used by the main page, so nothing here may import three.js.
 */
import { stockReverse, zoneFanSlug, zoneReverse, type CoolSpecs, type FanSpecs, type FanState, type GpuSpecs, type MoboSpecs, type PartDto, type PsuSpecs, type RamSpecs, type StorSpecs } from '@pcbuilder/shared';
import { caseOf, typed, type BuilderState } from '../store';
import { asFan } from './fanCatalog';
import { aioFanColours } from './pumpLookList';
import type { SceneInput } from './renderSvg';

type Fans = Pick<BuilderState, 'parts' | 'fans' | 'radPos'>;
type Catalog = Map<string, PartDto>;

/** The fan product at a position, if one is picked. */
const fanPart = (s: Fans, id: string, cat: Catalog): PartDto | null => {
  const slug = zoneFanSlug(s.fans[id]!, asFan(s.parts.fan));
  return (slug ? (slug === s.parts.fan?.slug ? s.parts.fan : cat.get(slug)) : null) ?? null;
};

/** Positions whose fans are reverse-blade, so both views turn them round (air still flows the way the position is set). */
export function reverseZones(s: Fans, cat: Catalog): Record<string, boolean> {
  const c = caseOf(s);
  const own = asFan(s.parts.fan);
  const out: Record<string, boolean> = {};
  for (const [id, zs] of Object.entries(s.fans)) if (zoneReverse(zs, own, (slug) => asFan(cat.get(slug)) ?? undefined) || stockReverse(c?.specs, id, zs, own)) out[id] = true;
  return out;
}

/**
 * The fans in the colours they are drawn in. A position with a fan model picked takes its colour from that model: one of
 * the colours it is sold in (the fan editor's colour choice), else the one its name gives.
 */
export function colouredFans(s: Fans, cat: Catalog): FanState {
  const out: FanState = {};
  for (const [id, zs] of Object.entries(s.fans)) {
    const part = fanPart(s, id, cat);
    const sold = part ? (part.specs as unknown as FanSpecs).col : undefined;
    const named = part ? (/white/i.test(part.name) ? 'White' : 'Black') : null;
    out[id] = part ? { ...zs, slots: zs.slots.map((f) => ({ ...f, color: sold?.length ? (sold.includes(f.color) ? f.color : sold[0]!) : named! })) } : zs;
  }
  return aioFanColours(out, typed<CoolSpecs>(s.parts.cool), s.radPos);
}

/**
 * Frame thickness of each position's fan model when it isn't 25 mm (TL and Air Fusion 28, Phanteks T30 and D30 30), so
 * the 3D view draws them at their real size.
 */
export function fanThickness(s: Fans, cat: Catalog): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [id, zs] of Object.entries(s.fans)) {
    const sp = fanPart(s, id, cat)?.specs as unknown as FanSpecs | undefined;
    if (sp?.t && sp.size === zs.size) out[id] = sp.t;
  }
  return out;
}

/** The scene for a build, from its state and the three fan workings above. */
export function sceneFrom(s: BuilderState, fans: Pick<SceneInput, 'fans' | 'reverse' | 'thick'>): SceneInput {
  const p = s.parts;
  return {
    case: caseOf(s),
    mobo: typed<MoboSpecs>(p.mobo),
    cpu: p.cpu ?? null,
    cool: typed<CoolSpecs>(p.cool),
    ram: typed<RamSpecs>(p.ram),
    gpu: typed<GpuSpecs>(p.gpu),
    stor: typed<StorSpecs>(p.stor),
    psu: typed<PsuSpecs>(p.psu),
    fan: p.fan ?? null,
    radPos: s.radPos,
    radTubes: s.radTubes,
    gpuMount: s.gpuMount,
    gpuKit: s.gpuKit,
    ...fans,
    lcd: s.lcd,
    strimers: s.strimers,
    selected: s.sel,
    spin: s.spin,
  };
}

export const sceneOf = (s: BuilderState, cat: Catalog): SceneInput =>
  sceneFrom(s, { fans: colouredFans(s, cat), reverse: reverseZones(s, cat), thick: fanThickness(s, cat) });
