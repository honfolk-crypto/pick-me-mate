import {
  BOARD_SIZE,
  FORM_FACTOR_LABEL,
  SLOT1_MM,
  SLOT_PITCH_MM,
  SOCKET_TO_SLOT_MM,
  type BuildNote,
  type CaseSpecs,
  type Category,
  type CoolSpecs,
  type CpuSpecs,
  type FanSpecs,
  type GpuMountKind,
  type GpuMountSpec,
  type GpuSpecs,
  type MoboSpecs,
  type Part,
  type Problem,
  type PsuSpecs,
  type RamSpecs,
  type StorSpecs,
  type Zone,
} from './types';
import type { FanState } from './fans';
import { KIT_BACK_MM, KIT_DROP_MM, KIT_FLOOR_MM, pickGpuKit, type GpuKit } from './gpuKits';

export interface ResolvedBuild {
  case?: Part<CaseSpecs> | null;
  mobo?: Part<MoboSpecs> | null;
  cpu?: Part<CpuSpecs> | null;
  cool?: Part<CoolSpecs> | null;
  ram?: Part<RamSpecs> | null;
  gpu?: Part<GpuSpecs> | null;
  stor?: Part | null;
  /** Extra drives beyond the main one. */
  extraStor?: Part<StorSpecs>[] | null;
  psu?: Part<PsuSpecs> | null;
  fan?: Part<FanSpecs> | null;
  /** Chosen radiator position (zone id). Ignored if the case cannot mount the radiator there. */
  radPos?: string | null;
  /** Chosen way to mount the graphics card. Ignored if the case has no such mount. */
  gpuMount?: GpuMountKind | null;
  /** Chosen bracket kit for a vertical card (gpuKits.ts). */
  gpuKit?: string | null;
}

/** Ways this case can hold a graphics card, the usual one first. */
export function gpuMounts(c?: Part<CaseSpecs> | null): GpuMountKind[] {
  if (!c) return ['flat'];
  const out: GpuMountKind[] = c.specs.noFlat ? [] : ['flat'];
  for (const m of c.specs.gm ?? []) if (!out.includes(m.kind)) out.push(m.kind);
  const def = c.specs.gm?.find((m) => m.def)?.kind;
  if (def) out.sort((a, b) => Number(b === def) - Number(a === def));
  return out.length ? out : ['flat'];
}

/** The mount actually used: the requested one if the case has it, else the case's usual one. */
export function effectiveGpuMount(c: Part<CaseSpecs> | null | undefined, want?: GpuMountKind | null): GpuMountKind {
  const all = gpuMounts(c);
  return want && all.includes(want) ? want : all[0]!;
}

/** True when the maker says this position can't be used with the card mounted this way (NR200P left side, vertical card). */
export const zoneBlockedByGpu = (c: Part<CaseSpecs> | null | undefined, z: Zone, gpuMount?: GpuMountKind | null): boolean =>
  !!z.nv && effectiveGpuMount(c, gpuMount) === 'vertical';

/**
 * True when a tower cooler is too tall for the fan bracket hanging in front of the board, just inside the open side
 * (A3-mATX, NR200P), or for fans under a low roof (CH160). Only said of cases measured inside (`ft` is set for them).
 */
export function zoneBlockedByCooler(c: Part<CaseSpecs> | null | undefined, z: Zone, cool?: Part<CoolSpecs> | null, ram?: Part<RamSpecs> | null): boolean {
  if (z.ch && cool && !isAio(cool) && (cool.specs.h ?? 0) > z.ch) return true;
  if (!c || c.specs.ft === undefined || z.ax !== 'fh' || z.back || z.tray || !cool || isAio(cool)) return false;
  return trayDepth(c.specs) + BOARD_FACE_MM + airCoolerHeight(cool, ram) > c.specs.W - SIDE_PANEL_MM - (z.h ?? 25);
}

/** True when an ATX power supply hangs where this position's fans would be (CH160). */
export const zoneBlockedByPsu = (z: Zone, psu?: Part<PsuSpecs> | null): boolean => z.np === 1 && psu?.specs.ff === 'ATX';

/** Whether an SFX power supply hangs turned, its fan at the far panel, because a fan or a drive takes the front (CH160), or the top of a case whose board stands on its end (CH170). */
export const sfxTurned = (C: CaseSpecs, psu: Part<PsuSpecs> | null | undefined, b: { fans: FanState; stor?: Part<StorSpecs> | null }): boolean =>
  !!C.psu.sw && !!psu && psu.specs.ff !== 'ATX' && ((!!b.stor && !b.stor.specs.m) || C.zones.some((z) => z.ax === 'v' && z.inw[0] < 0 && b.fans[z.id]?.slots.some((f) => f.on)));

/** Top (mm from the case top) of a power supply hung behind the front panel: below any radiator and fans under the roof. */
export function hungPsuTop(C: CaseSpecs, cool: Part<CoolSpecs> | null | undefined, radPos: string | null | undefined, roofFans: boolean): number {
  if (C.psu.z !== undefined) return C.psu.y ?? PSU_UP_Y;
  const roof = C.zones.find((z) => z.ax === 'h' && z.inw[1] > 0);
  const rad = !!roof && radPos === roof.id && !!cool && isAio(cool);
  const stack = roof && (roofFans || rad) ? roof.y + 27 + (rad ? (cool.specs.t ?? 27) + 1 : 0) : 0;
  return Math.max(C.psu.y ?? PSU_UP_Y, stack);
}

/** The case's details for a non-standard mount, if it has one. */
export const gpuMountSpec = (c: Part<CaseSpecs> | null | undefined, kind: GpuMountKind): GpuMountSpec | undefined =>
  kind === 'flat' ? undefined : c?.specs.gm?.find((m) => m.kind === kind);

/** The bracket kit a card stands on in this build, if any. */
export const effectiveGpuKit = (c: Part<CaseSpecs> | null | undefined, mount?: GpuMountKind | null, kit?: string | null): GpuKit | null =>
  pickGpuKit(c, gpuMountSpec(c, effectiveGpuMount(c, mount)), kit);

/** Typical thickness (mm) for a card whose maker figure isn't recorded: about 2.5 slots, or 3 slots for long cards. */
export const gpuThickness = (g: Part<GpuSpecs>): number => g.specs.th ?? (g.specs.l >= 300 ? 61 : 51);

export const GPU_MOUNT_LABEL: Record<GpuMountKind, string> = {
  flat: 'In the motherboard slot (standard)',
  vertical: 'Vertical, facing the glass (riser)',
  upright: 'Standing upright (riser)',
};

/** Fan size a radiator of this length is built around. 140, 280 and 420 mm radiators use 140 mm fans. */
export const radBase = (len: number): 120 | 140 => (len === 140 || len === 280 || len === 420 ? 140 : 120);
/** Number of fans on a radiator of this length. */
export const radFans = (len: number): number => len / radBase(len);

export const isAio = (cooler?: Part<CoolSpecs> | null): boolean => cooler?.type === 'AIO';

const fmList = (a: string[]) => a.map((f) => FORM_FACTOR_LABEL[f as keyof typeof FORM_FACTOR_LABEL] ?? f).join(', ');

/**
 * Whether a radiator of this length fits a mount position. 'listed': the case maker lists it. 'inferred': the maker
 * lists only a longer radiator with the same fan size (say 360 mm), and a shorter one (240 mm) bolts to the same fan
 * holes, leaving one fan space free. null: it doesn't fit.
 */
export function radiatorFit(z: Zone, len: number): 'listed' | 'inferred' | null {
  if ((z.opts[String(radBase(len))] ?? 0) < radFans(len)) return null;
  if (z.rad.includes(len)) return 'listed';
  return z.rad.some((r) => r > len && radBase(r) === radBase(len)) ? 'inferred' : null;
}

/** The listed radiator length a fit is based on: the length itself, or the shortest longer one for an inferred fit. */
const basisLength = (z: Zone, len: number) =>
  z.rad.includes(len) ? len : Math.min(...z.rad.filter((r) => r > len && radBase(r) === radBase(len)));

/** Zone ids where this case can mount this AIO's radiator (right length and enough fan slots). */
export function radiatorOptions(c?: Part<CaseSpecs> | null, cooler?: Part<CoolSpecs> | null, gpuMount?: GpuMountKind | null): string[] {
  if (!c || !cooler || !isAio(cooler) || !cooler.specs.r) return [];
  const len = cooler.specs.r;
  // Positions the maker rules out with a vertical card (the card takes their space) drop out while it is vertical.
  return c.specs.zones.filter((z) => radiatorFit(z, len) && !zoneBlockedByGpu(c, z, gpuMount)).map((z) => z.id);
}

/** Radiator lengths (mm) the case maker lists for any position, shortest first. */
export const caseRadiators = (c: Part<CaseSpecs>): number[] => [...new Set(c.specs.zones.flatMap((z) => z.rad))].sort((a, b) => a - b);

/** Positions that take a one-piece fan frame (FanSpecs.uni): exactly that many fans of its size in a row. */
export function uniPositions(c: CaseSpecs, f: Pick<FanSpecs, 'size' | 'uni'>): CaseSpecs['zones'] {
  return f.uni ? c.zones.filter((z) => z.opts[String(f.size)] === f.uni) : [];
}

/** Thickness of an AIO's radiator plus its fans (mm). Radiators without a maker figure count as the usual 27 mm. */
export const radiatorStack = (cooler: Part<CoolSpecs>): number => (cooler.specs.t ?? 27) + (cooler.specs.ft ?? 25);

/** The most radiator-plus-fan thickness this position takes for a radiator of this length, if the maker says. */
export const zoneThickness = (z: Zone, len: number): number | undefined => z.th?.[String(radBase(len))];

/**
 * Height of an air cooler once its front fan is slid up to clear this memory (see CoolSpecs.rc). The fan then sticks
 * up above the heatsink by the difference.
 */
export const airCoolerHeight = (cooler: Part<CoolSpecs>, ram?: Part<RamSpecs> | null): number =>
  (cooler.specs.h ?? 0) + (cooler.specs.rc && ram?.specs.ht ? Math.max(0, Math.ceil(ram.specs.ht - cooler.specs.rc)) : 0);

/** Thickness of an AIO's radiator alone (mm); the usual 27 mm where the maker gives none. */
const radiatorOnly = (cooler: Part<CoolSpecs>): number => cooler.specs.t ?? 27;

/** True when the case maker's thickness limit for this position is less than the radiator, or the radiator and its fans. */
export function radiatorTooThick(z: Zone, cooler: Part<CoolSpecs>): boolean {
  if (z.rt !== undefined && radiatorOnly(cooler) > z.rt) return true;
  const lim = cooler.specs.r ? zoneThickness(z, cooler.specs.r) : undefined;
  return lim !== undefined && radiatorStack(cooler) > lim;
}

/**
 * Order in which radiator positions are recommended: top exhaust first (hot air rises and leaves straight away, and the
 * pump stays below the radiator), then a side bracket beside the board, then the front intake, then side-panel and
 * behind-the-tray brackets, the rear, and last the bottom.
 */
export function radPriority(z: Zone): number {
  if (z.ax === 'h') return z.dir === 'out' ? 0 : 5;
  if (z.tray) return 1;
  if (z.ax === 'v') return z.inw[0] < 0 ? 2 : 4;
  return 3;
}

/**
 * Where this AIO's radiator is best mounted in this case: the first fitting position in radPriority order (top exhaust
 * first) that has room for the radiator's thickness and, where the maker gives a limit, the memory under it.
 */
export function recommendedRadPos(b: Pick<ResolvedBuild, 'case' | 'cool' | 'ram' | 'gpuMount'>): string | null {
  const opts = radiatorOptions(b.case, b.cool, b.gpuMount);
  if (!opts.length) return null;
  const zones = opts.map((id) => b.case!.specs.zones.find((z) => z.id === id)!).sort((p, q) => radPriority(p) - radPriority(q));
  const ok = (z: Zone) => {
    if (radiatorTooThick(z, b.cool!)) return false;
    const rl = b.cool!.specs.r ? ramLimit(z, b.cool!.specs.r) : undefined;
    return !(b.ram?.specs.ht && rl !== undefined && b.ram.specs.ht > rl);
  };
  return (zones.find(ok) ?? zones.find((z) => !radiatorTooThick(z, b.cool!)) ?? zones[0]!).id;
}

/** The radiator position actually used: the requested one if valid, else the recommended one (recommendedRadPos). */
export function effectiveRadPos(b: ResolvedBuild): string | null {
  const opts = radiatorOptions(b.case, b.cool, b.gpuMount);
  if (b.radPos && opts.includes(b.radPos)) return b.radPos;
  return recommendedRadPos(b);
}

/** Tallest memory that clears this radiator in this position, where the case maker says. */
export const ramLimit = (z: Zone, len: number): number | undefined => z.rh?.[String(basisLength(z, len))];

/** Max GPU length for this case and mount, lowered if the chosen radiator position reduces it. */
/**
 * Depth (mm, from the far side panel) of the motherboard tray in the preview: the maker's figure where known, else a
 * typical value. Dual-chamber cases keep the power supply and cables behind it.
 */
export function trayDepth(C: CaseSpecs): number {
  return C.tz ?? (C.lay === 'dual' ? Math.max(30, C.W - 195) : C.lay === 'itx' ? 18 : Math.min(28, C.W * 0.12));
}

/** The case's floor (mm below its top): its height, less the feet where the maker's height includes them. */
/** In a case that holds the board upside down the feet are at the other end, so nothing is taken off here. */
export const caseFloor = (C: CaseSpecs) => C.H - (C.inv || C.stand ? 0 : (C.ft ?? 0));

/** The case's real size (mm), where its specs are given with a motherboard that stands on its end turned the usual way. */
export function caseSize(C: Pick<CaseSpecs, 'D' | 'H' | 'W' | 'stand'>): { D: number; W: number; H: number } {
  if (!C.stand) return { D: C.D, W: C.W, H: C.H };
  // The board's top edge runs across the case or along it; the panel it faces takes the other way.
  return C.stand.up === 'front' || C.stand.up === 'back' ? { D: C.H, W: C.W, H: C.D } : { D: C.W, W: C.H, H: C.D };
}

/** Top of the power supply shroud (mm below the case top): measured, or 96 mm above the floor. */
export const shroudTop = (C: CaseSpecs) => C.sh ?? caseFloor(C) - 96;

/** An ATX power supply on its side is 86 mm tall; a rear chamber narrower than this can't hold one. */
const PSU_ON_SIDE_MM = 90;

/**
 * Whether the power supply sits under a shroud at the bottom of the main chamber. True for ordinary towers, and for
 * "dual-chamber" style cases whose space behind the tray is too narrow for a power supply (panoramic-glass cases such
 * as the 3500X or Sky Two put it under a shroud). A measured place in the rear chamber (psu.z) settles it.
 */
/** The far side (mm from the far side panel) of a radiator on a bracket beside the board, from the zone's `czRad`: 27 mm, a 1 mm gap and half a fan behind its fans' middle. */
export const trayRadBack = (czRad: number) => czRad - 12.5 - 1 - 27;
export const hasShroud = (C: CaseSpecs) => !C.psu.at && (C.lay === 'std' || (C.lay === 'dual' && C.psu.z === undefined && trayDepth(C) < PSU_ON_SIDE_MM));

/**
 * Where a graphics card's rear end sits (mm from the rear panel's inside face). Makers measure the longest card from
 * the expansion-slot bracket at the rear panel, so the card starts there, not at the motherboard's edge.
 */
export const GPU_REAR_X = 5;
/** The same from the back of the case's depth. */
export const cardRear = (c: { rx?: number; slotsIn?: number }) => GPU_REAR_X + (c.rx ?? 0) + (c.slotsIn ?? 0);
/** A vertical card's lower edge sits this far above the bottom fans or shroud, on its riser's connector. */
export const RISER_GAP_MM = 8;
/** The board's face stands this far off the tray (spacers and the board itself). */
const BOARD_FACE_MM = 8;
/** Side panel and the gap behind it, in front of a fan bracket on that side. */
const SIDE_PANEL_MM = 4;
/** A card in the slot reaches this far above the slot's line. */
const GPU_ABOVE_SLOT_MM = 6;

/**
 * How far (mm) a wide air cooler reaches past the back of a card in the board's slot; negative is the gap left between
 * them. Null where the cooler isn't wide enough to matter or the card doesn't sit in the slot. Good to about 2 mm: the
 * socket and slot are read off the maker's photo of the board.
 */
export function coolerOverCard(b: Pick<ResolvedBuild, 'case' | 'cool' | 'mobo' | 'gpu' | 'gpuMount'>): number | null {
  const reach = b.cool?.specs.air?.gp;
  if (!reach || !b.mobo || !b.gpu || (b.case && effectiveGpuMount(b.case, b.gpuMount) !== 'flat')) return null;
  return Math.round(reach + GPU_ABOVE_SLOT_MM - (b.mobo.specs.sd ?? SOCKET_TO_SLOT_MM));
}
/** An overlap up to this much (mm) is within the doubt of the measurements, so it is a thing to check, not a misfit. */
const COOLER_CARD_DOUBT_MM = 2;
/** Less room than this (mm) between the two is worth a check. Noctua warns of the NH-U14S on boards where we get 4 mm. */
const COOLER_CARD_ROOM_MM = 4;
/** The underside of a card's cooler starts about this far off the board's face (the slot's height, with a little to spare). */
const GPU_OFF_BOARD_MM = 12;
/** A vertical card's fans are kept this far from the outside of the glass side. */
const GLASS_GAP_MM = 22;

/** A card on a kit is kept this far from the glass (mm). */
const KIT_GLASS_MM = 4;
/** Where the backplate of a card on a bracket kit stands, mm from the far side panel. */
export const kitBack = (C: CaseSpecs): number => trayDepth(C) + BOARD_FACE_MM + KIT_BACK_MM;
/** The lower edge of a card on a bracket kit (mm from the case top): at the seventh slot, or just above what is under it. */
export const kitBottom = (C: CaseSpecs, floor: number): number => Math.min(C.bd.y + SLOT1_MM + KIT_DROP_MM, floor - KIT_FLOOR_MM);

/** Top (mm from the case top) of a power supply standing against the front panel ('front-up'). */
export const PSU_UP_Y = 60;

export function gpuLimit(c: Part<CaseSpecs>, cooler?: Part<CoolSpecs> | null, radPos?: string | null, mount: GpuMountKind = effectiveGpuMount(c), kit: GpuKit | null = null): number {
  const spec = gpuMountSpec(c, mount);
  // An upright card with no maker figure must at least fit the case's inside height.
  let limit = spec?.len ?? (mount === 'upright' ? Math.min(c.specs.gp, c.specs.H - 40) : c.specs.gp);
  // An upright card stands away from the front and top radiator spots, so radiators don't shorten it.
  if (mount !== 'upright' && c.specs.gpRad && cooler && isAio(cooler) && radPos) {
    // A shorter radiator than the maker lists sits in the same spot, so use the listed one's clearance.
    const z = c.specs.zones.find((q) => q.id === radPos);
    const len = z && cooler.specs.r ? basisLength(z, cooler.specs.r) : cooler.specs.r;
    const reduced = c.specs.gpRad[`${radPos}:${len}`];
    if (reduced !== undefined) limit = Math.min(limit, reduced);
  }
  // Cases measured inside (`ft` is set for them): a radiator at the front, with its fans behind the panel, ends the card's
  // room at its inner face.
  const front = c.specs.zones.find((q) => q.id === radPos && q.ax === 'v' && q.inw[0] < 0);
  if (mount !== 'upright' && c.specs.ft !== undefined && front && cooler && isAio(cooler)) {
    limit = Math.min(limit, front.x - (cooler.specs.t ?? 27) - 1 - cardRear(c.specs));
  }
  // The same cases, with a radiator on the bracket beside the board: where there isn't depth for it behind the tray
  // (3500X), a thick one pushes its fans out into the card's way, and the card has to end before them.
  const side = c.specs.zones.find((q) => q.id === radPos && q.tray);
  if (mount !== 'upright' && c.specs.ft !== undefined && side && cooler && isAio(cooler)) {
    const out = (side.czRad !== undefined ? trayRadBack(side.czRad) : SIDE_PANEL_MM) + radiatorStack(cooler);
    if (out > trayDepth(c.specs) + BOARD_FACE_MM + GPU_OFF_BOARD_MM) limit = Math.min(limit, side.x - 1 - cardRear(c.specs));
  }
  // A bracket kit moves the card forward, and some only take cards up to a given length.
  if (kit) limit = Math.min(limit - kit.shift, kit.len ?? Infinity);
  return limit;
}

/** Rough peak power draw: CPU and video card power plus 120 W for the board, memory, drives and fans. */
export function estimatedWattage(b: Pick<ResolvedBuild, 'cpu' | 'gpu'>): number {
  return (b.cpu?.specs.tdp ?? 0) + (b.gpu?.specs.tdp ?? 0) + 120;
}

/**
 * True when a board of this chipset was sold before this CPU came out, so it may need a BIOS update first.
 * Boards sold today usually have it already, so this is a note, not a problem.
 */
export function mayNeedBios(board: Part<MoboSpecs>, cpu: Part<CpuSpecs>): boolean {
  const chip = board.specs.chipset;
  const n = cpu.name;
  if (!chip || board.specs.sk !== cpu.specs.sk) return false;
  switch (cpu.specs.sk) {
    case 'AM4':
      return /Ryzen \d 5\d{3}/.test(n);
    case 'AM5':
      if (/9850X3D|9950X3D2/.test(n)) return true;
      return /Ryzen \d 9\d{3}/.test(n) && ['A620', 'B650', 'B650E', 'X670', 'X670E'].includes(chip);
    case 'LGA1700':
      if (/i\d-14\d{3}/.test(n)) return true;
      return /i\d-13\d{3}/.test(n) && ['H610', 'B660', 'H670', 'Z690'].includes(chip);
    case 'LGA1851':
      return / Plus$/.test(n);
  }
  return false;
}

/** True unless the cooler lists its sockets and this one isn't among them. LGA1851 takes LGA1700 mounting. */
export function coolerFitsSocket(cooler: Part<CoolSpecs>, socket: string): boolean {
  const sk = cooler.specs.sk;
  if (!sk) return true;
  return sk.includes(socket) || (socket === 'LGA1851' && sk.includes('LGA1700'));
}

/** How many fans of this size the case can hold across all its mounts. */
export function caseFanSlots(c: Part<CaseSpecs>, size: number): number {
  return c.specs.zones.reduce((n, z) => n + (z.opts[String(size)] ?? 0), 0);
}

/** The main drive plus any extra drives. */
export function allDrives(b: ResolvedBuild): Part<StorSpecs>[] {
  return [b.stor as Part<StorSpecs> | null | undefined, ...(b.extraStor ?? [])].filter((d): d is Part<StorSpecs> => !!d);
}

/**
 * Can this case hold a board of this size? A hard rule: the builder never keeps a board the case can't take (a Mini-ITX
 * case such as the NR200P only takes Mini-ITX boards), so the picker hides such boards and the 3D view never has to
 * draw an ATX board inside a small-form-factor case.
 */
export function boardFitsCase(c: Pick<CaseSpecs, 'ff'>, m: Pick<MoboSpecs, 'ff'>): boolean {
  return c.ff.includes(m.ff);
}

/** The reason a board and case can't go together, or null when they can. */
export function boardSizeClash(c: Part<CaseSpecs> | null | undefined, m: Part<MoboSpecs> | null | undefined): string | null {
  if (!c || !m || boardFitsCase(c.specs, m.specs)) return null;
  return `The ${c.name} only takes ${fmList(c.specs.ff)} boards, not ${FORM_FACTOR_LABEL[m.specs.ff]}`;
}

/** Everything that stops these parts working together. */
export function checkCompat(b: ResolvedBuild): Problem[] {
  const out: Problem[] = [];
  const bad = (categories: Category[], message: string, fix?: string) => out.push(fix ? { categories, message, fix } : { categories, message });
  const { case: C, mobo: M, cpu: U, cool: L, ram: R, gpu: G, psu: W } = b;
  const rp = effectiveRadPos(b);

  if (C && M && !boardFitsCase(C.specs, M.specs)) {
    bad(['case', 'mobo'], `${FORM_FACTOR_LABEL[M.specs.ff]} board does not fit this case (it supports ${fmList(C.specs.ff)})`, `Pick a board size this case takes (${fmList(C.specs.ff)}), or a case that takes ${FORM_FACTOR_LABEL[M.specs.ff]} boards`);
  }
  if (C && G) {
    const mount = effectiveGpuMount(C, b.gpuMount);
    const kit = effectiveGpuKit(C, b.gpuMount, b.gpuKit);
    const lim = gpuLimit(C, L, rp, mount, kit);
    const how = mount === 'flat' ? '' : ` ${mount === 'vertical' ? 'vertically' : 'upright'}${kit ? ` on the ${kit.brand} bracket` : ''}`;
    if (G.specs.l > lim) {
      const base = gpuLimit(C, null, null, mount, kit);
      bad(['case', 'gpu'], `GPU is ${G.specs.l} mm long, this case allows ${lim} mm${how}${lim < base ? ' with that radiator' : ''}`, lim < base ? `Pick a card up to ${lim} mm long, or move the radiator to another position` : `Pick a card up to ${lim} mm long, or a roomier case`);
    }
    const own = gpuMountSpec(C, mount);
    const [th, tall] = mount === 'flat' ? [C.specs.gth, C.specs.gtall] : [own?.th, own?.tall];
    const mounted = how && ` when mounted${how}`;
    if (tall && G.specs.h && G.specs.h > tall) {
      bad(['case', 'gpu'], `GPU is ${G.specs.h} mm tall, this case allows ${tall} mm${mounted}`, `Pick a card up to ${tall} mm tall${gpuMounts(C).length > 1 ? ', or mount it another way' : ''}`);
    }
    if (kit && G.specs.th) {
      // On a kit the card stands out from the board, so what is left before the glass limits it.
      const room = Math.min(kit.th ?? Infinity, Math.floor(C.specs.W - SIDE_PANEL_MM - KIT_GLASS_MM - kitBack(C.specs)));
      if (G.specs.th > room && !(th && G.specs.th > th)) bad(['case', 'gpu'], `GPU is ${G.specs.th} mm thick, the ${kit.brand} bracket takes ${room} mm in this case`, `Pick a card up to ${room} mm thick, another bracket, or mount the card in the motherboard slot`);
    }
    if (th && G.specs.th && G.specs.th > th) {
      bad(['case', 'gpu'], `GPU is ${G.specs.th} mm thick, this case allows ${th} mm${mounted}`, `Pick a card up to ${th} mm thick${gpuMounts(C).length > 1 ? ', or mount it another way' : ''}`);
    }
  }
  // Only for cases measured inside (`ft` is set for them), where the numbers are good enough to say so.
  if (C && C.specs.ft !== undefined && M && G && L) {
    const mount = effectiveGpuMount(C, b.gpuMount);
    const slotY = C.specs.bd.y + SLOT1_MM + ((M.specs.pcie ?? 1) - 1) * SLOT_PITCH_MM;
    const low = C.specs.zones.filter((z) => z.ax === 'h' && z.inw[1] < 0);
    const radZone = low.find((z) => z.id === rp);
    if (mount === 'flat' && radZone && isAio(L) && !hasShroud(C.specs)) {
      // The card hangs from its slot; the radiator and its fans stand on the floor under it.
      const room = Math.round(radZone.y + (radZone.h ?? 25) - (slotY + gpuThickness(G)));
      if (radiatorStack(L) > room) {
        bad(['case', 'cool', 'gpu'], `The radiator and its fans are ${radiatorStack(L)} mm thick; this graphics card leaves ${Math.max(0, room)} mm under it for a radiator at the bottom`, 'Move the radiator to another position, or pick a slimmer card');
      }
    }
  }
  // Where the card meets what is above or below it. In a case not measured inside, the shroud and board are where such
  // cases usually have them, and the message says so.
  if (C && M && G) {
    const mount = effectiveGpuMount(C, b.gpuMount);
    const est = C.specs.ft === undefined ? ", going by where cases like this usually have the shroud and board. Check with the case's maker" : '';
    const slotY = C.specs.bd.y + SLOT1_MM + ((M.specs.pcie ?? 1) - 1) * SLOT_PITCH_MM;
    if (mount === 'flat' && hasShroud(C.specs)) {
      const over = Math.round(slotY - GPU_ABOVE_SLOT_MM + gpuThickness(G) - shroudTop(C.specs));
      if (over > 1) bad(['case', 'gpu', 'mobo'], `This card is ${gpuThickness(G)} mm thick and reaches about ${over} mm into the power supply shroud under the board${est}`, `Pick a thinner card${(M.specs.pcie ?? 1) > 1 ? ', a board with its graphics card slot higher up' : ''}, or a taller case`);
    }
    const low = C.specs.zones.filter((z) => z.ax === 'h' && z.inw[1] < 0);
    if (L && mount === 'vertical' && !isAio(L) && !gpuMountSpec(C, mount)?.cc && (hasShroud(C.specs) || low.length) && G.specs.h && L.specs.air && L.specs.h) {
      // The card stands on the riser at the floor or on the shroud, in front of the board: a tall one reaches up to a wide, tall cooler.
      const floor = hasShroud(C.specs) ? shroudTop(C.specs) : Math.min(C.specs.sh ?? Infinity, ...low.map((z) => z.y));
      const kit = effectiveGpuKit(C, b.gpuMount, b.gpuKit);
      const cardTop = (kit ? kitBottom(C.specs, floor) : floor - RISER_GAP_MM) - G.specs.h;
      const coolerBottom = slotY - (M.specs.sd ?? SOCKET_TO_SLOT_MM) + (L.specs.air.wide ?? Math.max(...L.specs.air.fans, 92) + 8) / 2;
      const deepEnough = trayDepth(C.specs) + BOARD_FACE_MM + L.specs.h > (kit ? kitBack(C.specs) : C.specs.W - GLASS_GAP_MM - gpuThickness(G));
      const over = Math.round(coolerBottom - cardTop);
      if (deepEnough && over > 1) bad(['case', 'cool', 'gpu'], `This card is ${G.specs.h} mm tall and stands upright in front of the board, about ${over} mm into the CPU cooler${est}`, 'Pick a smaller air cooler, a liquid cooler, or a card that is less tall');
    }
  }
  if (C?.specs.psu.ga && G && W?.specs.ff === 'ATX' && G.specs.l > C.specs.psu.ga) {
    bad(['case', 'gpu', 'psu'], `GPU is ${G.specs.l} mm long, this case allows ${C.specs.psu.ga} mm with an ATX power supply`, `Pick an SFX power supply, or a card up to ${C.specs.psu.ga} mm long`);
  } else if (C && C.specs.ft !== undefined && C.specs.psu.dn && M && G && W && effectiveGpuMount(C, b.gpuMount) === 'flat') {
    // The power supply hangs behind the front panel: a card longer than the space behind it has to pass under it.
    const slotY = C.specs.bd.y + SLOT1_MM + ((M.specs.pcie ?? 1) - 1) * SLOT_PITCH_MM;
    const room = (C.specs.psu.x1 ?? C.specs.D - 9) - (W.specs.ff === 'ATX' ? 86 : 64) - cardRear(C.specs);
    if (G.specs.l > room && hungPsuTop(C.specs, L, rp, false) + W.specs.len > slotY - GPU_ABOVE_SLOT_MM) {
      bad(['case', 'gpu', 'psu'], `GPU is ${G.specs.l} mm long and meets the power supply hanging at the front; there is ${Math.round(room)} mm behind it`, `Pick a card up to ${Math.round(room)} mm long or a shorter power supply${L && isAio(L) ? ', or move the radiator away from the top' : ''}`);
    }
  }
  if (C && L && isAio(L) && W?.specs.ff === 'ATX' && C.specs.zones.some((z) => z.id === rp && z.np)) {
    bad(['case', 'cool', 'psu'], 'An ATX power supply hangs where the end of this radiator would be', 'Pick an SFX power supply or an air cooler');
  }
  if (C && L && W && !isAio(L) && C.specs.psu.at === 'cross' && C.specs.psu.y !== undefined && L.specs.air?.tw === 'down' && Math.max(...L.specs.air.fans) >= 140) {
    // The power supply starts where a Mini-ITX board ends (A1 Prime), and a top-down cooler this wide reaches past the board.
    bad(['case', 'cool', 'psu'], 'This wide top-down cooler reaches past the board, into the power supply beside it', 'Pick a tower cooler up to the height the case allows, a smaller top-down cooler, or a liquid cooler');
  }
  const past = coolerOverCard(b);
  if (past !== null && past > COOLER_CARD_DOUBT_MM) {
    bad(['cool', 'mobo', 'gpu'], `This cooler is so wide that it reaches about ${past} mm into the graphics card: the card slot on this board sits close to the processor`, 'Pick a narrower or offset cooler, a liquid cooler, or a board with its card slot further from the processor');
  }
  if (C && L && !isAio(L)) {
    const m = G ? effectiveGpuMount(C, b.gpuMount) : 'flat';
    const vcc = gpuMountSpec(C, m)?.cc;
    const cc = vcc ? Math.min(vcc, C.specs.cc) : C.specs.cc;
    const h = airCoolerHeight(L, R);
    if (h > cc) {
      const raised = h > (L.specs.h ?? 0) ? ` with its front fan raised ${h - (L.specs.h ?? 0)} mm to clear the memory` : '';
      bad(raised ? ['case', 'cool', 'ram'] : ['case', 'cool'], `Cooler is ${h} mm tall${raised}, this case allows ${cc} mm${cc < C.specs.cc ? ` with the card mounted ${m === 'vertical' ? 'vertically' : 'upright'}` : ''}`, `Pick a cooler up to ${cc} mm tall${raised ? ', or lower memory' : ''}${caseRadiators(C).length ? ', or a liquid cooler' : ''}`);
    }
  }
  if (C && L && isAio(L) && L.specs.pump?.h) {
    // A small case can be too shallow for a tall screen head as well (A4-H2O: 55 mm).
    const cc = Math.min(C.specs.cc, (G ? gpuMountSpec(C, effectiveGpuMount(C, b.gpuMount))?.cc : undefined) ?? Infinity);
    if (L.specs.pump.h > cc) bad(['case', 'cool'], `The cooler's pump head is ${L.specs.pump.h} mm tall, this case allows ${cc} mm above the processor`, `Pick a liquid cooler with a pump head up to ${cc} mm tall`);
  }
  const anyRadMount = !!C && !!L && gpuMounts(C).some((m) => radiatorOptions(C, L, m).length > 0);
  if (C && L && isAio(L) && anyRadMount && radiatorOptions(C, L, b.gpuMount).length === 0) {
    bad(['case', 'cool', 'gpu'], `This case has no place for a ${L.specs.r} mm radiator with the graphics card mounted vertically`, 'Mount the card in the motherboard slot, or pick a liquid cooler that fits another position');
  }
  if (C && L && isAio(L) && !anyRadMount) {
    bad(['case', 'cool'], `This case has no mount for a ${L.specs.r} mm radiator`, caseRadiators(C).length ? `Pick a liquid cooler with a ${caseRadiators(C).join(', ')} mm radiator, or an air cooler` : 'Pick an air cooler, or a case with radiator mounts');
  }
  const rz = C && rp ? C.specs.zones.find((z) => z.id === rp) : undefined;
  if (rz && L && isAio(L) && L.specs.r) {
    if (radiatorTooThick(rz, L)) {
      const alone = rz.rt !== undefined && radiatorOnly(L) > rz.rt;
      bad(['case', 'cool'], `${alone ? `The radiator is ${radiatorOnly(L)}` : `The radiator and its fans are ${radiatorStack(L)}`} mm thick; the ${rz.label.toLowerCase()} position takes ${alone ? rz.rt : zoneThickness(rz, L.specs.r)} mm`, 'Move the radiator to another position, or pick a slimmer liquid cooler');
    }
    const rl = ramLimit(rz, L.specs.r);
    if (R?.specs.ht && rl !== undefined && R.specs.ht > rl) {
      bad(['case', 'cool', 'ram'], `Memory is ${R.specs.ht} mm tall; with a ${L.specs.r} mm radiator at the ${rz.label.toLowerCase()} this case clears ${rl} mm`, `Move the radiator to another position, or pick memory up to ${rl} mm tall`);
    }
  }
  if (C && W) {
    const fits = C.specs.psu.t.includes(W.specs.ff) || (C.specs.psu.sfx && (W.specs.ff === 'SFX' || W.specs.ff === 'SFX-L'));
    if (!fits) {
      bad(['case', 'psu'], `${W.specs.ff} power supplies do not fit this case (it takes ${C.specs.psu.t.join(' / ')})`, `Pick a power supply this case takes (${C.specs.psu.t.join(' or ')})`);
    } else if (W.specs.len > C.specs.psu.len) {
      bad(['case', 'psu'], `PSU is ${W.specs.len} mm long, this case allows ${C.specs.psu.len} mm`, `Pick a power supply up to ${C.specs.psu.len} mm long`);
    }
  }
  if (C && b.fan) {
    const F = b.fan.specs;
    const slots = caseFanSlots(C, F.size);
    const other = F.size === 140 ? 120 : 140;
    if (slots === 0) bad(['case', 'fan'], `This case has no ${F.size} mm fan mounts`, caseFanSlots(C, other) ? `Pick ${other} mm fans` : undefined);
    else if (F.n > slots) bad(['case', 'fan'], `This pack has ${F.n} fans but the case has room for ${slots} × ${F.size} mm`, `Pick a smaller pack (up to ${slots} fans)`);
    else if (F.uni) {
      // One frame holding F.uni fans: it needs a position that takes exactly that many in a row (a 2-fan spot is too
      // short; a 4-fan spot's fan holes are spaced for single fans).
      const fits = uniPositions(C.specs, F);
      const frame = `one ${F.uni * F.size} mm frame holding ${F.uni} fans`;
      if (!fits.length) bad(['case', 'fan'], `This fan is ${frame}; no position in this case takes exactly ${F.uni} × ${F.size} mm fans`, `Pick single ${F.size} mm fans or a pack`);
    }
  }
  if (M && U && M.specs.sk !== U.specs.sk) bad(['mobo', 'cpu'], `CPU is ${U.specs.sk}, board is ${M.specs.sk}`, `Pick an ${U.specs.sk} board, or an ${M.specs.sk} CPU`);
  if (M && R && M.specs.mem !== R.specs.mem) bad(['mobo', 'ram'], `Memory is ${R.specs.mem}, board takes ${M.specs.mem}`, `Pick ${M.specs.mem} memory`);
  if (M && R && R.specs.k > M.specs.ram) bad(['mobo', 'ram'], `Board has only ${M.specs.ram} memory slots`, `Pick a kit of ${M.specs.ram} sticks or fewer`);
  if (L && U && L.specs.tdp != null && L.specs.tdp < U.specs.tdp) bad(['cool', 'cpu'], `Cooler is rated ${L.specs.tdp} W, CPU is ${U.specs.tdp} W`, `Pick a cooler rated for ${U.specs.tdp} W or more`);
  if (L && U && !coolerFitsSocket(L, U.specs.sk)) bad(['cool', 'cpu'], `Cooler does not list support for ${U.specs.sk} (it lists ${L.specs.sk!.join(', ')})`, `Pick a cooler that lists ${U.specs.sk}, or check whether the maker sells a mounting kit for it`);
  if (M && M.specs.m2 != null) {
    const m2 = allDrives(b).filter((d) => d.specs.m === 1).length;
    if (m2 > M.specs.m2) bad(['mobo', 'stor'], `The build has ${m2} M.2 drives but this board has ${M.specs.m2} M.2 slot${M.specs.m2 === 1 ? '' : 's'}`, `Remove ${m2 - M.specs.m2} M.2 drive${m2 - M.specs.m2 === 1 ? '' : 's'}, use a SATA drive instead, or pick a board with more M.2 slots`);
  }
  if (W) {
    const need = estimatedWattage(b);
    if (W.specs.w < need) bad(['psu', 'cpu', 'gpu'], `PSU may be too small (about ${need} W needed)`, `Pick a power supply of at least ${Math.ceil(need / 50) * 50} W`);
  }
  return out;
}

/** Non-blocking information about the build, as plain sentences. */
export const buildNotes = (b: ResolvedBuild): string[] => buildNoteList(b).map((n) => n.text);

/** Non-blocking information about the build, each with a short title: things to look up or buy, and plain facts. */
export function buildNoteList(b: ResolvedBuild): BuildNote[] {
  const notes: BuildNote[] = [];
  const fact = (title: string, text: string) => notes.push({ title, text });
  const todo = (title: string, text: string, categories?: Category[]) => notes.push({ title, text, todo: true, ...(categories && { categories }) });
  const { case: C, cool: L, psu: W, cpu: U, gpu: G, mobo: M } = b;
  if (C && b.fan?.specs.uni) {
    const fits = uniPositions(C.specs, b.fan.specs);
    if (fits.length)
      fact('Where the fan frame fits', `The fan is one ${b.fan.specs.uni * b.fan.specs.size} mm frame holding ${b.fan.specs.uni} fans: it fits the ${fits.map((z) => z.label.toLowerCase()).join(' or ')} position only, and the other positions need their own fans`);
  }
  if (M && U && mayNeedBios(M, U)) {
    todo('Board may need a BIOS update', `The ${M.specs.chipset} board may need a BIOS update before it will start with this CPU. Check the board's CPU support list; boards sold now often have it already`, ['mobo']);
  }
  if (U && U.specs.igpu === 0 && !G) todo('No video output yet', 'This CPU has no built-in graphics, so the build needs a video card', ['gpu']);
  if (L && U && L.specs.tdp == null) {
    todo('Cooler has no published heat rating', `The cooler's maker doesn't publish a heat rating, so check reviews to be sure it suits a ${U.specs.tdp} W CPU`, ['cool']);
  }
  if (L && !isAio(L) && L.specs.rc && b.ram?.specs.ht && b.ram.specs.ht > L.specs.rc) {
    const up = Math.ceil(b.ram.specs.ht - L.specs.rc);
    todo('Tall memory under the cooler fan', `The memory is ${b.ram.specs.ht} mm tall and the cooler's front fan clears ${L.specs.rc} mm. Slide the fan up ${up} mm, which makes the cooler ${airCoolerHeight(L, b.ram)} mm tall, or pick lower memory`, ['ram']);
  }
  if (L && !isAio(L) && L.specs.under && b.ram?.specs.ht && b.ram.specs.ht > L.specs.under) {
    const room = `${L.specs.underEst ? 'about ' : ''}${L.specs.under} mm`;
    todo('Tall memory under the cooler',
      L.specs.air?.fans.length === 2
        ? `The memory is ${b.ram.specs.ht} mm tall and the cooler leaves ${room} for it under its lower fan. Leave that fan off, as the maker allows, or pick lower memory`
        : `The memory is ${b.ram.specs.ht} mm tall and the cooler reaches over the slots, leaving ${room} there. Pick lower memory or another cooler`,
      ['ram', 'cool'],
    );
  }
  if (!C) return notes;
  const rp = effectiveRadPos(b);
  const zone = rp ? C.specs.zones.find((z) => z.id === rp) : undefined;
  if (L && isAio(L) && zone) {
    fact('Radiator position', `${L.specs.r} mm radiator: ${zone.label.toLowerCase()}`);
    if (radiatorFit(zone, L.specs.r!) === 'inferred') {
      fact('Radiator size not listed for this spot', `The case maker doesn't list a ${L.specs.r} mm radiator there, only longer ones. It bolts to the same fan holes and leaves a fan space free`);
    }
    const rn = zone.rn?.[String(basisLength(zone, L.specs.r!))];
    if (rn) fact('Radiator fit', rn);
    const top = zone.ax === 'h' && zone.inw[1] > 0;
    const R = b.ram;
    if (top && R && ramLimit(zone, L.specs.r!) === undefined && (R.specs.ht ?? 0) >= 44) {
      todo('Tall memory under the radiator', `The memory is ${R.specs.ht} mm tall and the radiator is on top. The case maker doesn't give a memory clearance there, so check reviews of this case, or mount the radiator at the front`, ['ram']);
    }
    if (zoneThickness(zone, L.specs.r!) !== undefined && !radiatorTooThick(zone, L)) {
      fact('Radiator thickness fits', `Radiator and fans: ${radiatorStack(L)} mm thick${L.specs.t ? '' : ' (typical size; the maker figure is not in our list)'}, within the ${zoneThickness(zone, L.specs.r!)} mm this position takes`);
    }
  }
  if (G) {
    const mount = effectiveGpuMount(C, b.gpuMount);
    const spec = gpuMountSpec(C, mount);
    const kit = effectiveGpuKit(C, b.gpuMount, b.gpuKit);
    if (kit) {
      todo('Bracket sold separately', `The video card stands on the ${kit.brand} ${kit.name}, sold separately and not in the price total. It brings its own ${kit.cable} mm PCIe ${kit.gen}.0 riser cable, needs ${kit.slots} card slots at the back of the case with no fixed bars between them, and moves the card about ${kit.shift} mm forward`);
    } else if (spec && spec.riser === 0) {
      todo('Riser cable sold separately', `Mounting the video card ${mount === 'vertical' ? 'vertically' : 'upright'} needs a riser cable and bracket, sold separately${spec.kit ? ` (${spec.kit})` : ''}. Pick a PCIe 4.0 riser or better`);
    } else if (spec) {
      fact('Riser cable included', `The case comes with the riser cable that connects the ${mount} video card to the board`);
    }
    if (spec?.th && !G.specs.th) {
      todo('Check the video card’s thickness', `This case takes cards up to ${spec.th} mm thick when mounted ${mount === 'vertical' ? 'vertically' : 'upright'}. The card's thickness isn't in our list yet, so check it on the maker's page`);
    }
    if (mount === 'vertical' && !spec?.th && !kit) {
      todo('Leave room by the glass', `A vertical card sits close to the glass. Leave at least a finger's width between its fans and the panel; very thick cards can run hot`);
    }
  }
  if (W && C.specs.psu.sfx && (W.specs.ff === 'SFX' || W.specs.ff === 'SFX-L')) {
    todo('Power supply needs an adapter bracket', 'An SFX power supply in this case needs an ATX adapter bracket');
  }
  return notes;
}

/**
 * The fastest memory the processor runs without overclocking (MT/s), from the CPU maker's spec pages. Faster kits work,
 * but only once their XMP or EXPO profile is turned on in the BIOS. Undefined when the family isn't known.
 */
export function cpuMemSpeed(cpu: Part<CpuSpecs>, mem: string): number | undefined {
  const n = cpu.name;
  if (mem === 'DDR4') return cpu.specs.sk === 'AM4' || cpu.specs.sk === 'LGA1700' ? 3200 : undefined;
  if (mem !== 'DDR5') return undefined;
  switch (cpu.specs.sk) {
    case 'AM5':
      if (/Ryzen \d 9\d{3}/.test(n)) return 5600;
      if (/Ryzen \d [78]\d{3}/.test(n)) return 5200;
      return undefined;
    case 'LGA1700': {
      const m = /i(\d)-(1[234])(\d)\d{2}/.exec(n);
      if (!m) return undefined;
      const [, tier, gen, model] = m;
      if (gen === '12') return 4800;
      // 13th and 14th gen: the i3 and the i5s below x600 are built on the 12th gen die and keep its 4800 limit.
      return tier === '3' || (tier === '5' && Number(model) < 6) ? 4800 : 5600;
    }
    case 'LGA1851':
      return / Plus$/.test(n) ? 7200 : 6400;
  }
  return undefined;
}

/** Chipsets that can't raise memory above the CPU's standard speed (no XMP). */
const NO_MEMORY_OC = ['H610'];
/** Board chipsets with no PCIe 5.0 M.2 slot, so a PCIe 5.0 drive runs at PCIe 4.0 speed (or 3.0 on some B840 slots). */
const NO_GEN5_M2 = ['A520', 'B550', 'X570', 'X570S', 'A620', 'B840', 'H610', 'B660', 'B760'];
/** Ryzen 8000 desktop chips (Phoenix) have PCIe 4.0 lanes only. */
const gen4OnlyCpu = (cpu: Part<CpuSpecs>) => cpu.specs.sk === 'AM5' && /Ryzen \d 8\d{3}/.test(cpu.name);

/**
 * Things that work together but need something done, or cost speed: shown apart from problems (which stop the build
 * working) and plain notes. Each says which parts it is about and what to do.
 */
export function buildWarnings(b: ResolvedBuild): Problem[] {
  const out: Problem[] = [];
  const { mobo: M, cpu: U, ram: R, cool: L, gpu: G, psu: W } = b;
  if (G?.specs.psu && W && W.specs.w < G.specs.psu) {
    out.push({
      categories: ['psu'],
      title: 'Power supply is below the video card maker’s advice',
      message: `The video card's maker recommends a power supply of at least ${G.specs.psu} W. Yours is ${W.specs.w} W`,
      fix: `Pick a power supply of ${G.specs.psu} W or more`,
    });
  }
  const past = coolerOverCard(b);
  if (past !== null && past <= COOLER_CARD_DOUBT_MM && past >= -COOLER_CARD_ROOM_MM) {
    out.push({
      categories: ['cool', 'mobo', 'gpu'],
      title: 'Cooler very close to the video card',
      message: `This wide cooler comes ${past < 0 ? `within about ${-past} mm of` : 'right up to'} the back of the video card on this board, going by our measurements`,
      fix: "Check the cooler maker's compatibility list for this board, or pick a narrower cooler",
    });
  }
  if (R?.specs.speed && U && (!M || M.specs.mem === R.specs.mem)) {
    const max = cpuMemSpeed(U, R.specs.mem);
    if (max && R.specs.speed > max) {
      if (M?.specs.chipset && NO_MEMORY_OC.includes(M.specs.chipset)) {
        out.push({
          categories: ['mobo', 'ram'],
          title: 'Memory will run slower than its rating',
          message: `${M.specs.chipset} boards can't run memory faster than the CPU's standard ${max} MT/s, so this ${R.specs.speed} MT/s kit will run at ${max} MT/s`,
          fix: `Fine as it is, just slower. For full speed, pick an ${U.specs.sk} board with a ${M.specs.sk === 'LGA1700' ? 'B760 or Z790' : 'B-series or Z-series'} chipset`,
        });
      } else {
        const profile = U.specs.sk.startsWith('AM') ? 'EXPO' : 'XMP';
        out.push({
          categories: ['cpu', 'ram'],
          title: `Memory needs ${profile} turned on for full speed`,
          message: `The memory is rated ${R.specs.speed} MT/s, above the ${max} MT/s this CPU runs as standard. It starts at ${max} MT/s until you turn on its ${profile} profile`,
          fix: `After the first start, turn on ${profile} in the BIOS (one setting). Or pick ${max} MT/s memory`,
        });
      }
    }
  }
  if (M || U) {
    const slow = allDrives(b).filter((d) => d.specs.m === 1 && d.specs.if === 'PCIe 5.0');
    const byBoard = M?.specs.chipset && NO_GEN5_M2.includes(M.specs.chipset);
    const byCpu = U && gen4OnlyCpu(U);
    if (slow.length && (byBoard || byCpu)) {
      const who = byBoard ? `the ${M!.specs.chipset} board has no PCIe 5.0 M.2 slot` : `${U!.name} has PCIe 4.0 lanes only`;
      out.push({
        categories: byBoard ? ['mobo', 'stor'] : ['cpu', 'stor'],
        title: `Drive${slow.length > 1 ? 's' : ''} will run below full speed`,
        message: `The PCIe 5.0 drive${slow.length > 1 ? 's' : ''} will run at PCIe 4.0 speed at best, because ${who}`,
        fix: 'It still works. A PCIe 4.0 drive costs less and is just as fast here',
      });
    }
  }
  if (U && !L) {
    out.push({
      categories: ['cpu', 'cool'],
      title: 'No CPU cooler yet',
      message: 'Many CPUs, including most unlocked (K, X and X3D) ones, come without a cooler',
      fix: "Add a cooler, unless the CPU's box lists one",
    });
  }
  return out;
}

/** Board footprint for drawing. */
export const boardSize = (m: Part<MoboSpecs>): [number, number] => m.specs.dim ?? BOARD_SIZE[m.specs.ff];
