/**
 * The parts nearly every case has, drawn from each case's own measurements (caseStyles.ts): the rear with its I/O
 * opening, expansion slots, fan vent and power supply opening, the motherboard tray with cable holes, the power supply
 * shroud, feet, front ports and glass panels.
 */
import { boardHoles } from './boardHoles';
import type { TrayDetails, TrayOpening } from './caseDetails';
import { REAR_VIEW, type MoboPort } from './moboLayout';
import { SLOT1_MM, SLOT_PITCH_MM, type FormFactor } from '@pcbuilder/shared';
import * as THREE from 'three';
import type { CaseKit, Face, FaceId, Hole, Pattern, Rect } from './caseKit';

/** Where the parts of this build sit in the case (case mm), so openings line up with what shows through them. */
export interface CaseLayout {
  /** The board's top-left corner. */
  bd: { x: number; y: number };
  /** Face of the motherboard, from the far side panel. */
  boardZ: number;
  /** Board sizes the case takes, and the size its standoffs are set for: the board in it, or the largest it takes. */
  boards: { takes: FormFactor[]; set: FormFactor };
  /** Rear fan: centre height, centre depth (from the far side panel) and the largest size it takes. */
  rear: { y: number; z: number; size: number } | null;
  /** Rear opening of the power supply [z0, y0, z1, y1], when its end faces the back. */
  psu: Rect | null;
  /** Where the screws that hold the power supply go through the back [z, y], and whether they are in. */
  psuScrews: { at: [number, number][]; fitted: boolean };
  /** Where a power supply standing in the open starts, from the back (Core P3). */
  psuFrom?: number;
  /** Slots (0 = nearest the CPU) taken by the graphics card, whose covers are out. */
  taken: [number, number] | null;
  /** Whether the card stands on edge facing the glass. */
  vertical: boolean;
  /** Card slots a bracket kit for a vertical card hooks into, whose covers are out: from the lowest up. */
  kit?: number;
  /** The motherboard filling the I/O opening: its ports where they have been read, their picture, and how far down the case it starts. */
  board: { top: number; ports: MoboPort[]; shield: string; photo: HTMLImageElement | null } | null;
  /** Where the tray ends towards the front. */
  trayEnd: number;
  /** Where the shroud ends towards the front, when the case has one, and its top; `side` where its side runs on further. */
  shroud: { x1: number; y: number; side?: number } | null;
}

const inset = ([a, b, c, d]: Rect, n: number): Rect => [a + n, b + n, c - n, d - n];

/**
 * The power supply's opening: a rectangle with a 10 mm tab left standing round each screw, at a corner or part way along
 * an edge.
 */
export function withTabs([a, b, c, d]: Rect, screws: [number, number][]): [number, number][] {
  const T = 5;
  const near = (p: number, q: number) => Math.abs(p - q) < 2 * T;
  const corners: [number, number][] = [[a, b], [c, b], [c, d], [a, d]];
  const atCorner = ([u, v]: [number, number]) => corners.some(([x, y]) => near(u, x) && near(v, y));
  const out: [number, number][] = [];
  corners.forEach(([x, y], i) => {
    /** Going round clockwise: along the top and bottom edge, or down and up the sides. */
    const flat = i % 2 === 0;
    const way = i < 2 ? 1 : -1;
    const into = i === 0 || i === 3 ? 1 : -1;
    const s = screws.find(([u, v]) => near(u, x) && near(v, y));
    if (s) {
      const [u, v] = [s[0] + (x === a ? T : -T), s[1] + (y === b ? T : -T)];
      out.push(...((flat ? [[x, v], [u, v], [u, y]] : [[u, y], [u, v], [x, v]]) as [number, number][]));
    } else out.push([x, y]);
    const along = screws.filter((q) => (flat ? near(q[1], y) : near(q[0], x)) && !atCorner(q)).sort((p, q) => way * (flat ? p[0] - q[0] : p[1] - q[1]));
    for (const [u, v] of along) {
      if (flat) out.push([u - way * T, y], [u - way * T, v + into * T], [u + way * T, v + into * T], [u + way * T, y]);
      else out.push([x, v - way * T], [u + into * T, v - way * T], [u + into * T, v + way * T], [x, v + way * T]);
    }
  });
  return out;
}

export interface BackSpec {
  /** 1 where the card's slots are on a bracket of their own: nothing round the board's ports, and the fans that way are screwed on elsewhere (Tower 300). */
  bare?: 1;
  /** With `bare`: 1 where nothing at all stands behind the board's ports, not even its own shield (Core P3). */
  open?: 1;
  slots: number;
  /** The fan vent's pattern, and its outline when it isn't the fan's circle. */
  vent: Pattern;
  ventShape?: 'round' | 'square';
  /** 1 where the fan's opening is one of the `cuts`, with nothing over it (NCORE 100: its outer panel does that). */
  ventOpen?: 1;
  /** Solid or vented slot covers. */
  covers: Pattern | null;
  /** Width of the covers, where they aren't full height. */
  slotW?: number;
  /** Where the upright slots sit [z0, y0, z1, y1], when measured. */
  vertAt?: Rect;
  /** Vertical slots beside the main ones: how many. */
  vertical?: number;
  /** The slot block is one piece that turns for a vertical card (Lancool 216). */
  rotates?: 1;
  /** The vent's own outline, where it isn't just the fan's square. */
  ventPts?: [number, number][];
  /** Painted like the inside (the North's back is dark grey on both colours). */
  mat?: 'shell' | 'inner';
  /** Extra perforated areas [z0, y0, z1, y1]. */
  areas?: { r: Rect; p: Pattern; rad?: number }[];
  /** The maker's own screw slots and holes for the fan. */
  cuts?: Hole[];
  /** Where the fan's bracket is screwed on [z, y], where that isn't at the fan's own corners (AIR 5400). */
  ventScrews?: [number, number][];
  /** Where the panel ends on the glass side (mm from the far side), where the glass turns in across the back (AIR 5400). */
  to?: number;
  /** Thumbscrews holding the side panels: heights, on both edges. */
  screws?: number[];
  screwLen?: number;
  /** Corner radius of the panel. */
  rad?: number;
  /** Cut short at the top and bottom, where the case's edges slope (GT502). */
  cut?: number;
  /** Where the panel starts (mm down), where a sloping roof ends above it (Meshify 3). */
  from?: number;
  /** The panel's outline [mm from the far side, mm down], where it isn't a rectangle (Torrent). */
  outline?: [number, number][];
  /** How much higher (mm) the lower edge is on the far side, where the case's floor slopes (NV7). */
  tilt?: number;
  /** Covers in the case's colour, black, or a colour of their own. */
  coverMat?: 'shell' | 'dark' | 'inner' | `#${string}`;
  /** The part round the board's ports and the slots (and vents that lie in it), where it is pressed in: how deep (mm), and its outline of upright and level edges (7000D). */
  sunk?: { d: number; pts: [number, number][] };
}

/** The back panel. */
export function back(k: CaseKit, L: CaseLayout, s: BackSpec) {
  const { W, m } = k;
  const holes: Hole[] = [];
  /** What the ports and slots are cut in: the panel, or the part of it that is pressed in. */
  const near: Hole[] = s.sunk ? [] : holes;
  const f: Face = s.sunk ? k.corner([k.rx + s.sunk.d, W], [k.rx + s.sunk.d, 0]) : 'back';
  /** The same for a vent or slot: by whether its middle is in the pressed-in part. */
  const deep = (o: Hole) => {
    if (!s.sunk) return false;
    const pts: [number, number][] = 'pts' in o ? o.pts : 'c' in o ? [o.c] : [[o.r[0], o.r[1]], [o.r[2], o.r[3]]];
    const mid = (i: 0 | 1) => (Math.min(...pts.map((p) => p[i])) + Math.max(...pts.map((p) => p[i]))) / 2;
    const [u, v] = [mid(0), mid(1)];
    return s.sunk.pts.reduce((n, [a, b], i, all) => {
      const [c, d] = all[(i + 1) % all.length]!;
      return b > v !== d > v && u < a + ((v - b) / (d - b)) * (c - a) ? !n : n;
    }, false);
  };
  const cutIn = (o: Hole) => (deep(o) ? near : holes).push(o);
  // A card's bracket sits 6 mm lower than the middle of its slot: so do the covers in ten of Lian Li's CAD files (4.5 to 7 mm).
  const slotV = (i: number) => L.bd.y + SLOT1_MM + i * SLOT_PITCH_MM + 6;
  // Rear I/O opening: 158.75 x 44.45 mm (ATX), ending just above the first slot. The two must not touch: a plate with
  // overlapping holes is drawn with neither.
  const ioEnd = slotV(0) - 13;
  const io: Rect = [L.boardZ - 3, ioEnd - 158.75, L.boardZ + 41.5, ioEnd];
  if (!s.bare) near.push({ r: io });
  const z0 = L.boardZ + 2;
  const z1 = Math.min(W - 14, L.boardZ + (s.slotW ?? 108) + 2);
  const block: Rect = [z0, slotV(0) - 10.5, z1, slotV(s.slots - 1) + 10.5];
  if (s.slots) near.push({ r: block });
  if (s.vertical) cutIn({ r: vertBlock(k, L, s, z1) });
  if (L.psu) {
    // Where the last slot comes down to the power supply, its opening starts just under it.
    const [a, b, c, d] = L.psu;
    const meet = s.slots && !s.sunk && a < block[2] && c > block[0] && b < block[3] + 1.5 && d > block[3];
    holes.push({ pts: withTabs([a, meet ? block[3] + 1.5 : b, c, d], L.psuScrews.at) });
    for (const [z, y] of L.psuScrews.at) {
      if (L.psuScrews.fitted) (k.disc('back', z, y, 3.6, 0, 1.8, m.metal, 3), k.disc('back', z, y, 1.5, 1.8, 1.9, m.dark));
      else holes.push({ c: [z, y], rad: 1.9 });
    }
  }
  if (L.rear && !s.bare && !s.ventOpen) {
    // Never into the I/O opening or past the panel's edge.
    const { y, z, size } = L.rear;
    const r = Math.min(size / 2 - 3, W - 7 - z);
    const sq: Rect = [z - r, y - r, z + r, y + r];
    const cut = Math.max(sq[0], io[2] + 3);
    if (s.ventPts) {
      const o: Hole = { pts: s.ventPts };
      cutIn(o);
      k.mesh(deep(o) ? f : 'back', s.ventPts, -0.8, s.vent, [], 0, m[s.mat ?? 'shell']);
    } else if (s.ventShape === 'square' || cut > z - r * 0.8) {
      const rr: Rect = [cut, sq[1], sq[2], sq[3]];
      holes.push({ r: rr, rad: 14 });
      k.mesh('back', rr, -0.8, s.vent, [], 14);
    } else {
      holes.push({ c: [z, y], rad: r });
      k.mesh('back', sq, -0.8, s.vent, [], r);
    }
    const on = deep({ c: [z, y], rad: 1 }) ? f : 'back';
    if (s.ventScrews) for (const [a, b] of s.ventScrews) (k.disc(on, a, b, 4.4, -0.2, 0.4, m[s.mat ?? 'shell']), k.disc(on, a, b, 2.8, 0.4, 1.8, m.metal));
    else for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
      const o = (size === 140 ? 124.5 : size === 92 ? 82.5 : 105) / 2;
      if (z + a * o > io[2] + 5 && z + a * o < W - 5) k.disc(on, z + a * o, y + b * o, 3.4, 0, 1.6, m.dark, 2.6);
    }
  }
  for (const a of s.areas ?? []) {
    const o: Hole = { r: a.r, rad: a.rad ?? 2 };
    cutIn(o);
    k.mesh(deep(o) ? f : 'back', a.r, -0.8, a.p, [], a.rad ?? 2);
  }
  for (const c of s.cuts ?? []) cutIn(c);
  if (s.sunk) holes.push({ pts: s.sunk.pts });
  k.plate('back', s.outline ?? (s.tilt ? [[0, 0], [W, 0], [W, k.floor], [0, k.floor - s.tilt]] : [0, s.from ?? s.cut ?? 0, s.to ?? W, k.floor - (s.cut ?? 0)]), -1.5, 0, m[s.mat ?? 'shell'], holes, s.outline ? 0 : (s.rad ?? 2));
  if (s.sunk) {
    const { d, pts } = s.sunk;
    const m1 = m[s.mat ?? 'shell'];
    k.plate(f, pts, -1.5, 0, m1, near);
    pts.forEach(([a, b], i) => {
      const [c, e] = pts[(i + 1) % pts.length]!;
      k.box('back', [Math.min(a, c) - 0.6, Math.min(b, e) - 0.6, Math.max(a, c) + 0.6, Math.max(b, e) + 0.6], -d - 1.5, -0.1, m1);
    });
  }
  // A folded lip round the I/O and slot openings.
  if (s.slots) frame(k, f, block, 2, -1.5, 0.6, m[s.mat ?? 'shell']);
  if (L.board && !s.open) ioShield(k, f, io, L.boardZ, L.board);

  const cover = s.coverMat?.startsWith('#') ? k.paint(s.coverMat) : m[(s.coverMat as 'shell' | undefined) ?? 'shell'];
  for (let i = 0; i < s.slots; i++) {
    const r: Rect = [z0 + 2, slotV(i) - 9.1, z1 - 2, slotV(i) + 9.1];
    if (L.kit && i < 7 && i >= Math.min(7, s.slots) - L.kit) continue;
    if (L.taken && !L.vertical && i >= L.taken[0] && i <= L.taken[1]) cardBracket(k, f, r, i === L.taken[0]);
    else slotCover(k, f, r, s.covers, cover, false);
  }
  if (s.vertical) {
    const b = vertBlock(k, L, s, z1);
    for (let i = 0; i < s.vertical; i++) {
      if (L.vertical && !L.kit && i >= s.vertical - (L.taken ? L.taken[1] - L.taken[0] + 1 : 0)) continue;
      slotCover(k, deep({ r: b }) ? f : 'back', [b[0] + 1.2 + i * SLOT_PITCH_MM, b[1] + 2, b[0] + 1.2 + i * SLOT_PITCH_MM + 18.2, b[3] - 2], s.covers, cover, true);
    }
  }
  if (s.rotates) for (const [u, v] of [[block[0] - 4, block[1] - 6], [block[2] + 5, block[1] - 6], [block[0] - 4, block[3] + 6], [block[2] + 5, block[3] + 6]] as const) k.disc('back', u, v, 3, 0, 1.8, m.metal);
  // Screws down the slot block's outer edge.
  for (let i = 0; i < s.slots; i++) if (z1 + 6 < W - 5 && !s.sunk && !s.open) k.disc('back', z1 + 6, slotV(i), 2.8, 0, 2.4, m.metal);
  for (const v of s.screws ?? []) for (const u of [5.5, W - 5.5]) thumb(k, 'back', u, v, s.screwLen);
}
const vertBlock = (k: CaseKit, L: CaseLayout, s: BackSpec, z1: number): Rect => {
  if (s.vertAt) return s.vertAt;
  const w = s.vertical! * SLOT_PITCH_MM + 1.5;
  const u1 = Math.min(k.W - 8, z1 + 14 + w);
  const v0 = L.bd.y + SLOT1_MM - 6;
  return [u1 - w, v0, u1, v0 + 116];
};

/** The motherboard's own shield in the I/O opening, with its ports, or a typical spread where they have not been read. */
function ioShield(k: CaseKit, f: Face, [a, b, c, d]: Rect, z: number, board: NonNullable<CaseLayout['board']>) {
  const { m } = k;
  const u = (a + c) / 2;
  if (board.ports.length) {
    k.plate(f, [a + 0.6, b + 0.6, c - 0.6, d - 0.6], -2.4, -1.7, k.paint(board.shield));
    if (board.photo) rearPicture(k, f, [a + 0.6, b + 0.6, c - 0.6, d - 0.6], z, board.top, board.photo);
    for (const p of board.ports) {
      const [w, h] = [p.z1 - p.z0, p.h];
      // Moved a little where the reading puts it over the opening's edge.
      const u0 = Math.max(a + 1.2, Math.min(c - 1.2 - w, z + p.z0));
      const v0 = Math.max(b + 1.2, Math.min(d - 1.2 - h, board.top + p.y));
      const r: Rect = [u0, v0, u0 + w, v0 + h];
      const [x, y] = [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2];
      if (board.photo) {
        // The picture shows what is in them: only what stands out is drawn over it.
        const rad = Math.min(w, h) / 2;
        if (/wifi|antenna/i.test(p.t) && Math.max(w, h) < rad * 2.4) (k.disc('back', x, y, rad * 0.86, -1.7, 5, k.paint('#b08a3c', { metalness: 0.8, roughness: 0.35 })), k.disc('back', x, y, rad * 0.5, 5, 5.1, m.rubber));
        else if (/audio|jack|ps\/?2|button|wifi|antenna/i.test(p.t)) continue;
        else k.plate('back', r, -1.7, -1.1, m.metal, [{ r: inset(r, 0.6), rad: /usb-?c|type-?c|thunderbolt|usb4/i.test(p.t) ? rad - 0.7 : 0.4 }], /usb-?c|type-?c|thunderbolt|usb4/i.test(p.t) ? rad - 0.1 : 0.6);
        continue;
      }
      const inner = p.c ? k.paint(p.c) : m.rubber;
      if (/audio|jack|wifi|antenna|ps\/?2|button/i.test(p.t)) {
        const rad = Math.min(w, h) / 2;
        k.disc(f, x, y, rad, -1.7, /wifi|antenna/i.test(p.t) ? 5 : -1.2, /wifi|antenna/i.test(p.t) ? k.paint('#b08a3c') : /button/i.test(p.t) ? inner : m.metal);
        if (!/button/i.test(p.t)) k.disc(f, x, y, rad * 0.5, -1.2, /wifi|antenna/i.test(p.t) ? 5.1 : -1.1, inner);
        continue;
      }
      // A metal shell with its mouth, and the coloured tongue in it.
      const round = /usb-?c|type-?c|thunderbolt|usb4/i.test(p.t) ? Math.min(w, h) / 2 - 0.1 : 0.6;
      k.plate(f, r, -1.7, -1.2, m.metal, [], round);
      k.plate(f, inset(r, 0.9), -1.2, -1.1, m.rubber, [], Math.max(0.3, round - 0.9));
      if (/usb/i.test(p.t) && round < 1) k.box(f, w > h ? [r[0] + 1.6, y - 0.4, r[2] - 1.6, y + 1.2] : [x - 0.4, r[1] + 1.6, x + 1.2, r[3] - 1.6], -1.1, -1, inner);
    }
    return;
  }
  k.plate(f, [a + 0.6, b + 0.6, c - 0.6, d - 0.6], -2.4, -1.7, m.dark);
  const at = (v: number, h: number, w: number, mt: THREE.Material, du = 0) => k.box(f, [u + du - w / 2, b + v, u + du + w / 2, b + v + h], -1.7, -1.2, mt);
  // Down the opening: video, four USB, USB and network, more USB, Wi-Fi and audio.
  at(10, 15, 5.5, m.metal, -9);
  at(30, 6.5, 14, m.metal, -7);
  for (const v of [44, 53, 68, 77, 104, 113]) (at(v, 6, 14, m.metal, -7), at(v + 1.4, 3.2, 12, v < 60 ? m.lamp : m.rubber, -7));
  at(86, 13, 15, m.metal, -7);
  at(87.5, 10, 12, m.rubber, -7);
  for (const v of [128, 140]) for (const du of [-11, 2]) (k.disc(f, u + du, b + v, 3.6, -1.7, -1.2, m.metal), k.disc(f, u + du, b + v, 1.8, -1.2, -1.1, m.rubber));
}

/** The maker's picture of the rear ports (REAR_VIEW) where it falls in the opening: along the board downwards, off it to the glass. */
function rearPicture(k: CaseKit, f: Face, [a, b, c, d]: Rect, z: number, top: number, img: HTMLImageElement) {
  const V = REAR_VIEW;
  const [u0, v0, u1, v1] = [Math.max(a, z + V.z0), Math.max(b, top + V.y0), Math.min(c, z + V.z1), Math.min(d, top + V.y1)];
  if (u1 - u0 < 5 || v1 - v0 < 5) return;
  const t = k.reg.tex(new THREE.Texture(img));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  const g = new THREE.PlaneGeometry(u1 - u0, v1 - v0).translate((u0 + u1) / 2, -(v0 + v1) / 2, -1.68);
  const [pos, uv] = [g.attributes.position!, g.attributes.uv!];
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (-pos.getY(i) - top - V.y0) / (V.y1 - V.y0), (pos.getX(i) - z - V.z0) / (V.z1 - V.z0));
  k.put(f, g, k.paint('#ffffff', { map: t, alphaTest: 0.5, metalness: 0.25 }));
}

/** A graphics card's bracket: display sockets on the first slot, vents on the rest. */
function cardBracket(k: CaseKit, f: Face, [a, b, c, d]: Rect, first: boolean) {
  const { m } = k;
  k.plate(f, [a, b, c, d], -1.2, -0.3, m.metal);
  const v = (b + d) / 2;
  if (first) for (let i = 0; i < 4; i++) k.plate(f, [a + 14 + i * 22, v - 2.8, a + 30 + i * 22, v + 2.8], -0.3, -0.1, m.dark, [], 1);
  else for (let u = a + 14; u < c - 14; u += 6) k.box(f, [u, v - 5, u + 3.4, v + 5], -0.3, -0.2, m.dark);
}

function slotCover(k: CaseKit, f: Face, r: Rect, p: Pattern | null, m: THREE.Material, tall: boolean) {
  const v = tall ? ([r[0] + 4, r[1] + 10, r[2] - 4, r[3] - 10] as Rect) : ([r[0] + 10, r[1] + 4, r[2] - 10, r[3] - 4] as Rect);
  // Bars with a height of their own: one row of upright holes along the middle.
  if (p?.k === 'bars' && p.q && !tall) [v[1], v[3]] = [(r[1] + r[3] - p.q) / 2, (r[1] + r[3] + p.q) / 2];
  k.plate(f, r, -1.2, -0.2, m, p ? [{ r: v, rad: p.k === 'bars' && p.q ? 0 : 2 }] : []);
  // Rows of bricks start afresh on each cover, two to a cover.
  const at: [number, number] | undefined = p?.k === 'brick' && !tall && !p.at ? [v[0], (v[1] + v[3] - (p.q ?? p.p)) / 2] : p?.at;
  if (p) k.mesh(f, v, -0.7, { ...p, at }, [], 2, m);
}

/** A knurled thumbscrew. */
export function thumb(k: CaseKit, f: FaceId, u: number, v: number, len = 6) {
  k.disc(f, u, v, 4.4, len * 0.35, len, k.m.dark, 4.1);
  k.disc(f, u, v, 2.6, 0, len * 0.35, k.m.metal);
}

/** Four strips round a rectangle, `w` wide, outside it. */
export function frame(k: CaseKit, f: Face, [a, b, c, d]: Rect, w: number, d0: number, d1: number, m: THREE.Material) {
  k.box(f, [a - w, b - w, c + w, b], d0, d1, m);
  k.box(f, [a - w, d, c + w, d + w], d0, d1, m);
  k.box(f, [a - w, b, a, d], d0, d1, m);
  k.box(f, [c, b, c + w, d], d0, d1, m);
}

export interface FootSpec {
  /** Outline seen from below, along and across the case (mm), and how far it holds the case off the desk. */
  len: number;
  wid: number;
  h: number;
  /** Distance of the front and rear pairs' outer ends from the case's ends, and of their outer sides from its sides. */
  front: number;
  rear: number;
  side: number;
  rad?: number;
  /** A trim colour base with a rubber pad under it. */
  cap?: 'shell' | 'dark' | 'metal' | 'trim';
  /** How far the outer and inner ends slope in towards the desk (mm). */
  slope?: [number, number];
  /** Its sizes at the front, where the front pair differs or is part of the front panel (null). */
  frontPair?: null;
  /** A single rail across the full width at each end instead of two feet. */
  rail?: 1;
}
export function feet(k: CaseKit, s: FootSpec) {
  const { D, W, m } = k;
  const pad = Math.min(3, s.h * 0.3);
  for (const u of s.frontPair === null ? [s.rear] : [s.rear, D - s.front - s.len])
    for (const v of s.rail ? [s.side] : [s.side, W - s.side - s.wid]) {
      const r: Rect = [u, v, u + s.len, v + (s.rail ? W - 2 * s.side : s.wid)];
      if (s.slope) {
        // Drawn from the side: straight-topped, its ends sloping in.
        const [a, b] = u === s.rear ? s.slope : [s.slope[1], s.slope[0]];
        const at = (y: number): [number, number][] => [[r[0] + (a * y) / s.h, k.floor + y], [r[2] - (b * y) / s.h, k.floor + y]];
        const band = (y0: number, y1: number, m1: THREE.Material) => k.plate('side', [at(y0)[0]!, at(y0)[1]!, at(y1)[1]!, at(y1)[0]!], r[1] - W, r[3] - W, m1);
        band(0, s.h - pad, m[s.cap ?? 'dark']);
        band(s.h - pad, s.h, m.rubber);
        continue;
      }
      k.plate('bottom', r, 0, s.h - pad, m[s.cap ?? 'dark'], [], s.rad ?? 4);
      k.plate('bottom', inset(r, Math.min(3, s.wid * 0.12)), s.h - pad, s.h, m.rubber, [], s.rad ?? 4);
    }
}

/** What stands at a place on the ports strip: USB sockets lie along the strip unless `cross`. */
export type Port = 'usb' | 'usb3' | 'usbY' | 'c' | 'cY' | 'jack' | 'power' | 'reset' | 'button' | 'led';
/**
 * Front ports in a line: [what, position along the line, and size for buttons]. `at` is the fixed coordinate; `along`
 * says which way the line runs on that side.
 */
export function ports(k: CaseKit, f: Face, along: 'u' | 'v', at: number, list: [Port, number, number?][], d = 0, cross = false) {
  const { m } = k;
  const flat = (p: number, l: number, w: number): Rect => (along === 'u' ? [p - l / 2, at - w / 2, p + l / 2, at + w / 2] : [at - w / 2, p - l / 2, at + w / 2, p + l / 2]);
  const turned = (p: number, l: number, w: number): Rect => (along === 'v' ? [at - l / 2, p - w / 2, at + l / 2, p + w / 2] : [p - w / 2, at - l / 2, p + w / 2, at + l / 2]);
  for (const [t, p, s] of list) {
    const [u, v] = along === 'u' ? [p, at] : [at, p];
    const rect = cross ? turned : flat;
    if (t === 'usb' || t === 'usb3' || t === 'usbY') {
      // USB-A: a 13 x 5.6 mm socket in a thin rim, with its tongue.
      k.plate(f, rect(p, 14.6, 7.2), d, d + 0.5, m.metal, [{ r: rect(p, 13, 5.6) }], 1);
      k.box(f, rect(p, 13, 5.6), d, d + 0.15, m.dark);
      const [a, b, c, e] = rect(p, 11.6, 2);
      k.box(f, c - a > e - b ? [a, b - 1, c, e - 1] : [a - 1, b, c - 1, e], d + 0.15, d + 0.4, t === 'usb3' ? m.lamp : t === 'usbY' ? m.accent : m.rubber);
    } else if (t === 'c' || t === 'cY') {
      k.plate(f, rect(p, 10.4, 4.6), d, d + 0.5, m.metal, [{ r: rect(p, 9, 3.2), rad: 1.6 }], 2.3);
      k.plate(f, rect(p, 9, 3.2), d, d + 0.15, m.dark, [], 1.6);
      k.box(f, rect(p, 6.4, t === 'cY' ? 1.4 : 0.7), d + 0.15, d + 0.35, t === 'cY' ? m.accent : m.metal);
    } else if (t === 'jack') {
      k.disc(f, u, v, 3.6, d, d + 0.5, m.metal);
      k.disc(f, u, v, 1.9, d + 0.5, d + 0.6, m.dark);
    } else if (t === 'led') k.disc(f, u, v, 1.2, d, d + 0.4, m.logo);
    else {
      const r = (s ?? (t === 'power' ? 14 : 6)) / 2;
      k.disc(f, u, v, r + 0.8, d, d + 0.2, m.dark);
      k.disc(f, u, v, r, d + 0.2, d + 1.2, m.trim);
      if (t === 'power') {
        k.ring(f, u, v, r * 0.4, 0.35, d + 1.2, m.logo);
        k.box(f, [u - 0.4, v - r * 0.55, u + 0.4, v - r * 0.1], d + 1.2, d + 1.6, m.logo);
      }
    }
  }
}

/** A glass panel with its printed border (widths left, top, right, bottom), from depth d0 to d1. */
export function glassPanel(k: CaseKit, f: Face, r: Rect, d0: number, d1: number, frit: [number, number, number, number] | null, rad = 1, border = k.m.frit) {
  k.plate(f, r, d0, d1, k.m.glass, [], rad);
  if (frit) {
    const [a, b, c, d] = r;
    k.plate(f, r, d0 - 0.5, d0 - 0.1, border, [{ r: [a + frit[0], b + frit[1], c - frit[2], d - frit[3]], rad: 2 }], rad);
  }
}

export interface TraySpec {
  /** The colour of the rubber round the cable holes, where it is neither black nor white (Flux Pro Noctua Edition). */
  rubber?: string;
  /**
   * Cable holes in the tray [x0, y0, x1, y1], with a rubber grommet or bare. Cases whose tray has been measured have
   * theirs in caseDetails.ts instead (`open`).
   */
  holes?: { r: Rect; rad?: number; grommet?: 1 }[];
  /** A vertical cover in front of the cable holes: [x0, x1], how far it stands off the tray, and its colour. */
  bar?: { x: [number, number]; y: [number, number]; d: number; m: 'shell' | 'dark' | 'inner' };
  /** A raised cover plate with rubber grommets in it, standing d off the tray. */
  plate?: { r: Rect; d: number; holes: Rect[] };
  /** Where the tray ends downwards, when it stops above a chamber for the power supply (H7 Flow). */
  bottom?: number;
  /** The tray's own outline, where it leaves the power supply open from behind (Torrent). */
  outline?: [number, number][];
  /** Its rear corners cut off, where the case's edges slope (GT502). */
  cut?: number;
  /** Outlines pressed into the tray (SSD mounts). */
  marks?: Rect[];
  /** Perforated areas of the tray. */
  areas?: { r: Rect; p: Pattern }[];
}
export function tray(k: CaseKit, L: CaseLayout, s: TraySpec, more: TrayDetails = {}, white = false, plain = false) {
  const { m } = k;
  const y1 = s.bottom ?? k.floor - 3;
  const inside = ({ r }: { r: Rect }) => r[0] > 5 && r[2] < L.trayEnd - 2 && r[1] > 5 && r[3] < y1 - 2;
  const hs = (s.holes ?? []).filter(inside);
  const as = (s.areas ?? []).filter(inside);
  const cuts = [...(more.open ?? []).map((o) => (o.rim ? shrink(o, o.rim) : o)), ...(more.cuts ?? [])];
  const [x0, c] = [k.rx + 3, s.cut ?? 0];
  k.plate('tray', s.outline ?? (c ? [[x0 + c, 3], [L.trayEnd, 3], [L.trayEnd, y1], [x0 + c, y1], [x0, y1 - c], [x0, 3 + c]] : [x0, 3, L.trayEnd, y1]), -2, 0, m.inner, [...hs.map((h) => ({ r: h.r, rad: h.rad ?? 4 })), ...as.map((a) => ({ r: a.r, rad: 3 })), ...cuts]);
  for (const a of as) k.mesh('tray', a.r, -1, a.p, [], 3, m.inner);
  for (const h of hs) {
    if (!h.grommet) continue;
    k.plate('tray', inset(h.r, -2.5), 0, 1.4, m.rubber, [{ r: inset(h.r, 1.5), rad: 4 }], 6);
    // The rubber flaps, cut across the middle.
    const [a, b, c, d] = h.r;
    const mid = (a + c) / 2;
    const up = d - b > c - a;
    if (up) (k.box('tray', [a, b, mid - 0.5, d], -0.6, 0, m.rubber), k.box('tray', [mid + 0.5, b, c, d], -0.6, 0, m.rubber));
    else (k.box('tray', [a, b, c, (b + d) / 2 - 0.5], -0.6, 0, m.rubber), k.box('tray', [a, (b + d) / 2 + 0.5, c, d], -0.6, 0, m.rubber));
  }
  if (s.plate) {
    const { r, d, holes } = s.plate;
    k.plate('tray', r, 0, d, m.inner, [], 5);
    for (const h of holes) grommet(k, h, d);
  }
  for (const r of s.marks ?? []) frame(k, 'tray', inset(r, 1), 1, 0, 0.8, m.inner);
  if (s.bar) k.box('tray', [s.bar.x[0], s.bar.y[0], s.bar.x[1], s.bar.y[1]], 0, s.bar.d, m[s.bar.m]);
  for (const o of more.open ?? []) if (o.rim) sleeve(k, o, o.rim, o.slit ?? 'grid', white && !!o.white, 'tray', 0, plain, s.rubber);
  standoffs(k, L, [...hs, ...as], more.open ?? [], y1);
  for (const q of [...hs, ...(s.plate?.holes ?? []).map((r): Hole => ({ r })), ...(more.open ?? []), ...(more.cuts ?? [])]) {
    const r: Rect = 'r' in q ? q.r : 'c' in q ? [q.c[0] - q.rad, q.c[1] - q.rad, q.c[0] + q.rad, q.c[1] + q.rad] : bounds(q.pts);
    if (within(q, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2)) k.cableHoles.push({ r });
  }
  if (more.flaps) for (const q of more.press ?? []) k.cableHoles.push({ r: typeof q[0] === 'number' ? (q as Rect) : bounds(q as [number, number][]) });
  if (s.bar) k.cableHoles.push({ r: [s.bar.x[0], s.bar.y[0], s.bar.x[1], s.bar.y[1]], cover: s.bar.d });
  trayDetails(k, more);
}

/** The standoffs a board is screwed to, and the bare threaded holes for the other board sizes the case takes. */
function standoffs(k: CaseKit, L: CaseLayout, holes: { r: Rect }[], open: Hole[], y1: number) {
  const { m } = k;
  const spots = (ff: FormFactor) => boardHoles(ff).map(([x, y]): [number, number] => [L.bd.x + x, L.bd.y + y]);
  const solid = ([x, y]: [number, number]) => x < L.trayEnd - 4 && y < y1 - 4 && !holes.some(({ r: [a, b, c, d] }) => x > a - 3 && x < c + 3 && y > b - 3 && y < d + 3) && !open.some((h) => within(h, x, y));
  const set = spots(L.boards.set).filter(solid);
  for (const [x, y] of set) {
    // A 6-32 brass standoff: a hexagon 6 mm across, its thread open at the top.
    k.hex('tray', x, y, 3.2, 0, 6, m.brass);
    k.disc('tray', x, y, 1.6, 6, 6.1, m.dark);
  }
  const seen = [...set];
  for (const [x, y] of L.boards.takes.flatMap(spots).filter(solid)) {
    if (seen.some(([a, b]) => Math.hypot(a - x, b - y) < 1)) continue;
    seen.push([x, y]);
    tap(k, x, y);
  }
}

/** A threaded hole in a small raised collar. */
function tap(k: CaseKit, x: number, y: number) {
  k.disc('tray', x, y, 2.5, 0, 0.5, k.m.inner);
  k.disc('tray', x, y, 1.5, 0.5, 0.6, k.m.dark);
}

/** Tie bridges, hooks, screws and holes, measured case by case (caseDetails.ts). */
function trayDetails(k: CaseKit, s: TrayDetails) {
  const { m } = k;
  /** A strap of steel over a slot each side of it, its ends bent down into the tray. */
  const tie = (x: number, y: number, len: number, up: boolean) => {
    const r = (a: number, b: number, c: number, d: number): Rect => (up ? [x + b, y + a, x + d, y + c] : [x + a, y + b, x + c, y + d]);
    const [h, w] = [len / 2, Math.min(2.6, len / 5)];
    k.plate('tray', r(-h, -w - 2.2, h, w + 2.2), 0, 0.12, m.dark, [], 1);
    k.box('tray', r(-h, -w, h, w), 1.6, 2.6, m.inner);
    for (const e of [-1, 1]) k.box('tray', r(e < 0 ? -h : h - 1.6, -w, e < 0 ? -h + 1.6 : h, w), 0, 1.6, m.inner);
  };
  for (const [x, y, l] of s.tiesU ?? []) tie(x, y, l, false);
  for (const [x, y, l] of s.tiesV ?? []) tie(x, y, l, true);
  for (const [x, y] of s.hooks ?? []) {
    k.plate('tray', [x - 6.5, y - 4, x + 6.5, y + 4], 0, 0.12, m.dark, [], 3);
    k.box('tray', [x - 5, y - 4, x + 5, y - 2.8], 0, 3.4, m.inner);
    k.plate('tray', [x - 5, y - 4, x + 5, y + 3], 2.4, 3.4, m.inner, [], 2.5);
  }
  const head = (x: number, y: number, r: number, d: number, mt: THREE.Material) => {
    k.disc('tray', x, y, r, d, d + 1.4, mt, r * 0.82);
    k.box('tray', [x - r * 0.5, y - 0.4, x + r * 0.5, y + 0.4], d + 1.4, d + 1.45, m.dark);
    k.box('tray', [x - 0.4, y - r * 0.5, x + 0.4, y + r * 0.5], d + 1.4, d + 1.45, m.dark);
  };
  for (const [x, y] of s.screws ?? []) {
    k.ring('tray', x, y, 4.4, 0.5, 0, m.inner);
    head(x, y, 3, 0, m.metal);
  }
  for (const [x, y] of s.wells ?? []) {
    k.ring('tray', x, y, 12, 0.7, 0, m.inner);
    k.disc('tray', x, y, 5, 0, 3.4, m.dark, 4.6);
    head(x, y, 3, 3.4, m.metal);
  }
  for (const [x, y] of s.taps ?? []) tap(k, x, y);
  for (const [x, y, r] of s.holes ?? []) k.disc('tray', x, y, r, 0, 0.12, m.dark);
  for (const [x, y] of s.keys ?? []) {
    k.disc('tray', x, y, 5.6, 0, 0.12, m.dark);
    k.plate('tray', [x - 11, y - 2, x, y + 2], 0, 0.12, m.dark, [], 2);
  }
  if (s.press?.length) {
    const edge = k.paint(k.shade(-0.3, m.inner));
    for (const r of s.press) {
      if (isRect(r)) k.plate('tray', r, 0, 0.3, edge, [{ r: inset(r, 0.7), rad: 3 }], 3.5);
      else k.plate('tray', r, 0, 0.3, edge, [{ pts: insetPts(r, 0.7) }]);
    }
  }
  for (const [t, x, y, h] of s.etch ?? []) k.text('tray', t, x, y, h, 0.15, { color: k.shade(-0.35, m.inner), weight: 500 });
}

/** Whether a point lies in a cut-out. */
export function within(h: Hole, x: number, y: number): boolean {
  if ('r' in h) return x > h.r[0] && x < h.r[2] && y > h.r[1] && y < h.r[3];
  if ('c' in h) return Math.hypot(x - h.c[0], y - h.c[1]) < h.rad;
  return h.pts.reduce((n, [ax, ay], i) => {
    const [bx, by] = h.pts[(i + 1) % h.pts.length]!;
    return ay > y !== by > y && x < ax + ((y - ay) * (bx - ax)) / (by - ay) ? !n : n;
  }, false);
}

/** A cut-out made n mm smaller all round. */
const shrink = (h: Hole, n: number): Hole => ('r' in h ? { r: inset(h.r, n), rad: 3 } : 'c' in h ? { c: h.c, rad: h.rad - n } : { pts: insetPts(h.pts, n) });

/** A rubber grommet filling a cut-out: its rim, and the flaps inside with their slits; on the tray, or `d` out from another face. */
function sleeve(k: CaseKit, h: Hole, rim: number, slit: NonNullable<TrayOpening['slit']>, white: boolean, f: 'tray' | 'top' = 'tray', d0 = 0, plain = false, tone?: string) {
  if ('c' in h) return;
  const { m } = k;
  const rubber = tone ? k.paint(tone, { roughness: 0.9 }) : white ? k.paint(plain ? '#dfe0e4' : k.shade(-0.07), { roughness: 0.9 }) : m.rubber;
  const line = white ? k.paint('#5b5f66', { roughness: 0.9 }) : m.dark;
  // The later Corsair cases' have a grey rim and light flaps in the white case.
  const rim2 = white && slit === 'wave' ? k.paint('#a3a1a1', { roughness: 0.9 }) : rubber;
  const inner = shrink(h, rim);
  const out = 'r' in h ? h.r : h.pts;
  k.plate(f, out, d0, d0 + 1.6, rim2, [inner], 9);
  k.plate(f, 'r' in inner ? inner.r : (inner as { pts: [number, number][] }).pts, d0 - 0.6, d0 + 0.6, rubber, [], 3);
  const [a, b, c, d] = 'r' in inner ? inner.r : bounds((inner as { pts: [number, number][] }).pts);
  const up = d - b > c - a;
  /** A slit from one point to another, given along the grommet and across it. */
  const cutAt = (u0: number, w0: number, u1: number, w1: number) => {
    const [x0, y0, x1, y1] = up ? [w0, u0, w1, u1] : [u0, w0, u1, w1];
    const l = Math.hypot(x1 - x0, y1 - y0) || 1;
    const [nx, ny] = [(-(y1 - y0) / l) * 0.45, ((x1 - x0) / l) * 0.45];
    k.plate(f, [[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], d0 + 0.6, d0 + 0.75, line);
  };
  const [u0, u1, w0, w1] = up ? [b, d, a, c] : [a, c, b, d];
  const mid = (w0 + w1) / 2;
  const n = Math.max(2, Math.round((u1 - u0) / (slit === 'cross' ? 28 : slit === 'slant' ? 20 : 14)));
  const at = (i: number) => u0 + ((u1 - u0) * i) / n;
  if (slit === 'line') {
    cutAt(u0 + 5, mid, u1 - 5, mid);
    if (up) for (const v of [u0 + 5, u1 - 5]) k.disc(f, mid, v, 1.4, d0 + 0.6, d0 + 0.75, line);
  } else if (slit === 'zigzag') {
    const amp = (w1 - w0) / 4;
    for (let i = 0; i < n; i++) {
      const s = i % 2 ? 1 : -1;
      cutAt(at(i), mid + s * amp, at(i + 1), mid - s * amp);
      cutAt(at(i + 1), mid - s * amp, at(i + 1), s > 0 ? w0 : w1);
    }
  } else if (slit === 'wave') {
    // Five interlocking tongues: along one edge, across, along the other, and back.
    const step = (u1 - u0 - 2) / 5;
    const [lo, hi] = [w0 + 0.6, w1 - 0.6];
    const way: [number, number][] = [];
    for (let i = 0; i < 5; i++) way.push([u0 + 1 + i * step + (i ? step * 0.2 : 0), i % 2 ? hi : lo], [u0 + 1 + (i + 1) * step - (i < 4 ? step * 0.2 : 0), i % 2 ? hi : lo]);
    for (let i = 1; i < way.length; i++) cutAt(...way[i - 1]!, ...way[i]!);
  } else if (slit === 'slant') {
    for (let i = 1; i < n; i++) cutAt(at(i) + 5, w0 + 1, at(i) - 5, w1 - 1);
  } else if (slit === 'chevron') {
    // A slit down the middle with arms reaching out to the edges, turned up and down by turns.
    cutAt(u0 + 6, mid, u1 - 6, mid);
    for (let i = 0; i < 4; i++) {
      const at = u0 + 6 + ((u1 - u0 - 12) * i) / 3;
      const out = at + (i % 2 ? 5 : -5);
      for (const w of [w0 + 0.6, w1 - 0.6]) cutAt(at, mid, out, w);
    }
  } else if (slit === 'cross') {
    // Stars: a slit down the middle, and two more across it in each half.
    cutAt(u0 + 2, mid, u1 - 2, mid);
    for (let i = 0; i < n; i++) (cutAt(at(i) + 5, w0 + 1, at(i + 1) - 5, w1 - 1), cutAt(at(i) + 5, w1 - 1, at(i + 1) - 5, w0 + 1));
  } else {
    cutAt(u0 + 4, mid, u1 - 4, mid);
    for (let i = 1; i < n; i++) cutAt(at(i), w0 + 1, at(i), w1 - 1);
  }
}

const bounds = (pts: [number, number][]): Rect => {
  const [x, y] = [pts.map((q) => q[0]), pts.map((q) => q[1])];
  return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
};

const isRect = (r: Rect | [number, number][]): r is Rect => typeof r[0] === 'number';

/** An outline moved n mm inwards, each side by the same amount. */
function insetPts(pts: [number, number][], n: number): [number, number][] {
  const turn = Math.sign(pts.reduce((a, [x, y], i) => a + x * pts[(i + 1) % pts.length]![1] - pts[(i + 1) % pts.length]![0] * y, 0));
  const sides = pts.map(([ax, ay], i) => {
    const [bx, by] = pts[(i + 1) % pts.length]!;
    const l = Math.hypot(bx - ax, by - ay);
    const [nx, ny] = [(-(by - ay) / l) * turn, ((bx - ax) / l) * turn];
    return { nx, ny, c: nx * ax + ny * ay + n };
  });
  return sides.map((b, i) => {
    const a = sides[(i + sides.length - 1) % sides.length]!;
    const det = a.nx * b.ny - a.ny * b.nx;
    return [(a.c * b.ny - b.c * a.ny) / det, (a.nx * b.c - b.nx * a.c) / det];
  });
}

/** An upright rubber grommet: a raised rim, flaps cut down the middle and across every 14 mm. */
function grommet(k: CaseKit, r: Rect, d: number) {
  const { m } = k;
  k.plate('tray', inset(r, -3), d, d + 1.6, m.rubber, [{ r, rad: 6 }], 8);
  k.plate('tray', r, d, d + 0.7, m.rubber, [], 6);
  const mid = (r[0] + r[2]) / 2;
  k.box('tray', [mid - 0.5, r[1] + 8, mid + 0.5, r[3] - 8], d + 0.7, d + 0.9, m.dark);
  for (let v = r[1] + 12; v < r[3] - 6; v += 14) k.box('tray', [r[0] + 6, v - 0.5, r[2] - 6, v + 0.5], d + 0.7, d + 0.9, m.dark);
}

export interface ShroudSpec {
  /** Vents in its top [x0, z0, x1, z1]. */
  top: { r: Rect; p?: Pattern; rad?: number; /** Its own outline [x, z], inside `r`. */ pts?: [number, number][]; /** Filled by a rubber grommet, with a rim this wide; white rubber in the white case. */ rim?: number; white?: 1 }[];
  /** Openings and vents in its side facing the glass [x0, y0, x1, y1]. */
  side: { r: Rect; p?: Pattern; rad?: number }[];
  /** No side of its own: the case's outer panel covers it (Lancool 216). */
  open?: 1;
  /** Closed at its front end. */
  end?: 1;
  /**
   * Its front top edge is bent to a radius: vents run over the bend [z0, z1], and on down its front [z0, y0, z1, y1]
   * (FRAME 4500X).
   */
  nose?: { rad: number; p: Pattern; over: [number, number]; front: Rect };
  /** Its edge on the glass side slopes down [how far in, how far down] to an upright strip (Retro 360). */
  bevel?: [number, number];
  /** How far it stands clear of the tray, where a radiator goes down beside it (Retro 360). */
  gap?: number;
  /** How far in from the case's edge it ends on the glass side, where that isn't the usual 5 mm (FRAME 5000D). */
  edge?: number;
  mat?: 'shell' | 'inner';
  /** A colour of its own, where it goes with neither (Flux Pro Noctua Edition). */
  paint?: string;
}
/** The power supply shroud: a folded steel cover, open where the case's is, so the power supply shows through. */
export function shroud(k: CaseKit, L: CaseLayout, s: ShroudSpec, into: THREE.Object3D, white = false) {
  if (!L.shroud) return;
  const { W, m } = k;
  const trayZ = k.trayZ + (s.gap ?? 0);
  const { x1, y: y0, side: x2 = x1 } = L.shroud;
  const y1 = k.floor - 3;
  const x0 = k.rx + 6;
  const zs = W - (s.edge ?? 5);
  const z1 = zs - (s.bevel?.[0] ?? 0);
  const mt = s.paint ? k.paint(s.paint) : m[s.mat ?? 'shell'];
  const fits = (r: Rect, lim: Rect) => r[0] > lim[0] && r[1] > lim[1] && r[2] < lim[2] && r[3] < lim[3];
  const tops = s.top.filter((q) => fits(q.r, [x0, trayZ, x1, z1]));
  const sides = s.side.filter((q) => fits(q.r, [x0, y0, x2 + 1, y1 + 1]));
  // Drawn on the case's outer faces' axes, set back to where the shroud is.
  const bend = s.nose?.rad ?? 0;
  const turn = Array.from({ length: bend ? 9 : 0 }, (_, i): [number, number] => [x1 - bend + bend * Math.sin((i * Math.PI) / 16), y0 + bend - bend * Math.cos((i * Math.PI) / 16)]);
  k.plate('top', [x0, trayZ, x1 - bend, z1], -y0 - 1.5, -y0, mt, tops.map((q) => (q.pts ? { pts: q.pts } : { r: q.r, rad: q.rad ?? 2 })));
  if (s.bevel) {
    const [run, drop] = s.bevel;
    k.plate(k.lean(y0, W - z1, y0 + drop, W - zs), [x0, 0, x1, Math.hypot(run, drop)], -1.5, 0, mt);
    k.box('side', [x0, y0 + drop, x1, y1], zs - W - 1.5, zs - W, mt);
  }
  if (!s.open) k.plate('side', bend ? [[x0, y0], ...turn, [x2, y1], [x0, y1]] : [x0, y0, x2, y1], z1 - W - 1.5, z1 - W, mt, sides.map((q) => ({ r: q.r, rad: q.rad ?? 2 })));
  for (const q of tops) if (!q.p && !q.pts) k.cableHoles.push({ r: q.r, y: y0 });
  for (const q of tops) if (q.p) k.mesh('top', q.pts ?? q.r, -y0 - 0.7, q.p, [], q.rad ?? 2, mt);
  for (const q of tops) if (q.rim) sleeve(k, { r: q.r }, q.rim, 'zigzag', white && !!q.white, 'top', -y0);
  for (const q of sides) if (q.p) k.mesh('side', q.r, z1 - W - 0.7, q.p, [], q.rad ?? 2, mt);
  if (s.end) k.box('front', [W - z1, y0, W - trayZ, y1], x1 - k.D - 1.5, x1 - k.D, mt);
  if (s.nose) {
    const { p, over, front } = s.nose;
    const r: Rect = [W - front[2], front[1], W - front[0], front[3]];
    k.plate('front', [W - z1, y0 + bend, W - trayZ, y1], x1 - k.D - 1.5, x1 - k.D, mt, [{ r, rad: 1 }]);
    k.mesh('front', r, x1 - k.D - 0.7, p, [], 1, mt);
    const piece = (a: number, b: number) => turn.map(([x, y]) => [[x, y, b], [x, y, a]] as [number, number, number][]);
    k.skin(piece(trayZ, over[0]), mt);
    k.skin(piece(over[1], z1), mt);
    k.skin(piece(...over), mt, { pat: p, at: turn.map((_, i) => over.map((_, j) => [W - over[1 - j]!, y0 + bend - bend * (Math.PI / 2) * (1 - i / 8)] as [number, number])) });
  }
  k.flush(into);
}
