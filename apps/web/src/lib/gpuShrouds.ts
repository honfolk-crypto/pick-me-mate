/**
 * The fan side of each graphics card line, as raised panels, slanted facets, thin lines and light bars laid over the
 * shroud's body. Shapes follow the makers' pictures (docs/GPU_LOOKS.md); gpuStyles.ts builds the rest of the card.
 *
 * Positions are mm in the card's own frame (x from the bracket, y from the slot edge), worked out from where the fans
 * sit so one drawing suits the two and three fan cards of a line. Panels are cut round the fan openings by the kit.
 */
import type { TextOpts } from './gpuBacks';
import { icon, ROG, type Draw } from './gpuBadges';
import type { GpuLookId } from './gpuLookList';
import { plate, ribbon, type Pt } from './gpuShapes';

export type Finish = 'plastic' | 'gloss' | 'metal' | 'brushed' | 'coated' | 'carbon' | 'mesh';
export interface Paint {
  col: string;
  fin?: Finish;
}
export interface PanelOpts {
  /** How far below the card's front the panel's face sits (0 = flush with the front). */
  down?: number;
  /** Lift or drop of the face at a point, for slanted facets. */
  slope?: (x: number, y: number) => number;
  bevel?: number;
}

export interface Kit {
  len: number;
  /** Bottom and top of the shroud, and the fans' height, centres and opening radius. */
  yb: number;
  yt: number;
  fy: number;
  xs: number[];
  r: number;
  /** Middle of each gap between fans. */
  gaps: number[];
  /** A raised panel. */
  panel(p: Pt[], paint: Paint, o?: PanelOpts): void;
  /** A thin raised line. */
  line(p: Pt[], w: number, paint: Paint): void;
  /** A light bar (a dull lens where the card has no lighting). */
  lamp(p: Pt[]): void;
  /** Words or a mark printed on the front: middle, width, colour. `deep` puts them on the body, below the raised panels. */
  text(s: string, x: number, y: number, w: number, colour: string, o?: TextOpts & { deep?: 1 }): void;
  mark(d: Draw, x: number, y: number, size: number, colour: string): void;
  /** A screw head on the front. */
  screw(x: number, y: number): void;
  /** A shape on the top edge between two heights through the card (0 to 1 across the closed part of the edge). */
  edge(x0: number, x1: number, a: number, b: number, paint: Paint | 'lamp', slant?: number): void;
}

export interface Shroud {
  /** Body colour; left out for the catalogue colour. */
  body?: Paint;
  /** Corners of the outline: bottom left, bottom right, top right, top left. */
  corners?: Parameters<typeof plate>[4];
  /** A free outline, instead of a rectangle with corners. */
  outline?: (len: number, yb: number, yt: number) => Pt[];
  /** Ring round each fan opening; left out for the body colour. */
  lip?: Paint;
  /** Different ring on one fan (ROG Astral's last fan, counted from the end). */
  lastLip?: Paint;
  /** Colour of the lettering on the top edge, and whether it sits on a raised strip there. */
  ink?: string;
  raised?: 1;
  face(k: Kit): void;
}

const mirror = (k: Kit, p: Pt[]): Pt[] => p.map(([x, y]) => [x, k.yb + k.yt - y]);

/** The curved triangle above (or below) the gap between two fans, reaching `reach` of a fan radius either side. */
function gapTri(k: Kit, m: number, top: boolean, paint: Paint, reach = 0.75, tip = 0.1, o: PanelOpts = {}) {
  const w = k.r * reach + 4;
  const p: Pt[] = [[m - w, k.yt - 1.5], [m - 2.5, k.fy + k.r * tip], [m + 2.5, k.fy + k.r * tip], [m + w, k.yt - 1.5]];
  k.panel(top ? p : mirror(k, p), paint, o);
}
/** A folded pair of facets in the same place: two halves leaning away from a crease, catching the light differently. */
function gapFold(k: Kit, m: number, top: boolean, a: Paint, b: Paint, reach = 0.8, drop = 2.2) {
  const w = k.r * reach + 4;
  const y = k.fy + k.r * 0.06;
  const L: Pt[] = [[m - w, k.yt - 1.2], [m - 3, y], [m, y], [m, k.yt - 1.2]];
  const R: Pt[] = [[m, k.yt - 1.2], [m, y], [m + 3, y], [m + w, k.yt - 1.2]];
  const s = (x: number) => (-drop * Math.abs(x - m)) / w;
  k.panel(top ? L : mirror(k, L), a, { slope: s });
  k.panel(top ? R : mirror(k, R), b, { slope: s });
}
/** A corner piece: its inner edge runs at a slant. */
function corner(k: Kit, right: boolean, top: boolean, w: number, h: number, cut: number, paint: Paint, o: PanelOpts = {}) {
  let p: Pt[] = [[2 + cut, k.yt - 1.2], [1.2, k.yt - 1.2 - cut], [1.2, k.yt - h], [w * 0.55, k.yt - h], [w, k.yt - 1.2]];
  if (right) p = p.map(([x, y]) => [k.len - x, y]);
  k.panel(top ? p : mirror(k, p), paint, o);
}
/** A row of slanted bars. */
function slashes(x: number, y0: number, y1: number, n: number, w: number, gap: number, lean: number, put: (p: Pt[]) => void) {
  for (let i = 0; i < n; i++) {
    const a = x + i * (w + gap);
    put([[a, y0], [a + w, y0], [a + w + lean, y1], [a + lean, y1]]);
  }
}
/** A long strip along the top or bottom edge with slanted ends. */
const strip = (k: Kit, x0: number, x1: number, h: number, top: boolean, end = 5): Pt[] => {
  const p: Pt[] = [[x0, k.yt - 1.2], [x0 + end, k.yt - h], [x1 - end, k.yt - h], [x1, k.yt - 1.2]];
  return top ? p : mirror(k, p);
};

const ALU: Paint = { col: '#b3b8bf', fin: 'brushed' };
const STEEL: Paint = { col: '#8d9198', fin: 'metal' };
const BLACK: Paint = { col: '#17181c' };
const GLOSS: Paint = { col: '#101115', fin: 'gloss' };
const COAL: Paint = { col: '#2a2c32' };
const SLATE: Paint = { col: '#454950', fin: 'metal' };
const GOLD: Paint = { col: '#c9a54a', fin: 'metal' };

const chamfer = (c: number): Shroud['corners'] => [{ cut: c }, { cut: c }, { cut: c }, { cut: c }];
const rounded = (c: number): Shroud['corners'] => [{ round: c }, { round: c }, { round: c }, { round: c }];

/** Gigabyte's shared front: chamfered, ribbed between the fans, with short raised dashes at the corners. */
function gigabyte(k: Kit, ribs: number) {
  for (const m of k.gaps) {
    for (const top of [true, false]) {
      gapTri(k, m, top, COAL, 0.55, 0.35, { down: 0.6 });
      for (let i = 0; i < ribs; i++) {
        const y = k.yt - 5 - i * 3.6;
        const w = k.r * 0.5 - i * 2.6;
        const p: Pt[] = [[m - w, y], [m + w * 0.9, y]];
        k.line(top ? p : mirror(k, p), 1.4, SLATE);
      }
    }
  }
  for (const [x, d] of [[k.len * 0.028 + 4, 1], [k.len * 0.972 - 4, -1]] as const)
    for (const y of [k.yb + 7, k.yt - 7]) k.line([[x, y], [x + 8 * d, y + (y > k.fy ? -4 : 4)]], 2, SLATE);
}

/** MSI's 2025 fronts share a dark base with slanted metal facets and cut slashes in the gaps. */
function msiSlashes(k: Kit, lit: boolean) {
  k.gaps.forEach((m, i) => {
    const top = i % 2 === 1 || k.gaps.length === 1;
    for (const t of top ? [true] : [false]) {
      const y0 = t ? k.yt - 17 : k.yb + 2.5;
      slashes(m - 13, y0, y0 + 14.5, 3, 5.2, 2.6, 9, (p) => (lit ? k.lamp(p) : k.panel(p, SLATE)));
    }
  });
}

/**
 * Turns points read off a maker's straight-on photo into places on the card. `box` is the shroud in the photo (left,
 * top, right, bottom) and `g0`, `g1` the middles of its first and last gaps, so shapes stay beside the same fans on the
 * two fan cards of the line.
 */
function photo(k: Kit, [x0, y0, x1, y1]: [number, number, number, number], g0: number, g1 = g0) {
  const [a, b] = [k.gaps[0] ?? k.len / 2, k.gaps.at(-1) ?? k.len / 2];
  const X = (x: number) => (x <= g0 ? ((x - x0) / (g0 - x0)) * a : x < g1 ? a + ((x - g0) / (g1 - g0)) * (b - a) : b + ((x - g1) / (x1 - g1)) * (k.len - b));
  return (...p: Pt[]): Pt[] => p.map(([x, y]): Pt => [X(x), k.yt - ((y - y0) / (y1 - y0)) * (k.yt - k.yb)]);
}

const flat = (p: Pt[]) => p[0]!;

/** ZOTAC's ribbed front (SOLID, AMP, Twin Edge): slits fanning out from the gaps, bright rails, one accent colour. */
function zotac(k: Kit, accent: Paint, rail: Paint) {
  const D: Paint = { col: '#1c1d20' };
  const [b, t] = [k.yb + 6, k.yt - 6];
  const w = k.r * 0.75;
  const slit = (x0: number, y0: number, x1: number, y1: number) => {
    // Trim to the flat part of the plate.
    const f = (y: number) => (y1 === y0 ? 0 : (y - y0) / (y1 - y0));
    const [lo, hi] = y1 > y0 ? [Math.max(0, f(b)), Math.min(1, f(t))] : [Math.max(0, f(t)), Math.min(1, f(b))];
    if (hi - lo > 0.05) k.line([[x0 + (x1 - x0) * lo, y0 + (y1 - y0) * lo], [x0 + (x1 - x0) * hi, y0 + (y1 - y0) * hi]], 1.5, D);
  };
  k.gaps.forEach((m, i) => {
    const l = i % 2 ? -1 : 1;
    for (let j = 0; j < 9; j++) {
      // Shallow slits above (first gap) or below, steep ones on the other side.
      const y = k.fy + l * (6 + j * 4.6);
      if (!(i === 0 && j > 1)) slit(m - w, y + l * w * 0.45, m + w, y - l * w * 0.45);
    }
    for (let j = -8; j < 9; j++) {
      const x = m + j * 4.4;
      slit(x - 14, k.fy - l * 48, x + 4, k.fy - l * 6);
    }
  });
  for (let j = 0; j < 7; j++) {
    slit(3, k.yt - 26 - j * 4.4, 32, k.yt + 3 - j * 4.4);
    slit(3, k.yb + 26 + j * 4.4, 32, k.yb - 3 + j * 4.4);
    slit(k.len - 3, k.yt - 30 - j * 4.4, k.len - 32, k.yt - 1 - j * 4.4);
    slit(k.len - 3, k.yb + 30 + j * 4.4, k.len - 32, k.yb + 1 + j * 4.4);
  }
  k.panel(strip(k, 13, k.len - 21, 5, true, 1), rail, { slope: (_, y) => -(y - k.yt + 5) * 0.2 });
  k.panel(strip(k, 13, k.len - 21, 4, false, 1), { col: '#4c4e53', fin: 'metal' });
  // The name on a smooth patch in the first gap, and a thin accent line crossing the next one.
  const g = k.gaps[0] ?? k.len / 2;
  k.text('ZOTAC GAMING', g - 2, k.fy + k.r * 0.66, k.r * 0.76, accent.col, { rot: 38, style: '900', stretch: 0.85, deep: 1 });
  const m = k.gaps.at(-1) ?? g;
  k.line([[m - k.r * 0.55, k.yb + 5], [m + k.r * 0.02, k.fy - k.r * 0.12]], 1, accent);
}

/** Sapphire's RX 9000 front (Pulse and Pure share it): seams and marks running round the fans, louvres at the top. */
function sapphire9(k: Kit, line: Paint, w: number, low: Paint, seam: Paint) {
  if (k.xs.length < 3) {
    const at = photo(k, [157, 98, 662, 316], 409);
    k.panel(at([160, 256], [350, 256], [385, 300], [440, 300], [470, 256], [659, 256], [659, 290], [638, 313], [180, 313], [160, 292]), low, { down: 0.8 });
    for (let i = 0; i < 7; i++) k.panel(at([350 + i * 24, 101], [363 + i * 24, 101], [383 + i * 24, 124], [370 + i * 24, 124]), seam, { down: 0.5 });
    k.line(at([163, 121], [320, 121], [446, 246], [656, 246]), w, line);
    k.line(at([656, 246], [656, 214]), w, line);
    k.line(at([420, 131], [452, 131]), w, line);
    k.line(at([594, 121], [618, 121], [658, 162]), w, line);
    k.line(at([334, 104], [462, 232]), w * 0.7, seam);
    return;
  }
  const at = photo(k, [140, 118, 838, 380], 383, 598);
  // The lower part steps down in darker pieces.
  k.panel(at([143, 308], [330, 308], [392, 352], [500, 352], [500, 377], [165, 377], [143, 350]), low, { down: 0.8 });
  k.panel(at([505, 352], [585, 352], [640, 308], [835, 308], [835, 350], [808, 377], [505, 377]), low, { down: 0.8 });
  for (let i = 0; i < 7; i++) k.panel(at([403 + i * 25, 122], [417 + i * 25, 122], [436 + i * 25, 146], [422 + i * 25, 146]), seam, { down: 0.5 });
  k.line(at([155, 142], [312, 142], [378, 206]), w, line);
  k.line(at([322, 128], [388, 192]), w * 0.7, seam);
  k.line(at([356, 161], [446, 161]), w, line);
  k.line(at([586, 128], [632, 170]), w, line);
  k.line(at([745, 142], [800, 142], [834, 178]), w, line);
  k.line(at([376, 288], [392, 304], [452, 304]), w, line);
  k.line(at([600, 304], [834, 304]), w, line);
  for (const [x, y] of [[158, 366], [820, 366], [820, 130]] as const) k.screw(at([x, y])[0]![0], at([x, y])[0]![1]);
}
/** Nitro+ RX 7000: one smooth plate between bright ends. */
function nitro7(k: Kit, ends: Paint) {
  for (const right of [false, true]) {
    const p: Pt[] = [[1, k.yb + 5], [5, k.yb + 1.2], [8.5, k.yb + 1.2], [8.5, k.yt - 1.2], [5, k.yt - 1.2], [1, k.yt - 5]];
    k.panel(right ? p.map(([x, y]) => [k.len - x, y]) : p, ends, { slope: (x) => -Math.max(0, 8 - (right ? k.len - x : x)) * 0.25 });
  }
  for (const y of [k.yb + 2.2, k.yt - 2.2]) k.line([[10, y], [k.len - 10, y]], 1, COAL);
}

export const SHROUDS: Record<GpuLookId, Shroud> = {
  // Founders Edition is built apart (no plate over the fins): see gpuStyles.
  fe: { body: { col: '#4b4e55', fin: 'metal' }, corners: rounded(13), face: () => {} },

  'asus-tuf': {
    body: { col: '#5d565e', fin: 'metal' },
    outline: (l, b, t) => {
      // Small steps where the corner pieces meet the long sides.
      const n = l * 0.17;
      return [[7, b], [n, b], [n + 3, b + 2.5], [l - n - 3, b + 2.5], [l - n, b], [l - 7, b], [l, b + 7], [l, t - 7], [l - 7, t], [l - n, t], [l - n - 3, t - 2.5], [n + 3, t - 2.5], [n, t], [7, t], [0, t - 7], [0, b + 7]];
    },
    lip: { col: '#1f2023', fin: 'gloss' },
    face(k) {
      const at = photo(k, [32, 27, 614, 247], 230, 421);
      const M: Paint = { col: '#6c646d', fin: 'metal' };
      // Aluminium corners, plum plates between them, and a black band behind the fans.
      for (const s of [1, -1]) {
        const f = (...p: Pt[]) => at(...(s > 0 ? p : p.map(([x, y]): Pt => [646 - x, y])));
        k.panel(f([46, 29], [116, 29], [116, 50], [70, 84], [34, 84], [34, 42]), ALU);
        k.panel(f([34, 188], [70, 188], [124, 222], [124, 244], [46, 244], [34, 232]), ALU);
        for (const y of [50, 222]) k.screw(...flat(f([57, y])));
      }
      k.panel(at([120, 32], [526, 32], [526, 52], [570, 84], [76, 84], [120, 52]), M, { down: 0.5 });
      k.panel(at([76, 188], [570, 188], [520, 222], [520, 241], [126, 241], [126, 222]), M, { down: 0.5 });
      k.panel(at([34, 87], [612, 87], [612, 185], [34, 185]), BLACK, { down: 1.4 });
      k.text('TUF GAMING', ...flat(at([421, 50])), k.r * 0.72, '#eceef0', { style: '900', stretch: 0.85 });
      if (k.gaps.length > 1) k.text('GET TUF \u00b7 GAME TOUGH', ...flat(at([231, 215])), k.r * 0.55, '#d5d7da', { style: '900' });
      const [x, y] = flat(at([207, 226]));
      slashes(x, y, y + 4.5, 7, 2.2, 1.6, 2.6, (p) => k.panel(p, { col: '#c8ccd2' }));
      for (let i = 0; i < 5; i++) k.line([[k.len * 0.9 + i * 3.2, k.yt - 3.6], [k.len * 0.9 + i * 3.2 + 1.8, k.yt - 3.6]], 1.4, BLACK);
    },
  },

  'asus-prime': {
    body: { col: '#2c2e33', fin: 'brushed' },
    corners: [{ round: 3 }, { round: 20 }, { round: 12 }, { round: 3 }],
    lip: { col: '#1d1e22', fin: 'gloss' },
    face(k) {
      const W: Paint = { col: '#e9ebee' };
      const yT = k.yt - 7.5;
      const yB = k.yb + 9;
      k.panel([[1, k.yt - 6.6], [k.len - 5, k.yt - 6.6], [k.len - 9, k.yt - 1], [1, k.yt - 1]], STEEL);
      k.line([[1, yT], [k.len - 3, yT]], 1.1, W);
      const g0 = k.gaps[0] ?? k.len / 2;
      const turn: Pt[] = Array.from({ length: 7 }, (_, i) => {
        const a = Math.PI - (i / 6) * (Math.PI / 2);
        return [g0 - 10 + Math.cos(a) * 9, yB - 9 + Math.sin(a) * 9 + 0.01 * i];
      });
      k.line([[g0 - 19, k.yb + 1], ...turn, [k.len - 4, yB]], 1.1, W);
      for (const g of k.gaps) k.line([[g, yT], [g, g === k.gaps.at(-1) ? k.yb + 1 : yB]], 1.1, W);
      for (let i = 0; i < 3; i++) k.line([[5, k.yb + 4 + i * 2.6], [11, k.yb + 4 + i * 2.6]], 1.1, SLATE);
      k.text('ASUS', g0 + 4, k.yb + 4.4, 21, '#0d0e10', { style: 'italic 900', stretch: 1.4, deep: 1 });
      k.text('PRIME', k.len * 0.84, k.yt - 6, k.len * 0.16, '#1d1e21', { style: '900', stretch: 2.2, deep: 1 });
    },
  },

  'asus-dual': {
    body: { col: '#303238', fin: 'brushed' },
    corners: [{ round: 3 }, { round: 24 }, { round: 24 }, { round: 3 }],
    lip: { col: '#1d1e22', fin: 'gloss' },
    face(k) {
      const c = k.gaps[0] ?? k.len / 2;
      for (const top of [true, false]) {
        // A glossy rim piece along each long side, stepping inwards in the middle.
        const p: Pt[] = [[2, k.yt - 1], [2, k.yt - 3.5], [c - 26, k.yt - 3.5], [c - 21, k.yt - 7.5], [c + 21, k.yt - 7.5], [c + 26, k.yt - 3.5], [k.len - 22, k.yt - 3.5], [k.len - 18, k.yt - 1]];
        k.panel(top ? p : mirror(k, p), GLOSS);
      }
      k.line([[c - 30, k.yb + 9], [c - 8, k.fy - 14], [c + 8, k.fy + 14], [c + 30, k.yt - 9]], 0.8, BLACK);
      for (let i = 0; i < 3; i++) k.line([[5, k.yb + 6 + i * 3], [10, k.yb + 6 + i * 3]], 1.1, SLATE);
      slashes(k.len - 24, k.yt - 13, k.yt - 11, 3, 2, 1.6, -1.6, (p) => k.panel(p, SLATE));
    },
  },

  'asus-dual-silver': {
    body: { col: '#1c1d20', fin: 'gloss' },
    outline: (l, b, t) => {
      const h = t - b;
      return [[3, b], [l * 0.53, b], [l * 0.55, b + 2], [l * 0.88, b + 2], [l * 0.9, b], [l - 4, b], [l, b + 5], [l, b + h * 0.72], [l - 2, b + h * 0.74], [l, b + h * 0.76], [l, t - 9], [l - 9, t], [l * 0.47, t], [l * 0.445, t - 4], [l * 0.42, t], [4, t], [0, t - 4], [0, b + 3]];
    },
    lip: { col: '#141518', fin: 'gloss' },
    face(k) {
      const S: Paint = { col: '#c6c9cd', fin: 'metal' };
      const L: Paint = { col: '#3a3c40' };
      const at = photo(k, [220, 184, 762, 438], 493);
      k.panel(at([229, 268], [345, 268], [470, 388], [430, 428], [318, 428], [229, 340]), S);
      k.panel(at([462, 262], [524, 262], [524, 330], [612, 426], [534, 426], [462, 352]), S);
      k.panel(at([690, 262], [752, 262], [752, 426], [718, 426], [678, 388]), S);
      // Seams in the silver.
      k.line(at([229, 306], [246, 306]), 0.7, L);
      k.line(at([412, 420], [452, 388], [464, 400]), 0.7, L);
      k.line(at([736, 262], [736, 360], [752, 360]), 0.7, L);
      k.line(at([478, 268], [510, 268], [510, 282]), 0.7, L);
      k.line(at([478, 368], [512, 368]), 1.4, L);
      // The black upper half splits at a slant above the gap.
      k.line(at([455, 190], [502, 236]), 1.6, { col: '#050506' });
      k.line(at([236, 196], [262, 196], [262, 232], [236, 232]), 0.9, SLATE);
    },
  },

  'rog-astral': {
    body: { col: '#212226' },
    corners: chamfer(6),
    lip: { col: '#1b1c21', fin: 'gloss' },
    lastLip: { col: '#dfe2e7', fin: 'metal' },
    face(k) {
      const g = k.gaps.at(-1) ?? k.len * 0.66;
      const t = k.yt - 11;
      // The silver panel over the first fans, ending in a swept cut before the last one.
      const silver: Paint = { col: '#a4a5ab', fin: 'brushed' };
      k.panel([[13, k.yb + 6], [g + k.r * 0.5, k.yb + 6], [g + 3, k.fy - k.r * 0.35], [g - 2, k.fy + k.r * 0.2], [g - k.r * 0.55, t], [13, t], [7, t - 7], [7, k.yb + 13]], silver, {
        slope: (_, y) => -Math.abs(y - k.fy) * 0.025,
      });
      k.panel([[g - k.r * 0.4, t + 1], [g + 3, k.fy + k.r * 0.35], [g + 6, k.fy + k.r * 0.5], [g + k.r * 0.35, k.yt - 6], [g - k.r * 0.4, k.yt - 6]], GLOSS, { down: 1 });
      slashes(g - 6, k.yt - 15, k.yt - 8, 4, 2, 2, 5, (p) => k.line([p[0]!, p[3]!], 1, STEEL));
      k.panel([[g + k.r * 0.75, k.yb + 4], [k.len - 9, k.yb + 4], [k.len - 4, k.yb + 9], [k.len - 4, k.yb + k.r * 0.7]], GLOSS, { down: 1 });
      k.lamp([[k.len * 0.04, k.yt - 7.5], [k.len * 0.32, k.yt - 7.5], [k.len * 0.32, k.yt - 4.5], [k.len * 0.04, k.yt - 4.5]]);
      k.lamp([[k.len * 0.33, k.yt - 7.5], [k.len * 0.58, k.yt - 7.5], [k.len * 0.565, k.yt - 4.5], [k.len * 0.33, k.yt - 4.5]]);
      k.screw(11, k.yb + 11);
      // The small framed tag above the first gap.
      const a = k.gaps[0] ?? g;
      for (const y of [t - 12, t - 5]) k.line([[a - 14, y], [a + 14, y]], 0.6, { col: '#e6e8eb' });
      k.mark(icon(ROG, 2), a - 8.5, t - 8.5, 6, '#e6e8eb');
      k.text('REPUBLIC OF GAMERS', a + 4, t - 8.5, 16, '#e6e8eb', { style: '700' });
    },
  },

  'msi-gaming': {
    body: { col: '#33353b' },
    corners: [{ cut: 5 }, { cut: 14 }, { cut: 8 }, { cut: 5 }],
    lip: { col: '#1a1b1f', fin: 'gloss' },
    face(k) {
      const a: Paint = { col: '#5a5e66', fin: 'metal' };
      if (k.gaps.length > 1) {
        // Matt grey ends, and a dark see-through X over lit slashes in the middle.
        const at = photo(k, [686, 310, 1257, 522], 878, 1062);
        const E: Paint = { col: '#5a5c61', fin: 'coated' };
        const G: Paint = { col: '#3b3836', fin: 'gloss' };
        k.panel(at([688, 312], [818, 312], [878, 372], [866, 416], [878, 462], [786, 520], [688, 520]), E, { slope: (x) => -Math.max(0, 26 - x) * 0.05 });
        k.panel(at([1148, 312], [1187, 312], [1222, 350], [1255, 365], [1252, 518], [1122, 518], [1062, 470], [1074, 416], [1062, 366]), E, { slope: (x) => -Math.max(0, x - k.len + 26) * 0.05 });
        k.panel(at([826, 312], [1142, 312], [1060, 362], [1062, 416], [878, 416], [882, 368]), G, { down: 1 });
        k.panel(at([878, 420], [1062, 420], [1062, 474], [1114, 520], [794, 520], [882, 466]), G, { down: 1 });
        for (const [x, y, d] of [[896, 318, 1], [1028, 318, -1], [896, 500, -1], [1028, 500, 1]] as const)
          for (let i = 0; i < 2; i++) k.lamp(at([x + i * 13, y], [x + 6 + i * 13, y], [x + 6 + i * 13 + d * 12, y + 16], [x + i * 13 + d * 12, y + 16]));
        return;
      }
      k.gaps.forEach((m) => {
        gapFold(k, m, true, a, SLATE, 0.95);
        gapFold(k, m, false, SLATE, a, 0.95);
      });
      corner(k, false, true, 30, 24, 5, a, { slope: (x) => -(30 - x) * 0.06 });
      corner(k, false, false, 30, 24, 5, SLATE, { slope: (x) => -(30 - x) * 0.06 });
      corner(k, true, true, 34, 30, 9, a, { slope: (x) => -(x - k.len + 34) * 0.06 });
      corner(k, true, false, 40, 30, 15, SLATE, { slope: (x) => -(x - k.len + 34) * 0.06 });
      msiSlashes(k, true);
    },
  },

  'msi-ventus': {
    body: { col: '#1e2024' },
    corners: chamfer(5),
    lip: { col: '#7e8289', fin: 'metal' },
    face(k) {
      const S: Paint = { col: '#a6a9ae', fin: 'metal' };
      const last = k.gaps.at(-1) ?? k.len / 2;
      const g = k.gaps[0] ?? k.len / 2;
      if (k.gaps.length > 1) {
        // Silver all over, with black pieces above the gaps and one below the middle fan.
        const at = photo(k, [676, 597, 1258, 800], 870, 1065);
        k.panel(plate(1.5, k.len - 1.5, k.yb + 1.5, k.yt - 1.5, [{ cut: 5 }, { cut: 5 }, { cut: 5 }, { cut: 5 }]), S, { down: 0.8 });
        for (const f of [1, -1]) {
          const m = (...p: Pt[]) => at(...(f > 0 ? p : p.map(([x, y]): Pt => [1935 - x, y])));
          k.panel(m([712, 598], [910, 598], [886, 622], [872, 646], [842, 622], [722, 612]), BLACK);
          k.line(m([870, 600], [870, 616]), 1.8, { col: '#060607' });
        }
        k.panel(at([852, 799], [866, 762], [880, 735], [1052, 735], [1066, 762], [1082, 799]), GLOSS);
        for (const x of [7, k.len - 7]) for (const y of [k.yb + 7, k.yt - 7]) k.screw(x, y);
        return;
      }
      // Silver covers most of the front; the black body shows as a slanted piece under the middle.
      k.panel([[4, k.yb + 1.5], [g - k.r * 0.45, k.yb + 1.5], [g, k.fy - 6], [last, k.fy + 4], [last + 3, k.yt - 1.5], [6, k.yt - 1.5], [1.5, k.yt - 6], [1.5, k.yb + 5]], S);
      k.panel([[last + 5, k.yt - 1.5], [last + 3, k.fy - k.r * 0.3], [last + k.r * 0.55, k.yb + 1.5], [k.len - 6, k.yb + 1.5], [k.len - 1.5, k.yb + 6], [k.len - 1.5, k.yt - 6], [k.len - 6, k.yt - 1.5]], S);
      for (const m of k.gaps) k.line([[m, k.yt - 2], [m, k.yt - 13]], 2.2, BLACK);
      for (const x of [7, k.len - 7]) for (const y of [k.yb + 7, k.yt - 7]) k.screw(x, y);
      gapFold(k, g, false, COAL, BLACK, 0.6);
    },
  },

  'msi-shadow': {
    body: { col: '#25272b' },
    corners: [{ cut: 5 }, { cut: 12 }, { cut: 14 }, { cut: 5 }],
    lip: { col: '#15161a', fin: 'gloss' },
    face(k) {
      // One smooth plate with a dark seam between the fans.
      k.panel(plate(2.5, k.len - 2.5, k.yb + 2.5, k.yt - 2.5, [{ cut: 5 }, { cut: 11 }, { cut: 13 }, { cut: 5 }]), { col: '#33353b' }, { down: 0.4 });
      for (const m of k.gaps) k.line([[m, k.yb + 2], [m, k.yt - 2]], 1.6, BLACK);
      for (const m of k.gaps) for (const y of [k.yt - 8, k.yb + 8]) k.screw(m - 5, y);
      k.panel(strip(k, k.len * 0.3, k.len * 0.62, 5.5, false), GLOSS);
    },
  },

  'msi-suprim': {
    body: { col: '#2d3036', fin: 'metal' },
    corners: [{ cut: 6 }, { cut: 6 }, { cut: 6 }, { cut: 6 }],
    lip: { col: '#15161a', fin: 'gloss' },
    face(k) {
      const S: Paint = { col: '#b5aeab', fin: 'brushed' };
      const B: Paint = { col: '#465064', fin: 'metal' };
      const at = photo(k, [36, 20, 612, 238], 226, 420);
      // Eight-sided black surrounds, blue-grey ends and one long silver blade across the middle.
      k.panel(at([184, 22], [500, 22], [446, 62], [422, 108], [432, 158], [396, 236], [105, 236], [176, 202], [224, 150], [224, 100], [206, 58]), S, { slope: (x) => -Math.abs(x - k.len * 0.45) * 0.006 });
      k.panel(at([40, 22], [180, 22], [198, 50], [130, 30], [66, 58], [38, 96]), B);
      k.panel(at([38, 148], [62, 194], [110, 222], [100, 236], [40, 236]), B);
      k.panel(at([505, 22], [606, 22], [611, 74], [588, 62], [550, 36], [486, 38]), B);
      k.panel(at([611, 150], [608, 236], [476, 236], [520, 224], [586, 190]), B);
      k.panel(at([426, 160], [462, 206], [472, 236], [380, 236]), { col: '#24262b', fin: 'metal' });
      k.lamp(at([222, 74], [225, 74], [231, 126], [225, 178], [222, 178], [227, 126]));
      k.lamp(at([424, 74], [421, 74], [416, 126], [421, 178], [424, 178], [419, 126]));
      k.text('SUPRIM', ...flat(at([421, 224])), k.r * 0.55, '#d9dce0', { style: '400', stretch: 1.3 });
    },
  },

  'msi-vanguard': {
    body: { col: '#26272b' },
    corners: [{ cut: 4 }, { cut: 7 }, { cut: 7 }, { cut: 4 }],
    lip: { col: '#101115', fin: 'gloss' },
    face(k) {
      const D: Paint = { col: '#67646a', fin: 'brushed' };
      const C: Paint = { col: '#2b2d32', fin: 'carbon' };
      const at = photo(k, [668, 22, 1262, 252], 866, 1071);
      // Warm grey metal, with carbon bands crossing between the fans.
      k.panel(at([670, 24], [850, 24], [832, 48], [858, 88], [866, 160], [718, 250], [670, 250]), D);
      k.panel(at([980, 24], [1228, 24], [1218, 62], [1256, 96], [1256, 168], [1186, 236], [1204, 250], [836, 250], [1070, 186], [1090, 176], [1074, 110], [900, 100]), D);
      k.panel(at([856, 24], [974, 24], [890, 100], [874, 120], [862, 88], [838, 48]), C, { down: 0.8 });
      k.panel(at([726, 250], [870, 162], [1068, 168], [1070, 122], [1084, 172], [1066, 182], [828, 250]), C, { down: 0.8 });
      k.panel(at([1232, 26], [1260, 26], [1260, 92], [1224, 60]), GLOSS);
      for (let i = 0; i < 4; i++) k.panel(at([1194 + i * 5, 238 - i * 17], [1260, 176 + i * 19], [1260, 186 + i * 19], [1200 + i * 5, 246 - i * 17]), GLOSS, { down: 0.4 });
      k.lamp(at([852, 26], [856, 26], [838, 48], [834, 48]));
      k.lamp(at([724, 247], [866, 164], [866, 168], [732, 247]));
    },
  },

  'sapphire-pulse': {
    body: { col: '#303136' },
    corners: [{ cut: 10 }, { cut: 12 }, { cut: 4 }, { cut: 3 }],
    lip: { col: '#1b1c1f', fin: 'gloss' },
    ink: '#d3202f',
    face: (k) => sapphire9(k, { col: '#d3142f', fin: 'gloss' }, 1.1, { col: '#26272b' }, { col: '#17181b' }),
  },

  'sapphire-pulse-7': {
    body: { col: '#4b4c51', fin: 'metal' },
    corners: [{ cut: 5 }, { cut: 5 }, { cut: 5 }, { cut: 5 }],
    lip: { col: '#17181b', fin: 'gloss' },
    ink: '#d3202f',
    face(k) {
      const R: Paint = { col: '#d8301f', fin: 'gloss' };
      const h = k.yt - k.yb;
      if (k.xs.length > 2) {
        // RX 7900: a plain slate plate with thin red lines above and below the fans.
        for (const y of [k.yt - h * 0.16, k.yb + h * 0.16]) k.line([[4, y], [k.len - 4, y]], 0.8, R);
        k.panel(strip(k, 2, k.len - 2, h * 0.1, true, 3), SLATE);
        k.panel(strip(k, k.len * 0.33, k.len - 2, h * 0.1, false, 6), COAL);
        return;
      }
      const m = k.gaps[0] ?? k.len / 2;
      const [b, t] = [k.yb + h * 0.09, k.yt - h * 0.12];
      k.panel([[5, b + 6], [11, b], [m - 6, b], [m + 6, b + 6], [k.len - 9, b + 6], [k.len - 4, b + 11], [k.len - 4, t - 6], [k.len - 9, t], [m + 12, t], [m, t - 7], [9, t - 7], [5, t - 11]], { col: '#121316', fin: 'gloss' }, { down: 0.4 });
      // Red outlined bars leaning across the gap, and an angle in two corners.
      const bar = (x: number, y: number, l: number) => {
        const p: Pt[] = [[x, y], [x + 5, y], [x + 5 + l * 0.75, y + l], [x + l * 0.75, y + l]];
        p.forEach((a, i) => k.line([a, p[(i + 1) % 4]!], 0.9, R));
      };
      bar(m - 22, b + 5, 10);
      bar(m - 10, b + 8, 14);
      bar(m - 5, k.fy + 6, 20);
      bar(m + 2, k.fy + 1, 26);
      bar(m + 17, t - 13, 8);
      k.line([[9, k.yb + h * 0.32], [9, b + 8], [13, b + 4], [27, b + 4]], 1, R);
      k.line([[k.len - 9, t - 17], [k.len - 9, t - 9], [k.len - 14, t - 4], [k.len - 30, t - 4]], 1, R);
      for (const [x, y] of [[8, t - 12], [k.len - 8, b + 11]] as const) k.screw(x, y);
    },
  },

  'sapphire-pure': {
    corners: [{ cut: 10 }, { cut: 12 }, { cut: 4 }, { cut: 3 }],
    lip: { col: '#7f848c' },
    face: (k) => sapphire9(k, { col: '#8b9097' }, 0.7, { col: '#33363b' }, STEEL),
  },

  'sapphire-nitro': {
    body: { col: '#8f8a7a', fin: 'mesh' },
    corners: [{ cut: 1.5 }, { cut: 1.5 }, { cut: 1.5 }, { cut: 1.5 }],
    lip: { col: '#26272a', fin: 'gloss' },
    face(k) {
      // Perforated plate with a solid rail along the top, solid ends and a darker bar beside each gap.
      const S: Paint = { col: '#827d6e', fin: 'metal' };
      const t = k.yt - (k.yt - k.yb) * 0.07;
      const box = (x0: number, x1: number, y0: number, y1: number): Pt[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      k.panel(box(1, k.len - 1, t, k.yt - 0.8), S);
      k.line([[2, t - 0.6], [k.len - 2, t - 0.6]], 0.8, { col: '#4c4a42' });
      k.panel(box(1, k.len * 0.045, k.yb + 1, t - 1.5), S, { down: 0.6 });
      k.panel(box(k.len * 0.965, k.len - 1, k.yb + 1, t - 1.5), S, { down: 0.6 });
      for (const x of [0.273, 0.729]) k.panel(box(k.len * x - 3.2, k.len * x + 3.2, k.yb + 1, t - 1.5), { col: '#5a574f', fin: 'metal' }, { down: 0.6 });
    },
  },

  'sapphire-nitro-7': {
    body: { col: '#434447', fin: 'metal' },
    corners: rounded(5),
    lip: { col: '#1b1c1f', fin: 'gloss' },
    face: (k) => nitro7(k, { col: '#c9ccd0', fin: 'metal' }),
  },

  'sapphire-nitro-79': {
    body: { col: '#a2a5ae', fin: 'metal' },
    corners: rounded(5),
    lip: { col: '#2a2b30', fin: 'gloss' },
    face: (k) => nitro7(k, { col: '#b9bcc5', fin: 'metal' }),
  },

  'gb-windforce': {
    body: { col: '#2b2d32' },
    corners: chamfer(11),
    lip: { col: '#1a1b1f', fin: 'gloss' },
    face: (k) => gigabyte(k, 4),
  },

  'gb-eagle': {
    body: { col: '#2e3035' },
    outline: (l, b, t) => {
      // Rounded shoulders with a shallow waist between the fans.
      const base = plate(0, l, b, t, [{ cut: 12 }, { cut: 12 }, { cut: 12 }, { cut: 12 }]);
      const waist = (y: number, d: number, f: number): Pt[] => [[l * f - 26, y], [l * f - 14, y + d], [l * f + 14, y + d], [l * f + 26, y]];
      const cut = [1 / 3, 2 / 3];
      return [...base.slice(0, 2), ...cut.flatMap((f) => waist(b, 2.5, f)), ...base.slice(2, 6), ...cut.reverse().flatMap((f) => waist(t, -2.5, f).reverse()), ...base.slice(6)];
    },
    lip: { col: '#1d1e22', fin: 'gloss' },
    face(k) {
      for (const m of k.gaps)
        for (const top of [true, false]) {
          gapTri(k, m, top, { col: '#3a3d43' }, 0.5, 0.25, { slope: (_, y) => -Math.abs(y - k.fy) * 0.03, down: 0.3 });
        }
      for (const right of [false, true]) for (const top of [true, false]) corner(k, right, top, 24, 22, 11, { col: '#3a3d43' });
      for (const x of [10, k.len - 10]) for (const y of [k.yb + 12, k.yt - 12]) k.line([[x - 2.5, y], [x + 2.5, y]], 1.6, STEEL);
    },
  },

  'gb-gaming': {
    body: { col: '#2b2d32' },
    corners: chamfer(16),
    lip: { col: '#17181c', fin: 'gloss' },
    face(k) {
      k.panel(plate(9, k.len - 9, k.yb + 3.5, k.yt - 3.5, [{ cut: 15 }, { cut: 15 }, { cut: 15 }, { cut: 15 }]), { col: '#36383e' }, { down: 0.8 });
      gigabyte(k, 3);
      k.text('GAMING', k.len * 0.66, k.yt - 7, k.len * 0.1, '#15161a', { style: 'italic 900', stretch: 1.5 });
    },
  },

  aorus: {
    body: { col: '#26282d', fin: 'metal' },
    corners: [{ cut: 8 }, { cut: 5 }, { cut: 5 }, { cut: 8 }],
    lip: { col: '#5b5f67', fin: 'metal' },
    face(k) {
      k.gaps.forEach((m, i) => {
        gapTri(k, m, true, COAL, 0.8, 0.1, { slope: (x) => -Math.abs(x - m) * 0.05 });
        gapTri(k, m, false, i ? { col: '#24262b', fin: 'carbon' } : COAL, 0.8, 0.1, { down: 0.5 });
        k.line([[m - k.r * 0.6, k.yb + 4], [m, k.yb + 8], [m + k.r * 0.6, k.yb + 4]], 1.4, STEEL);
      });
      corner(k, true, false, 60, 30, 4, { col: '#24262b', fin: 'carbon' });
      k.line([[k.len - 58, k.yb + 4], [k.len - 6, k.yb + 4], [k.len - 6, k.yb + 28]], 1.3, STEEL);
      corner(k, true, true, 34, 30, 4, SLATE);
      corner(k, false, true, 28, 26, 7, SLATE);
      corner(k, false, false, 28, 26, 7, COAL);
    },
  },

  'aorus-elite': {
    body: { col: '#34363b', fin: 'metal' },
    corners: [{ cut: 5 }, { cut: 5 }, { cut: 5 }, { cut: 5 }],
    lip: { col: '#17181b', fin: 'gloss' },
    face(k) {
      const D: Paint = { col: '#0d0e10' };
      // Rows of slanted slots along the bottom, reaching up between the fans, and a light at the far corner.
      const h = k.yt - k.yb;
      for (let i = 0; i * 17 + 30 < k.len - 14; i++) {
        const x = 8 + i * 17;
        k.panel([[x, k.yb + 4], [x + 9, k.yb + 4], [x + 15, k.yb + 8.5], [x + 6, k.yb + 8.5]], D, { down: 0.6 });
        k.panel([[x + 9, k.yb + 11], [x + 17, k.yb + 11], [x + 25, k.yb + 18], [x + 17, k.yb + 18]], D, { down: 0.6 });
      }
      for (const m of k.gaps) for (let i = 0; i < 2; i++) k.panel([[m - 10 + i * 8, k.yb + h * 0.21], [m - 4 + i * 8, k.yb + h * 0.21], [m + 4 + i * 4, k.yb + h * 0.36], [m + i * 4, k.yb + h * 0.36]], D, { down: 0.6 });
      k.lamp([[k.len - 24, k.yt - 26], [k.len - 14, k.yt - 21], [k.len - 1.5, k.yt - 21], [k.len - 1.5, k.yt - 24], [k.len - 13, k.yt - 24]]);
    },
  },

  'zotac-solid': {
    body: { col: '#626266', fin: 'metal' },
    corners: [{ cut: 12 }, { cut: 20 }, { cut: 20 }, { cut: 12 }],
    lip: { col: '#1b1c1f', fin: 'gloss' },
    face: (k) => zotac(k, { col: '#b9a07f', fin: 'metal' }, { col: '#7b7d83', fin: 'metal' }),
  },

  'zotac-amp': {
    body: { col: '#5b5a5c', fin: 'metal' },
    corners: [{ cut: 18 }, { cut: 18 }, { cut: 18 }, { cut: 18 }],
    lip: { col: '#1b1c1f', fin: 'gloss' },
    face: (k) => zotac(k, { col: '#c09a72', fin: 'metal' }, { col: '#77767a', fin: 'metal' }),
  },


  'zotac-twin': {
    body: { col: '#3b3d42' },
    corners: [{ cut: 18 }, { cut: 18 }, { cut: 18 }, { cut: 18 }],
    lip: { col: '#1d1e22', fin: 'gloss' },
    face: (k) => zotac(k, { col: '#b3b6bc', fin: 'metal' }, { col: '#63666d', fin: 'metal' }),
  },

  pny: {
    body: { col: '#26282c' },
    corners: [{ cut: 6 }, { cut: 7 }, { cut: 10 }, { cut: 6 }],
    lip: { col: '#141518', fin: 'gloss' },
    face(k) {
      if (!k.gaps.length) return waves(k, COAL);
      for (const m of k.gaps) {
        gapFold(k, m, true, { col: '#3b3e44' }, { col: '#2f3136' }, 0.95, 3);
        gapFold(k, m, false, { col: '#2f3136' }, { col: '#3b3e44' }, 0.95, 3);
      }
      corner(k, false, true, 32, 30, 5, { col: '#35383d' }, { slope: (x) => -(32 - x) * 0.07 });
      corner(k, false, false, 32, 30, 5, { col: '#303237' }, { slope: (x) => -(32 - x) * 0.07 });
      corner(k, true, true, 32, 30, 9, { col: '#35383d' }, { slope: (x) => -(x - k.len + 32) * 0.07 });
      corner(k, true, false, 32, 30, 7, { col: '#303237' }, { slope: (x) => -(x - k.len + 32) * 0.07 });
    },
  },

  // PNY Slim: a smooth rounded slab with thin seams between the fans.
  'pny-slim': {
    body: { col: '#25272a' },
    corners: rounded(9),
    lip: { col: '#141518', fin: 'gloss' },
    face(k) {
      const m = k.gaps[0] ?? k.len / 2;
      k.panel([[10, k.yt - 1.5], [2, k.yt - 10], [2, k.fy + k.r * 0.5], [m - k.r * 0.4, k.fy - k.r * 0.2], [m, k.fy - 4], [m + k.r * 0.55, k.yt - 1.5]], { col: '#303237' });
      k.panel([[m - k.r * 0.7, k.yb + 1.5], [m - 1, k.fy - 7], [m + 4, k.fy - 4], [k.len - 2, k.fy - k.r * 0.6], [k.len - 2, k.yb + 9], [k.len - 9, k.yb + 1.5]], { col: '#2d2f33' });
    },
  },

  'pny-argb': {
    body: { col: '#26282c' },
    corners: [{ cut: 5 }, { cut: 7 }, { cut: 10 }, { cut: 5 }],
    lip: { col: '#17181b', fin: 'gloss' },
    face(k) {
      for (const m of k.gaps) for (const top of [true, false]) gapTri(k, m, top, { col: '#33353a' }, 0.95, 0.35, { slope: (x) => -Math.abs(x - m) * 0.05 });
      // Light arcs round the outer half of the end fans, and slanted bars across the gaps.
      const n = k.xs.length;
      const R = k.r + 3.6;
      const arc = (x: number, a0: number, a1: number): Pt[] => Array.from({ length: 25 }, (_, i) => [x + Math.cos(a0 + ((a1 - a0) * i) / 24) * R, k.fy + Math.sin(a0 + ((a1 - a0) * i) / 24) * R]);
      const clip = (p: Pt[]) => p.filter(([x, y]) => x > 1.5 && x < k.len - 1.5 && y > k.yb + 1.5 && y < k.yt - 1.5);
      const band = (p: Pt[]) => {
        const q = clip(p);
        if (q.length > 3) k.lamp(ribbon(q, 2));
      };
      band(arc(k.xs[0]!, Math.PI * 0.55, Math.PI * 1.45));
      band(arc(k.xs[n - 1]!, -Math.PI * 0.45, Math.PI * 0.45));
      k.gaps.forEach((m, i) => {
        const l = i % 2 ? -1 : 1;
        k.lamp([[m - l * 20, k.yt - 4], [m - l * 13, k.yt - 4], [m + l * 3, k.fy + k.r * 0.42], [m - l * 2, k.fy + k.r * 0.42]]);
        k.lamp([[m - l * 20, k.yb + 4], [m - l * 13, k.yb + 4], [m + l * 3, k.fy - k.r * 0.42], [m - l * 2, k.fy - k.r * 0.42]]);
      });
    },
  },

  'xfx-swift': {
    outline: (l, b, t) => [[4, b], [l - 26, b], [l - 22, b + 4], [l - 4, b + 4], [l, b + 8], [l, t - 4], [l - 4, t], [4, t], [0, t - 4], [0, b + 4]],
    lip: { col: '#121316', fin: 'gloss' },
    face(k) {
      k.panel(plate(2.5, k.len - 2.5, k.yb + 6, k.yt - 2.5, [{ cut: 4 }, { cut: 5 }, { cut: 4 }, { cut: 4 }]), { col: '#232529' }, { down: 0.8 });
      for (const m of k.gaps) for (const y of [k.yt - 8, k.yb + 11]) k.screw(m, y);
    },
  },

  'xfx-quicksilver': {
    outline: (l, b, t) => [[l * 0.09, b], [l * 0.91, b], [l, b + 13], [l, t - 9], [l - 14, t], [14, t], [0, t - 9], [0, b + 13]],
    lip: { col: '#121316', fin: 'gloss' },
    face(k) {
      // A flat middle with long slanted facets falling away to the outline.
      const c = { col: '#34363b' };
      const d = { col: '#2a2c31' };
      const w = k.len * 0.13;
      k.panel([[w, k.yt - 1.5], [2, k.yt - 10], [2, k.fy + 4], [k.xs[0]!, k.fy + 4], [k.xs[0]! + 14, k.yt - 1.5]], d, { slope: (x) => -Math.max(0, w - x) * 0.07 });
      k.panel([[k.len - w, k.yt - 1.5], [k.len - 2, k.yt - 10], [k.len - 2, k.fy + 4], [k.xs.at(-1)!, k.fy + 4], [k.xs.at(-1)! - 14, k.yt - 1.5]], c, { slope: (x) => -Math.max(0, x - k.len + w) * 0.07 });
      k.panel([[w * 0.75, k.yb + 1.5], [2, k.yb + 14], [2, k.fy + 2], [k.xs[0]!, k.fy + 2], [k.xs[0]! + 14, k.yb + 1.5]], c, { slope: (x) => -Math.max(0, w - x) * 0.07 });
      k.panel([[k.len - w * 0.75, k.yb + 1.5], [k.len - 2, k.yb + 14], [k.len - 2, k.fy + 2], [k.xs.at(-1)!, k.fy + 2], [k.xs.at(-1)! - 14, k.yb + 1.5]], d, { slope: (x) => -Math.max(0, x - k.len + w) * 0.07 });
      for (const m of k.gaps) for (const top of [true, false]) gapTri(k, m, top, COAL, 0.6, 0.2, { slope: (x) => -Math.abs(x - m) * 0.05 });
    },
  },

  'xfx-mercury': {
    outline: (l, b, t) => [[l * 0.09, b], [l * 0.91, b], [l, b + 13], [l, t - 9], [l - 14, t], [14, t], [0, t - 9], [0, b + 13]],
    lip: { col: '#121316', fin: 'gloss' },
    face(k) {
      SHROUDS['xfx-quicksilver'].face(k);
      k.text('RADEON', k.len * 0.09, k.yt - 8, k.len * 0.125, '#e6e8eb', { rot: -9, style: '800', stretch: 1.25 });
      k.text('XFX', k.len * 0.905, k.yt - 8, k.len * 0.105, '#e6e8eb', { rot: 9, style: 'italic 900', stretch: 1.7 });
      // The light runs the full length of the top edge, narrow in the middle and flaring at both ends, and stops either side of the power plugs.
      k.edge(k.len * 0.06, k.len * 0.2, 0, 1, 'lamp', -0.7);
      k.edge(k.len * 0.2, k.len * 0.485, 0.36, 0.64, 'lamp');
      k.edge(k.len * 0.675, k.len * 0.8, 0.36, 0.64, 'lamp');
      k.edge(k.len * 0.8, k.len * 0.94, 0, 1, 'lamp', 0.7);
    },
  },

  'asrock-steel-legend': {
    corners: [{ cut: 5 }, { cut: 12 }, { cut: 5 }, { cut: 8 }],
    lip: { col: '#5a5d63' },
    face(k) {
      const G: Paint = { col: '#b4b8be' };
      const m = k.gaps[0] ?? k.len / 2;
      const s = (y: number) => m + (y - k.fy) * 0.55;
      k.panel([[6, k.yb + 2], [s(k.yb + 2) - 2, k.yb + 2], [s(k.yt - 2) - 2, k.yt - 2], [9, k.yt - 2], [2, k.yt - 9], [2, k.yb + 6]], G, { down: 0.8 });
      k.panel([[s(k.yb + 2) + 2, k.yb + 2], [k.len - 13, k.yb + 2], [k.len - 2, k.yb + 13], [k.len - 2, k.yt - 6], [k.len - 6, k.yt - 2], [s(k.yt - 2) + 2, k.yt - 2]], { col: '#eef0f3' });
      const L: Paint = { col: '#6e737b' };
      k.line([[8, k.yb + 7], [k.xs[0]! - 8, k.yb + 7]], 0.9, L);
      k.line([[k.xs.at(-1)! + 6, k.yt - 6], [k.len - 9, k.yt - 6], [k.len - 6, k.yt - 9], [k.len - 6, k.fy + 14]], 0.9, L);
      for (const g of k.gaps) {
        k.line([[g - 18, k.yb + 6], [g - 5, k.yb + 6], [g + 4, k.yb + 17]], 0.9, L);
        slashes(g + 8, k.yt - 7, k.yt - 4, 5, 1.8, 1.8, 1.5, (p) => k.panel(p, L));
      }
      for (let i = 0; i < 4; i++) k.line([[5, k.yb + 12 + i * 2.6], [10, k.yb + 12 + i * 2.6]], 1, L);
      for (const x of [8, k.len - 8]) k.screw(x, k.yt - 11);
    },
  },

  'asrock-challenger': {
    body: { col: '#232529' },
    corners: [{ cut: 4 }, { cut: 8 }, { cut: 5 }, { cut: 6 }],
    lip: { col: '#121316', fin: 'gloss' },
    face(k) {
      const m = k.gaps[0] ?? k.len / 2;
      const last = k.xs.at(-1)!;
      gapTri(k, m, true, { col: '#33353a', fin: 'mesh' }, 0.6, 0.15);
      gapTri(k, m, false, { col: '#33353a', fin: 'mesh' }, 0.6, 0.15);
      const W: Paint = { col: '#e4e6e9' };
      slashes(18, k.yt - 11, k.yt - 3.5, 5, 2.6, 2.2, 4, (p) => k.panel(p, W));
      // A bright metal corner sweeping round the last fan.
      k.panel([[last - k.r * 0.35, k.yt - 1.2], [last + k.r * 0.2, k.yt - 6], [last + k.r * 0.8, k.fy + k.r * 0.85], [k.len - 7, k.fy + 8], [k.len - 7, k.fy - k.r * 0.45], [k.len - 1.2, k.fy - k.r * 0.45], [k.len - 1.2, k.yt - 5], [k.len - 5, k.yt - 1.2]], { col: '#c3c6cb', fin: 'metal' });
      // The name in brackets along the bottom, below the first fan.
      k.text('[CHALLENGER]', 5 + k.r * 0.36, k.yb + 5.5, k.r * 0.72, W.col, { style: '900', deep: 1 });
      slashes(m + 2, k.yb + 3.5, k.yb + 9.5, 4, 2.2, 2, -3, (p) => k.panel(p, W));
    },
  },

  'asrock-taichi': {
    body: { col: '#2a2c31', fin: 'metal' },
    corners: chamfer(12),
    lip: { col: '#141518', fin: 'gloss' },
    face(k) {
      const S: Paint = { col: '#9b9ea4', fin: 'brushed' };
      for (const right of [false, true])
        for (const top of [true, false]) {
          corner(k, right, top, 58, 26, 11, S, { slope: (_, y) => -Math.abs(y - k.fy) * 0.02 });
          const w = right ? k.len - 62 : 62;
          const d = right ? -1 : 1;
          const p: Pt[] = [[w, k.yt - 2], [w - 12 * d, k.yt - 13], [w + 16 * d, k.yt - 13], [w + 24 * d, k.yt - 2]];
          k.panel(top ? p : mirror(k, p), SLATE);
        }
      for (const m of k.gaps)
        for (const top of [true, false]) {
          gapTri(k, m, top, GLOSS, 0.5, 0.2, { down: 0.8 });
          const p: Pt[] = [[m - 15, k.yt - 6], [m - 4, k.fy + k.r * 0.6], [m + 4, k.fy + k.r * 0.6], [m + 15, k.yt - 6]];
          k.line(top ? p : mirror(k, p), 1.2, GOLD);
          const q: Pt[] = [[m - 9, k.yt - 6], [m + 5, k.yt - 6], [m + 3, k.yt - 9.5], [m - 7, k.yt - 9.5]];
          k.lamp(top ? q : mirror(k, q));
        }
    },
  },

  'intel-le': {
    body: { col: '#3b3d41' },
    corners: rounded(9),
    lip: { col: '#46484d' },
    face(k) {
      k.line([[9, k.yt - 3], [k.len - 9, k.yt - 3]], 0.8, SLATE);
      k.line([[9, k.yb + 3], [k.len - 9, k.yb + 3]], 0.8, SLATE);
    },
  },
};

/** Flowing raised bands along both long sides that dip between the fans (ZOTAC, PNY's single fan card). */
function waves(k: Kit, paint: Paint) {
  const N = 60;
  for (const top of [true, false]) {
    const low = Array.from({ length: N + 1 }, (_, i): Pt => {
      const x = 2.5 + ((k.len - 5) * i) / N;
      const near = Math.min(...k.xs.map((c) => Math.abs(x - c)));
      const dip = Math.min(1, near / (k.r * 1.1));
      return [x, k.yt - 4 - 13 * dip * dip * (3 - 2 * dip)];
    });
    const p: Pt[] = [[11, k.yt - 1.5], ...low.filter(([x]) => x > 4 && x < k.len - 4).map(([x, y]): Pt => [x, Math.min(y, k.yt - 4)]), [k.len - 11, k.yt - 1.5]];
    k.panel(top ? p : mirror(k, p), paint, { slope: (_, y) => -Math.abs(y - k.fy) * 0.03 + 0.8 });
  }
}
