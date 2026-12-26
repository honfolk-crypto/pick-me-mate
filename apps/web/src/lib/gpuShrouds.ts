/**
 * The fan side of each graphics card line, as raised panels, slanted facets, thin lines and light bars laid over the
 * shroud's body. Shapes follow the makers' pictures (docs/GPU_LOOKS.md); gpuStyles.ts builds the rest of the card.
 *
 * Positions are mm in the card's own frame (x from the bracket, y from the slot edge), worked out from where the fans
 * sit so one drawing suits the two and three fan cards of a line. Panels are cut round the fan openings by the kit.
 */
import type { TextOpts } from './gpuBacks';
import { challenger, gigabyteG, icon, pnyMark, ROG, type Draw } from './gpuBadges';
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
  /** The white version of the card. */
  white: boolean;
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
  /** A fine line printed on the front, for outlines too thin to stand up. `deep` puts it on the body, below the raised panels. */
  pen(p: Pt[], w: number, colour: string, deep?: 1): void;
  /** A light bar (a dull lens where the card has no lighting). */
  lamp(p: Pt[]): void;
  /** Words or a mark printed on the front: middle, width, colour. `deep` puts them on the body, below the raised panels, `high` over a light. */
  text(s: string, x: number, y: number, w: number, colour: string, o?: TextOpts & { deep?: 1; high?: 1 }): void;
  mark(d: Draw, x: number, y: number, size: number, colour: string): void;
  /** A screw head on the front. */
  screw(x: number, y: number): void;
  /** A big round bolt with a hexagon socket. */
  bolt(x: number, y: number): void;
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
  /** No raised ring round the fans, just a hole in the plate. */
  flat?: 1;
  /** The front dips into the fan openings instead of ending in a raised ring. */
  dish?: 1;
  /** Different ring on one fan (ROG Astral's last fan, counted from the end). */
  lastLip?: Paint;
  /** Colour of the lettering on the top edge, and whether it sits on a raised strip there. */
  ink?: string;
  raised?: 1;
  face(k: Kit): void;
}

const TURN = Math.PI / 180;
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
const GLOSS: Paint = { col: '#17181b', fin: 'gloss' };
const COAL: Paint = { col: '#2a2c32' };
const SLATE: Paint = { col: '#454950', fin: 'metal' };
const GOLD: Paint = { col: '#c9a54a', fin: 'metal' };

const chamfer = (c: number): Shroud['corners'] => [{ cut: c }, { cut: c }, { cut: c }, { cut: c }];
const rounded = (c: number): Shroud['corners'] => [{ round: c }, { round: c }, { round: c }, { round: c }];

/** An arc round a fan, kept inside the shroud. */
function arcOf(k: Kit, x: number, R: number, a0: number, a1: number): Pt[] {
  return Array.from({ length: 29 }, (_, i): Pt => [x + Math.cos(a0 + ((a1 - a0) * i) / 28) * R, k.fy + Math.sin(a0 + ((a1 - a0) * i) / 28) * R]).filter(([a, b]) => a > 1.5 && a < k.len - 1.5 && b > k.yb + 1.5 && b < k.yt - 1.5);
}

/** Gigabyte's short raised dash at a corner. */
const dash = (k: Kit, x: number, y: number, dx: number, dy: number, col = '#8b8e93') => k.line([[x, y], [x + dx, y + dy]], 1.5, { col, fin: 'metal' });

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

/**
 * ZOTAC's front (Solid, AMP, Twin Edge): fields of fine slits inside a smooth frame, each field at its own slant, split
 * by an accent line that runs from the top edge to the bottom behind a fan. The name sits on a smooth band.
 */
function zotac(k: Kit, accent: Paint, rail: Paint) {
  if (k.white) [accent, rail] = [{ col: '#d3b95c', fin: 'metal' }, { col: '#e8e8ea' }];
  const two = k.xs.length < 3;
  const cut = two ? 20 : 15;
  const [x0, x1, y0, y1] = [2.5, k.len - 3, k.yb + 3.5, k.yt - 5];
  const inFrame = (x: number, y: number) => {
    const c = Math.max(0, cut - (y - y0), cut - (y1 - y));
    return y > y0 && y < y1 && x > x0 + c && x < x1 - c && k.xs.every((f) => Math.hypot(x - f, y - k.fy) > k.r + 2.6);
  };
  /** Slits rising at `deg` wherever `where` holds. */
  const field = (deg: number, where: (x: number, y: number) => boolean, pitch = 3.9) => {
    const [c, s] = [Math.cos(deg * TURN), Math.sin(deg * TURN)];
    for (let off = -k.len; off < k.len; off += pitch) {
      let from: Pt | null = null;
      let last: Pt = [0, 0];
      for (let t = -k.len; t < k.len * 1.5; t += 0.7) {
        const p: Pt = [t * c - off * s, k.fy + t * s + off * c];
        const on = inFrame(...p) && where(...p);
        if (on) [from, last] = [from ?? p, p];
        else if (from) {
          if (Math.hypot(last[0] - from[0], last[1] - from[1]) > 2.5) {
            // A dark groove with light catching its lower side.
            k.pen([[from[0] + s * 0.75, from[1] - c * 0.75], [last[0] + s * 0.75, last[1] - c * 0.75]], 0.7, k.white ? '#101113' : '#7b7b7c', 1);
            k.pen([from, last], 1.5, '#17181a', 1);
          }
          from = null;
        }
      }
    }
  };
  const [first, end] = [k.xs[0]!, k.xs.at(-1)!];
  const s = k.len / (two ? 225 : 310);
  // The accent line: its foot and head on the long edges.
  const [foot, head] = two ? [50 * s, 160 * s] : [125 * s, 172 * s];
  const slope = (k.yt - k.yb) / (head - foot);
  const lean = Math.atan(slope) / TURN;
  /** How far right of the accent line. */
  const past = (x: number, y: number) => x - foot - (y - k.yb) / slope;
  k.line([[foot + 3.5 / slope, k.yb + 3.5], [head - 5 / slope, k.yt - 5]], 1.6, accent);
  const g = k.gaps[0] ?? k.len / 2;
  const fall = two ? -45 : -32;
  /** Height above the middle of the name's band, measured across it. */
  const [nx, ny] = two ? [101 * s, k.yt - 21] : [g - 6, k.yt - 15];
  const band = (x: number, y: number) => Math.abs((y - ny) * Math.cos(fall * TURN) - (x - nx) * Math.sin(fall * TURN));
  const falls = (x: number, y: number) => past(x, y) < -2.5 && x > first - k.r * 0.55 && y > k.fy - 6 && band(x, y) > 7;
  if (two) {
    field(fall, (x, y) => falls(x, y) || (past(x, y) > 2.5 && x < end + k.r * 0.72));
    field(45, (x, y) => (x < first && past(x, y) < -2.5 && !(y > k.fy && x > first - k.r * 0.62)) || x > end + k.r * 0.8);
  } else {
    const second = k.gaps[1]!;
    field(fall, (x, y) => falls(x, y) || (y < k.fy - 5 && x > second - k.r && x < end + k.r * 0.6 && past(x, y) > 2.5));
    field(lean, (x, y) => (y < k.fy - 9 && x > first && past(x, y) < -2.5) || (y > k.fy - 2 && x < end + k.r * 0.6 && past(x, y) > 2.5));
    field(52, (x, y) => (x < first && !(y > k.fy && x > first - k.r * 0.6)) || x > end + k.r * 0.68);
  }
  k.panel(strip(k, cut, k.len - cut, 4, true, 1), rail, { slope: (_, y) => -(y - k.yt + 4) * 0.2 });
  k.text('ZOTAC GAMING', nx, ny, k.r * (two ? 0.6 : 0.62), accent.col, { rot: -fall, style: '900', stretch: 0.85, deep: 1 });
}

/** Sapphire's RX 9000 front (Pulse and Pure share it): seams and marks running round the fans, louvres at the top. */
function sapphire9(k: Kit, line: Paint, w: number, low: Paint, seam: Paint) {
  if (k.xs.length < 3) {
    const at = photo(k, [215, 152, 1375, 690], 795);
    // The lower part steps down in darker pieces, and louvres run along the top between the fans.
    k.panel(at([217, 524], [300, 524], [330, 600], [430, 645], [610, 645], [680, 560], [900, 560], [985, 660], [1170, 660], [1270, 600], [1290, 530], [1372, 530], [1372, 688], [217, 688]), low, { down: 0.8 });
    k.panel(at([575, 164], [1078, 164], [1050, 200], [960, 232], [645, 232]), low, { down: 0.6 });
    for (let i = 0; i < 8; i++) k.panel(at([604 + i * 55, 166], [622 + i * 55, 166], [666 + i * 55, 226], [654 + i * 55, 226]), seam, { down: 0.2 });
    k.line(at([700, 286], [750, 286], [820, 350]), w * 0.6, seam);
    k.line(at([540, 156], [576, 190], [650, 190]), w * 0.6, seam);
    // The coloured lines.
    k.line(at([222, 207], [363, 207], [385, 224]), w, line);
    k.line(at([222, 235], [306, 317]), w, line);
    k.line(at([268, 284], [276, 300], [300, 322]), w * 0.6, line);
    k.line(at([665, 239], [825, 239], [880, 298]), w, line);
    k.line(at([930, 238], [850, 238]), w, line);
    k.line(at([844, 246], [884, 288]), w, line);
    k.line(at([738, 362], [854, 480]), w, line);
    k.line(at([756, 392], [796, 432], [812, 440]), w * 0.6, line);
    k.line(at([728, 468], [765, 505], [860, 505]), w, line);
    k.line(at([1172, 204], [1255, 204], [1366, 316]), w, line);
    k.line(at([1256, 214], [1290, 250]), w * 0.6, line);
    k.line(at([1310, 408], [1357, 458], [1312, 503], [1294, 503]), w, line);
    k.pen(at([700, 566], [722, 590]), 1, '#55575c');
    return;
  }
  const at = photo(k, [0, 0, 1475, 587], 508, 957);
  // The lower part steps down in darker pieces, and louvres run along the top of the middle.
  k.panel(at([4, 420], [100, 420], [250, 560], [390, 560], [500, 420], [960, 420], [1110, 560], [1290, 560], [1440, 420], [1470, 420], [1470, 582], [4, 582]), low, { down: 0.8 });
  k.panel(at([385, 8], [945, 8], [1000, 74], [450, 74]), low, { down: 0.6 });
  for (let i = 0; i < 9; i++) k.panel(at([412 + i * 62, 12], [434 + i * 62, 12], [482 + i * 62, 66], [468 + i * 62, 66]), seam, { down: 0.2 });
  k.line(at([350, 4], [440, 88], [1010, 88]), w * 0.6, seam);
  // The coloured lines.
  k.line(at([12, 52], [24, 52], [80, 116]), w, line);
  k.line(at([30, 49], [406, 49], [524, 176]), w, line);
  k.line(at([444, 96], [506, 160], [524, 160]), w * 0.7, line);
  k.line(at([452, 82], [890, 82]), w, line);
  k.line(at([444, 96], [536, 96]), w * 0.7, line);
  k.line(at([484, 392], [500, 414], [548, 414]), w, line);
  k.line(at([914, 412], [1470, 412]), w, line);
  k.line(at([996, 43], [1406, 43], [1430, 78], [1448, 78]), w, line);
  k.line(at([996, 43], [1034, 82]), w, line);
  k.line(at([1420, 46], [1470, 130]), w, line);
  // Short moulded marks.
  for (const [x, y] of [[950, 110], [946, 480], [526, 486], [1066, 500], [1380, 540], [474, 544]] as const) k.pen(at([x - 14, y + 14], [x - 2, y], [x - 16, y - 14]), 1, seam.col);
  k.screw(...flat(at([1455, 560])));
}

/** Nitro+ RX 9000. */
const NITRO_9: Shroud = {
  body: { col: '#8a867b', fin: 'mesh' },
  corners: [{ cut: 1.5 }, { cut: 1.5 }, { cut: 1.5 }, { cut: 1.5 }],
  dish: 1,
  lip: { col: '#26272a', fin: 'gloss' },
  face(k) {
    // Perforated plate with a solid rail along the top, solid ends and a darker bar beside each gap.
    const S: Paint = { col: '#6f716e', fin: 'coated' };
    const t = k.yt - (k.yt - k.yb) * 0.07;
    const box = (x0: number, x1: number, y0: number, y1: number): Pt[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    k.panel(box(1, k.len - 1, t, k.yt - 0.8), S);
    k.line([[2, t - 0.6], [k.len - 2, t - 0.6]], 0.8, { col: '#4c4a42' });
    k.panel(box(1, k.len * 0.045, k.yb + 1, t - 1.5), S, { down: 0.6 });
    k.panel(box(k.len * 0.965, k.len - 1, k.yb + 1, t - 1.5), S, { down: 0.6 });
    for (const x of [0.273, 0.729]) k.panel(box(k.len * x - 3.2, k.len * x + 3.2, k.yb + 1, t - 1.5), { col: '#626461', fin: 'coated' }, { down: 0.6 });
  },
};

export const SHROUDS: Record<GpuLookId, Shroud> = {
  // Founders Edition is built apart (no plate over the fins): see gpuStyles.
  fe: { body: { col: '#54514e', fin: 'metal' }, corners: rounded(13), face: () => {} },

  'asus-tuf': {
    body: { col: '#373635' },
    outline: (l, b, t) => {
      // Small steps where the corner pieces meet the long sides.
      const n = l * 0.24;
      return [[7, b], [n, b], [n + 3, b + 2], [l - n - 3, b + 2], [l - n, b], [l - 7, b], [l, b + 7], [l, t - 7], [l - 7, t], [l - n, t], [l - n - 3, t - 2], [n + 3, t - 2], [n, t], [7, t], [0, t - 7], [0, b + 7]];
    },
    lip: { col: '#33322f' },
    face(k) {
      const at = photo(k, [33, 2, 1598, 598], 563, 1070);
      const mm = k.len / 1565;
      const M: Paint = { col: '#474746', fin: 'coated' };
      const A: Paint = { col: '#c5c4c1', fin: 'coated' };
      // Two long brushed plates with aluminium ends, a dark band behind the fans between them.
      for (const f of [1, -1]) {
        const m = (...p: Pt[]) => at(...(f > 0 ? p : p.map(([x, y]): Pt => [x, 600 - y])));
        k.panel(m([232, 8], [1396, 8], [1396, 176], [232, 176]), M, { bevel: 1.4 });
        k.panel(m([78, 8], [228, 8], [228, 176], [44, 176], [38, 168], [38, 40]), A, { bevel: 1.4 });
        k.panel(m([1400, 8], [1556, 8], [1594, 48], [1594, 168], [1588, 180], [1400, 180]), A, { bevel: 1.4 });
        for (const x of [108, 1524]) k.bolt(...flat(m([x, 80])));
      }
      k.text('TUF GAMING', ...flat(at([1068, 72])), 184 * mm, '#dcdcd8', { style: '900', stretch: 0.85 });
      if (k.gaps.length > 1) k.text('GET TUF \u00b7 GAME TOUGH', ...flat(at([560, 505])), 130 * mm, '#dcdcd8', { style: '900', stretch: 0.8 });
      for (let i = 0; i < 7; i++) k.panel(at([500 + i * 18, 531], [510 + i * 18, 531], [521 + i * 18, 514], [511 + i * 18, 514]), { col: '#dcdcd8' });
      for (let i = 0; i < 5; i++) k.panel(at([1436 + i * 17, 28], [1445 + i * 17, 28], [1445 + i * 17, 17], [1436 + i * 17, 17]), { col: '#d8cf3a' });
    },
  },

  'asus-prime': {
    body: { col: '#36383c' },
    corners: [{ round: 3 }, { round: 14 }, { round: 9 }, { round: 3 }],
    dish: 1,
    lip: { col: '#1d1e22', fin: 'gloss' },
    face(k) {
      const W: Paint = { col: '#e3e5e8' };
      const at = photo(k, [65, 2, 1598, 562], 580, 1080);
      const mm = k.len / 1533;
      const last = k.gaps.length > 1;
      // The top rolls over into the edge, with the names wrapping round it (gpuTops.ts).
      // White lines: under the roll, down between the fans, and curling up from the bottom edge.
      k.line(at([76, 78], [1582, 78]), 1, W);
      const turn = Array.from({ length: 7 }, (_, i): Pt => [538 - Math.cos((i / 12) * Math.PI) * 45, 515 - Math.sin((i / 12) * Math.PI) * 44]);
      k.line(at([493, 552], ...turn, [1586, 471]), 1, W);
      k.line(at([580, 82], [580, 471]), 0.8, W);
      k.line(at([580, 82], [580, 180]), 2.4, W);
      if (last) k.line(at([1080, 82], [1080, 556]), 0.8, W);
      k.panel(at([1036, 100], [1062, 92], [1062, 122]), BLACK);
      for (let i = 0; i < 3; i++) k.line(at([106, 481 + i * 18], [130, 481 + i * 18]), 1.2, { col: '#0c0d0f' });
      k.text('ASUS', ...flat(at([605, 518])), 105 * mm, '#0f1012', { style: 'italic 900', stretch: 1.5, deep: 1 });
    },
  },

  'asus-dual': {
    body: { col: '#393b3f', fin: 'coated' },
    corners: [{ round: 3 }, { round: 24 }, { round: 24 }, { round: 3 }],
    lip: { col: '#1d1e22', fin: 'gloss' },
    face(k) {
      const c = k.gaps[0] ?? k.len / 2;
      for (const top of [true, false]) {
        // A glossy rim piece along each long side, stepping inwards in the middle.
        const p: Pt[] = [[2, k.yt - 1], [2, k.yt - 3.5], [c - 26, k.yt - 3.5], [c - 21, k.yt - 7.5], [c + 21, k.yt - 7.5], [c + 26, k.yt - 3.5], [k.len - 22, k.yt - 3.5], [k.len - 18, k.yt - 1]];
        k.panel(top ? p : mirror(k, p), GLOSS);
      }
      k.pen([[c - 30, k.yb + 9], [c - 8, k.fy - 14], [c + 8, k.fy + 14], [c + 30, k.yt - 9]], 0.9, '#141517');
      k.pen([[c + 30, k.yb + 9], [c + 12, k.fy - 22], [c + 4, k.fy - 7]], 0.9, '#141517');
      for (let i = 0; i < 3; i++) k.line([[5, k.yb + 6 + i * 3], [10, k.yb + 6 + i * 3]], 1.1, SLATE);
      slashes(k.len - 24, k.yt - 13, k.yt - 11, 3, 2, 1.6, -1.6, (p) => k.panel(p, SLATE));
    },
  },

  'asus-dual-silver': {
    body: { col: '#191a1c', fin: 'gloss' },
    outline: (l, b, t) => {
      const h = t - b;
      return [[3, b], [l * 0.15, b], [l * 0.165, b + 3], [l * 0.18, b], [l * 0.535, b], [l * 0.55, b + 2.5], [l * 0.565, b], [l * 0.855, b], [l * 0.87, b + 2.5], [l * 0.885, b], [l - 4, b], [l, b + 5], [l, b + h * 0.68], [l - 2, b + h * 0.69], [l, b + h * 0.71], [l, t - 14], [l - 14, t], [l * 0.45, t], [l * 0.44, t - 4], [l * 0.425, t], [4, t], [0, t - 4], [0, b + 3]];
    },
    lip: { col: '#131416', fin: 'gloss' },
    face(k) {
      const S: Paint = { col: '#c3c5c8', fin: 'coated' };
      const L: Paint = { col: '#26272a' };
      const H: Paint = { col: '#2a2b2e', fin: 'gloss' };
      const at = photo(k, [98, 2, 1600, 707], 858);
      const mm = k.len / 1502;
      // The glossy upper pieces overlap at a slant between the fans.
      k.panel(at([100, 8], [742, 8], [775, 55], [912, 190], [100, 186]), H, { down: 0.2, bevel: 1.2 });
      k.panel(at([775, 6], [1500, 6], [1594, 100], [1594, 200], [945, 196], [782, 42]), H, { bevel: 1.2 });
      // Silver panels round the lower half of both fans.
      k.panel(at([112, 218], [400, 218], [500, 350], [700, 548], [762, 548], [872, 668], [345, 668], [112, 432]), S);
      k.panel(at([795, 220], [920, 220], [1000, 350], [1130, 668], [945, 668], [782, 510], [815, 490], [830, 350]), S);
      k.panel(at([1400, 235], [1575, 235], [1575, 672], [1450, 672], [1390, 625], [1400, 400]), S);
      // The fine printed outlines on them.
      const pen = (...p: Pt[]) => k.pen(at(...p), 0.6, L.col);
      pen([124, 228], [190, 228], [166, 346], [128, 346], [128, 420], [186, 480]);
      pen([808, 230], [890, 230], [886, 242]);
      pen([790, 507], [908, 507]);
      pen([815, 488], [815, 496], [823, 496]);
      pen([898, 488], [898, 496], [889, 496]);
      pen([846, 487], [855, 471], [864, 487], [846, 487]);
      pen([830, 520], [962, 660], [1082, 660], [1030, 610]);
      pen([622, 660], [812, 660], [740, 586], [622, 660]);
      pen([1524, 246], [1566, 246], [1566, 492], [1516, 492]);
      pen([1566, 492], [1474, 570], [1566, 664]);
      for (const [x, y] of [[132, 236], [757, 564], [1414, 624]] as const) k.panel(at([x - 8, y - 5], [x + 8, y - 5], [x, y + 8]), L);
      k.text('DUAL', ...flat(at([868, 522])), 80 * mm, '#3a3b3e', { style: '400', stretch: 1.9 });
      for (let i = 0; i < 7; i++) k.panel(at([1540 + (i % 3) * 10, 600 + ((i / 3) | 0) * 12], [1545 + (i % 3) * 10, 600 + ((i / 3) | 0) * 12], [1545 + (i % 3) * 10, 606 + ((i / 3) | 0) * 12], [1540 + (i % 3) * 10, 606 + ((i / 3) | 0) * 12]), L);
      // The big D and small letters cut into the black, and the badge in the bottom corner.
      const G = '#4b4d52';
      const D = Array.from({ length: 9 }, (_, i): Pt => [190 + Math.sin((i / 8) * Math.PI) * 48, 95 - Math.cos((i / 8) * Math.PI) * 52]);
      k.pen(at([138, 43], ...D, [138, 147]), 0.7, G);
      k.text('UAL', ...flat(at([290, 55])), 100 * mm, '#4b4d52', { style: '400', stretch: 1.5 });
      k.pen(at([126, 520], [126, 662], [255, 662], [126, 520]), 0.6, G);
      k.pen(at([134, 652], [150, 622], [205, 622], [205, 652], [134, 652]), 0.6, G);
    },
  },

  'rog-astral': {
    body: { col: '#2b2b2a' },
    corners: chamfer(8),
    lip: { col: '#1b1c1f', fin: 'gloss' },
    lastLip: { col: '#d9dce0', fin: 'metal' },
    face(k) {
      const at = photo(k, [38, 2, 1577, 600], 545, 1040);
      const mm = k.len / 1539;
      const F: Paint = { col: '#333332' };
      const S: Paint = { col: '#9d9a97', fin: 'metal' };
      // Glossy black round the last fan, inside the frame.
      k.panel(at([950, 34], [1538, 34], [1538, 550], [1500, 568], [1440, 520], [1150, 540], [1040, 330], [1060, 160]), { col: '#0d0e10', fin: 'gloss' }, { down: 0.8 });
      // A dark cast frame all the way round, split at a slant before the last fan.
      k.panel(at([40, 40], [75, 4], [912, 4], [962, 34], [960, 62], [928, 30], [90, 30], [72, 48], [72, 552], [92, 574], [1420, 574], [1446, 598], [70, 598], [40, 562]), F);
      k.panel(at([924, 4], [1545, 4], [1575, 34], [1575, 566], [1545, 598], [1482, 598], [1420, 520], [1444, 510], [1500, 566], [1535, 548], [1535, 36], [1016, 36], [1078, 150], [1052, 166], [950, 40]), F);
      // The silver inner plate, dished round the first two fans.
      k.panel(at([82, 62], [962, 62], [1062, 160], [1058, 330], [1080, 420], [1150, 534], [106, 534], [78, 508], [78, 66]), S, {
        slope: (x, y) => Math.max(-2, ...k.xs.slice(0, -1).map((c) => (Math.hypot(x - c, y - k.fy) < k.r + 9 ? -0.4 : -1.1))),
        bevel: 1,
      });
      const L = '#4a494b';
      k.pen(at([84, 508], [84, 86], [96, 72], [162, 72], [176, 90]), 0.6, L);
      for (const [a, b, y] of [[526, 604, 127], [506, 606, 490], [985, 1034, 127], [958, 1036, 490]] as const) k.pen(at([a, y], [b, y]), 0.6, L);
      k.panel(at([488, 76], [642, 76], [624, 98], [510, 98]), { col: '#b9b9bb', fin: 'metal' });
      k.mark(icon(ROG, 2), ...flat(at([534, 87])), 30 * mm, '#1b1c1f');
      k.text('REPUBLIC OF GAMERS', ...flat(at([590, 87])), 62 * mm, '#1b1c1f', { style: '700' });
      // The strip light behind the upper rail, in three lengths.
      for (const [a, b] of [[108, 304], [372, 620], [690, 944]] as const) k.lamp(at([a, 35], [b, 35], [b + 4, 49], [a, 49]));
      for (const [a, b] of [[310, 366], [626, 684]] as const) k.panel(at([a, 33], [b, 33], [b, 50], [a, 50]), { col: '#3b3b3e', fin: 'gloss' }, { down: 0.8 });
    },
  },

  'msi-gaming': {
    body: { col: '#363837' },
    corners: [{ cut: 5 }, { cut: 14 }, { cut: 8 }, { cut: 5 }],
    dish: 1,
    lip: { col: '#1f2021', fin: 'coated' },
    face(k) {
      if (k.gaps.length > 1) {
        // Matt grey ends, and a dark see-through X over lit slashes in the middle.
        const at = photo(k, [56, 262, 1412, 762], 506, 939);
        const E: Paint = { col: '#4d4f4c', fin: 'coated' };
        const G: Paint = { col: '#2b2826', fin: 'gloss' };
        const B: Paint = { col: '#242527', fin: 'gloss' };
        // Matt grey ends, notched by a dark strip low beside the bracket and high at the far end.
        k.panel(at([60, 266], [350, 266], [478, 312], [430, 334], [330, 334], [330, 700], [400, 700], [318, 750], [60, 740], [60, 632], [120, 612], [100, 590], [60, 582]), E, { slope: (x) => -Math.max(0, 26 - x) * 0.05 });
        k.panel(at([1130, 266], [1408, 266], [1408, 368], [1310, 338], [1120, 304], [1060, 304]), E, { slope: (x) => -Math.max(0, x - k.len + 26) * 0.05 });
        k.panel(at([980, 696], [1200, 696], [1330, 640], [1372, 520], [1408, 510], [1408, 742], [1092, 752]), E, { slope: (x) => -Math.max(0, x - k.len + 26) * 0.05 });
        k.panel(at([62, 588], [100, 594], [118, 612], [62, 628]), B);
        k.panel(at([1408, 374], [1312, 346], [1340, 400], [1376, 488], [1408, 484]), B);
        // The see-through plates over and under the middle fan, and the ribbed black between them.
        k.panel(at([368, 266], [1112, 266], [1052, 302], [940, 340], [830, 322], [720, 296], [610, 322], [590, 312], [488, 306]), G, { down: -0.6 });
        k.panel(at([326, 754], [410, 700], [520, 652], [610, 700], [720, 726], [830, 700], [850, 690], [972, 700], [1080, 756]), G, { down: -0.6 });
        const M: Paint = { col: '#1c1d1f', fin: 'coated' };
        k.panel(at([434, 342], [490, 316], [588, 320], [610, 330], [610, 690], [524, 644], [410, 690], [380, 690], [380, 342]), M, { down: 0.6 });
        k.panel(at([830, 330], [940, 348], [1056, 310], [1110, 312], [1110, 690], [980, 690], [850, 682], [830, 690]), M, { down: 0.6 });
        for (const m of [k.gaps[0]!, k.gaps.at(-1)!]) for (let i = -5; i < 6; i++) k.line([[m - 9 + i * 0.6, k.fy + i * 3.4 - 3], [m + 9 + i * 0.6, k.fy + i * 3.4 + 3]], 0.5, { col: '#35363a' });
        // Three slashes shine through each plate.
        for (const [x, y, d] of [[826, 330, 1], [436, 752, 0]] as const) for (let i = 0; i < 3; i++) {
          const q = x + i * 56;
          k.lamp(d ? at([q, y - i * 2], [q + 26, y - i * 2], [q + 74, 276], [q + 48, 276]) : at([q, y - 4], [q + 26, y - 4], [q + 74, 700 - i * 6], [q + 48, 700 - i * 6]));
        }
        return;
      }
      // Two fans: the same plates, meeting over one black ribbed middle.
      const at = photo(k, [60, 275, 1160, 815], 640);
      const E: Paint = { col: '#4d4f4c', fin: 'coated' };
      const G: Paint = { col: '#2b2826', fin: 'gloss' };
      const lean = (x: number) => -Math.max(0, 24 - x, x - k.len + 24) * 0.05;
      k.panel(at([64, 279], [136, 279], [262, 322], [262, 440], [150, 452], [80, 460], [64, 446]), E, { slope: lean });
      k.panel(at([64, 628], [80, 612], [165, 615], [262, 640], [262, 732], [470, 772], [392, 800], [64, 786]), E, { slope: lean });
      k.panel(at([882, 279], [1156, 279], [1156, 450], [1122, 430], [980, 430], [980, 330], [796, 320]), E, { slope: lean });
      k.panel(at([1132, 650], [1156, 656], [1156, 811], [1124, 811], [880, 768], [880, 700], [1060, 660]), E, { slope: lean });
      k.panel(at([152, 279], [866, 279], [780, 316], [690, 352], [560, 352], [480, 318], [330, 306], [268, 318]), G, { down: -0.6 });
      k.panel(at([410, 808], [486, 774], [560, 742], [700, 700], [790, 742], [880, 776], [1106, 808]), G, { down: -0.6 });
      k.panel(at([480, 330], [560, 358], [690, 358], [796, 326], [796, 736], [700, 694], [560, 736], [480, 766]), { col: '#1c1d1f', fin: 'coated' }, { down: 0.6 });
      const m = k.gaps[0]!;
      for (let i = -5; i < 6; i++) k.line([[m - 7, k.fy + i * 3.4 - 3], [m + 7, k.fy + i * 3.4 + 3]], 0.5, { col: '#35363a' });
      for (const [x, y, t] of [[502, 336, 284], [582, 800, 712]] as const) for (let i = 0; i < 3; i++) {
        const q = x + i * 62;
        k.lamp(at([q, y], [q + 24, y], [q + 74, t], [q + 50, t]));
      }
    },
  },

  'msi-ventus': {
    body: { col: '#1e2024' },
    dish: 1,
    corners: chamfer(3),
    lip: { col: '#b2b4b6', fin: 'metal' },
    face(k) {
      const S: Paint = k.white ? { col: '#e4e5e7' } : { col: '#c6c8ca', fin: 'metal' };
      const H: Paint = { col: '#060607' };
      const { r, fy, yb, yt, len: L } = k;
      k.panel(plate(1.5, L - 1.5, yb + 1.5, yt - 1.5, [{ cut: 5 }, { cut: 5 }, { cut: 5 }, { cut: 5 }]), S, { down: 0.8 });
      const slot = (x: number, top: boolean) => k.line([[x, top ? yt - r * 0.1 : yb + r * 0.1], [x, top ? yt - r * 0.46 : yb + r * 0.46]], 2.4, H);
      if (k.gaps.length > 1) {
        // Black along the top but for a silver hump over the middle fan, and black below that fan.
        const m = k.xs[1]!;
        for (const s of [-1, 1]) k.panel([[s < 0 ? L * 0.07 : L * 0.93, yt], [m + s * r * 0.5, yt], [m + s * r * 0.74, yt - r * 0.27], [m + s * r * 1.6, yt - r * 0.27], [s < 0 ? L * 0.1 : L * 0.9, yt - r * 0.24]], BLACK, { down: 0.4 });
        k.panel([[m - r * 1.25, yb], [m - r * 1.15, fy - r * 0.85], [m - r * 0.87, fy - r * 0.64], [m + r * 0.87, fy - r * 0.64], [m + r * 1.15, fy - r * 0.85], [m + r * 1.25, yb]], BLACK, { down: 0.4 });
        for (const g of k.gaps) slot(g, true);
      } else {
        // Two fans: the black runs behind the first fan along the top and behind the second along the bottom.
        const g = k.gaps[0] ?? L / 2;
        const at = photo(k, [82, 318, 1068, 858], 575);
        k.panel(at([190, 318], [708, 318], [632, 392], [470, 392], [215, 385]), BLACK, { down: 0.4 });
        k.panel(at([445, 858], [512, 782], [668, 782], [925, 797], [962, 828], [962, 858]), BLACK, { down: 0.4 });
        slot(g, true);
        slot(g, false);
      }
      for (const right of [false, true]) for (const top of [true, false]) corner(k, right, top, 17, 17, 3, S, { down: -0.4 });
      for (const x of [10, L - 10]) for (const y of [yb + 16, yt - 16]) k.pen([[x - 0.3, y], [x + 0.3, y]], 1.8, '#101113');
    },
  },

  'msi-shadow': {
    body: { col: '#1b1c1f' },
    corners: [{ cut: 5 }, { cut: 12 }, { cut: 14 }, { cut: 5 }],
    lip: { col: '#15161a', fin: 'gloss' },
    face(k) {
      // One smooth plate with a dark seam between the fans.
      k.panel(plate(2.5, k.len - 2.5, k.yb + 2.5, k.yt - 2.5, [{ cut: 5 }, { cut: 11 }, { cut: 13 }, { cut: 5 }]), { col: '#25262a' }, { down: 0.4 });
      for (const m of k.gaps) k.line([[m, k.yb + 2], [m, k.yt - 2]], 1.6, BLACK);
      for (const m of k.gaps) for (const y of [k.yt - 8, k.yb + 8]) k.screw(m - 5, y);
      k.panel(strip(k, k.len * 0.3, k.len * 0.62, 5.5, false), GLOSS);
    },
  },

  'msi-suprim': {
    body: { col: '#3b424a' },
    corners: [{ cut: 6 }, { cut: 6 }, { cut: 6 }, { cut: 6 }],
    lip: { col: '#15161a', fin: 'gloss' },
    face(k) {
      const S: Paint = { col: '#a5a5a3', fin: 'coated' };
      const B: Paint = { col: '#454d56', fin: 'coated' };
      const at = photo(k, [36, 20, 612, 238], 226, 420);
      // Eight-sided black surrounds, blue-grey ends and one long silver blade across the middle.
      k.panel(at([184, 22], [500, 22], [446, 62], [422, 108], [432, 158], [396, 236], [105, 236], [176, 202], [224, 150], [224, 100], [206, 58]), S, { down: 0.8 });
      k.panel(at([40, 22], [180, 22], [198, 50], [130, 30], [66, 58], [38, 96]), B, { down: 0.8 });
      k.panel(at([38, 148], [62, 194], [110, 222], [100, 236], [40, 236]), B, { down: 0.8 });
      k.panel(at([505, 22], [606, 22], [611, 74], [588, 62], [550, 36], [486, 38]), B, { down: 0.8 });
      k.panel(at([611, 150], [608, 236], [476, 236], [520, 224], [586, 190]), B, { down: 0.8 });
      k.panel(at([426, 160], [462, 206], [472, 236], [380, 236]), { col: '#24262b', fin: 'metal' }, { down: 0.3 });
      for (const x of k.xs) {
        const R = (k.r + 5.6) / Math.cos(Math.PI / 8);
        const eight = Array.from({ length: 8 }, (_, i): Pt => [x + Math.cos((i * Math.PI) / 4) * R, k.fy + Math.sin((i * Math.PI) / 4) * R]);
        // Where two meet, each stops halfway.
        const [lo, hi] = [Math.max(1.5, ...k.gaps.filter((m) => m < x)), Math.min(k.len - 1.5, ...k.gaps.filter((m) => m > x))];
        k.panel(eight.map(([a, b]): Pt => [Math.min(hi, Math.max(lo, a)), Math.min(k.yt - 1, Math.max(k.yb + 1, b))]), { col: '#17181b', fin: 'gloss' });
      }
      k.lamp(at([222, 74], [225, 74], [231, 126], [225, 178], [222, 178], [227, 126]));
      k.lamp(at([424, 74], [421, 74], [416, 126], [421, 178], [424, 178], [419, 126]));
      k.text('SUPRIM', ...flat(at([421, 224])), k.r * 0.55, '#d9dce0', { style: '400', stretch: 1.3 });
    },
  },

  'msi-vanguard': {
    body: { col: '#1f2023' },
    corners: [{ cut: 4 }, { cut: 7 }, { cut: 7 }, { cut: 4 }],
    dish: 1,
    lip: { col: '#1b1b1d', fin: 'coated' },
    face(k) {
      const D: Paint = { col: '#4c4a48', fin: 'coated' };
      const C: Paint = { col: '#212226', fin: 'carbon' };
      const FIN: Paint = { col: '#3c3d40', fin: 'coated' };
      const at = photo(k, [75, 10, 2588, 972], 881, 1707);
      // Warm grey metal, with black and carbon bands crossing between the fans.
      k.panel(at([75, 10], [750, 10], [790, 40], [715, 175], [700, 495], [350, 860], [290, 972], [75, 972]), D);
      k.panel(at([1340, 10], [2515, 10], [2440, 160], [2390, 180], [2140, 480], [1756, 419], [1698, 440], [1274, 495], [1280, 105]), D);
      k.panel(at([770, 930], [900, 880], [1721, 733], [1800, 690], [2140, 500], [2295, 880], [2380, 972], [805, 972]), D);
      k.panel(at([800, 50], [830, 14], [1040, 14], [842, 300], [740, 190]), C, { down: 0.8 });
      k.panel(at([406, 968], [900, 742], [1640, 600], [1750, 446], [1790, 470], [1796, 684], [1721, 727], [900, 874], [764, 928], [796, 968]), C, { down: 0.8 });
      k.panel(at([2584, 112], [2584, 330], [2510, 345], [2404, 184], [2446, 166]), C, { down: 0.8 });
      // Curved fins like claws where the first band meets the fan, and one more below it.
      k.panel(at([786, 48], [806, 26], [858, 58], [886, 98], [905, 150], [850, 104]), FIN, { bevel: 0.4 });
      k.panel(at([738, 124], [756, 98], [806, 120], [842, 160], [862, 208], [806, 172]), FIN, { bevel: 0.4 });
      k.panel(at([362, 878], [396, 890], [384, 916], [366, 940]), FIN, { bevel: 0.4 });
      // Ribs running side by side down to the far corner.
      for (const [x, y, u, v] of [[2530, 650, 2570, 686], [2500, 705, 2570, 768], [2455, 770, 2566, 892], [2390, 830, 2500, 950], [2330, 870, 2404, 950]] as const) {
        k.panel(at([x, y], [x + 22, y - 18], [u, v - 14], [u, v + 14], [u - 12, v]), FIN, { bevel: 0.4 });
      }
      // The lights lie along the edges of the bands: under the first fan, and past the last one.
      k.lamp(ribbon(at([412, 962], [880, 750]), 2.4));
      k.lamp(ribbon(at([2448, 158], [2582, 108]), 2.4));
    },
  },

  'sapphire-pulse': {
    body: { col: '#222327' },
    corners: [{ cut: 10 }, { cut: 12 }, { cut: 4 }, { cut: 3 }],
    dish: 1,
    lip: { col: '#222327' },
    ink: '#d3202f',
    face: (k) => sapphire9(k, { col: '#a3282d' }, 1, { col: '#1b1c1f' }, { col: '#101113' }),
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
    // White all over: the Pulse's lines are only moulded in. Greys here turn round on a white card, so near black is off white.
    dish: 1,
    lip: { col: '#0c0c0d' },
    face: (k) => sapphire9(k, { col: '#1f2022' }, 0.6, { col: '#070708' }, { col: '#19191b' }),
  },

  'sapphire-nitro': NITRO_9,
  'sapphire-nitro-96': NITRO_9,

  'sapphire-nitro-7': {
    body: { col: '#6b6d6a' },
    flat: 1,
    corners: rounded(5),
    // One smooth plate.
    face: () => {},
  },

  'sapphire-nitro-79': {
    body: { col: '#505250' },
    flat: 1,
    corners: rounded(5),
    face: () => {},
  },

  'gb-windforce': {
    body: { col: '#292a2d' },
    corners: [{ cut: 5 }, { cut: 9 }, { cut: 9 }, { cut: 5 }],
    dish: 1,
    lip: { col: '#1d1e20', fin: 'gloss' },
    face(k) {
      const g = k.gaps[0] ?? k.len / 2;
      const B: Paint = { col: '#6a6d72', fin: 'coated' };
      const D: Paint = { col: '#151618', fin: 'gloss' };
      const h = k.yt - k.yb;
      const top = { col: '#393b3e' };
      if (k.gaps.length < 2) {
        // Two fans: a satin band crosses between them at a slant, ribbed on both sides.
        k.panel([[1.5, k.yb + 9], [9, k.yb + 1.5], [k.len - 10, k.yb + 1.5], [k.len - 1.5, k.yb + 10], [k.len - 1.5, k.yt - 10], [k.len - 10, k.yt - 1.5], [6, k.yt - 1.5], [1.5, k.yt - 6]], top, { down: 0.4 });
        for (const f of [1, -1])
          for (let i = 0; i < 6; i++) {
            const x = g + f * (15 + i * 3.6);
            const q: Pt[] = [[x - f * 8, k.fy + f * h * 0.3], [x + f * 6, k.fy + f * (h / 2 - 3)]];
            k.line(q, 1.7, D);
          }
        for (const f of [1, -1]) k.line([[g + f * 9, k.fy + f * h * 0.17], [g + f * 26, k.fy + f * (h / 2 - 5)]].map(([x, y]): Pt => [x! - f * 12, y!]), 1, { col: '#a3a6ab', fin: 'metal' });
      } else {
        k.panel([[1.5, k.yb + 8], [8, k.yb + 1.5], [k.len - 10, k.yb + 1.5], [k.len - 1.5, k.yb + 10], [k.len - 1.5, k.yt - 10], [k.len - 10, k.yt - 1.5], [6, k.yt - 1.5], [1.5, k.yt - 6]], top, { down: 0.4, bevel: 1.2 });
        // The front reads the same upside down: ribs crossing the first gap at the top and the last at the bottom, an
        // outlined plate with four slashes in the other two, and fine grain round the outer fans.
        const [x0, last] = [k.xs[0]!, k.gaps.at(-1)!];
        const GRAIN: Paint = { col: '#45484c', fin: 'mesh' };
        const LINE = '#83868b';
        for (const f of [1, -1]) {
          const at = (...p: Pt[]) => (f > 0 ? p : p.map(([x, y]): Pt => [k.len - x, 2 * k.fy - y]));
          const g2 = f > 0 ? last : k.len - g;
          const g1 = f > 0 ? g : k.len - last;
          const a0 = f > 0 ? x0 : k.len - k.xs.at(-1)!;
          k.panel(at([4, k.fy + 14], [4, k.yt - 16], [15, k.yt - 3], [g1 - 13, k.yt - 3], [g1 - 13, k.yt - 13], [g1 - 22, k.yt - 21], [a0, k.fy]), GRAIN, { down: 0.1, bevel: 0.3 });
          k.panel(at([g1 + 2, k.yt - 2], [g1 + 23, k.yt - 2], [g1 + 1, k.fy + k.r * 0.35], [g1 - 2, k.fy + k.r * 0.35], [g1 - 15, k.yt - 18]), { col: '#1f2023' }, { down: -0.3, bevel: 0.4 });
          for (let i = 0; i < 5; i++) k.line(at([g1 - 13 + i * 3.6, k.yt - 19 - i * 3.2], [g1 + 3.4 + i * 3.9, k.yt - 3]), 1.5, { col: '#55585d', fin: 'coated' });
          k.pen(at([g2 - 21, k.yt - 3.5], [g2 - 17, k.yt - 6.5], [g2 + 14, k.yt - 6.5], [g2 + 17, k.yt - 3.5], [g2 + 26, k.yt - 3.5], [g2 + 26, k.yt - 9], [g2 + 5, k.yt - 26], [g2, k.yt - 26]), 0.6, LINE);
          for (let i = 0; i < 4; i++) k.pen(at([g2 - 4 + i * 3.4, k.yt - 13], [g2 - 1.5 + i * 3.4, k.yt - 9.5]), 1.3, LINE);
          k.line(at([g2 + 12, k.yt - 18.5], [g2 + 23, k.yt - 9.5]), 1.2, { col: '#a3a6ab', fin: 'metal' });
          k.pen(at([4.5, k.yt - 8], [9, k.yt - 4], [9, k.yt - 8.5], [4.5, k.yt - 8]), 0.7, LINE);
        }
      }
      // The oval in the bracket corner.
      k.line([[9, k.yb + 9], [11.5, k.yb + 11.5]], 3, { col: '#7b7e83', fin: 'metal' });
      dash(k, k.len - 15, k.yt - 8, 6, 0, '#55585d');
    },
  },

  'gb-low': {
    body: { col: '#232427' },
    corners: chamfer(4),
    flat: 1,
    lip: { col: '#1a1b1d' },
    face(k) {
      const T: Paint = { col: '#17181a' };
      const { yt } = k;
      // Read off ServeTheHome's picture, turned level: the shroud from (100, 100) to (1390, 500) in it.
      const at = (...p: Pt[]) => p.map(([x, y]): Pt => [((x - 100) / 1290) * k.len, yt - ((y - 100) / 400) * (yt - k.yb)]);
      const near = (xs: number[], x: number) => xs.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
      // Knurled hollows: in the bracket corner, between the fans and beside the last one. Smooth bands cross between them.
      const hollows: Pt[][] = [
        [[112, 222], [236, 116], [540, 116], [494, 160], [360, 295], [190, 340], [112, 396]],
        [[600, 206], [600, 262], [440, 406], [494, 338]],
        [[985, 214], [985, 268], [830, 410], [880, 342]],
        [[1376, 214], [1376, 395], [1284, 488], [985, 488], [1040, 440], [1150, 320]],
      ];
      for (const q of hollows) k.panel(at(...q), T, { down: 2.85, bevel: 0.1 });
      for (const [x0, y0, x1, y1] of [[118, 226, 214, 392], [240, 122, 500, 190], [1290, 230, 1372, 470], [1000, 440, 1284, 484], [452, 340, 520, 396], [560, 220, 596, 290], [842, 340, 910, 396], [945, 224, 981, 290]] as const)
        for (let y = y0; y < y1; y += 7) for (let x = x0 + (((y - y0) / 7) & 1 ? 4 : 0); x < x1; x += 8) {
          const [px, py] = at([x, y])[0]!;
          if (Math.hypot(px - near(k.xs, px), py - k.fy) > k.r + 3.2) k.pen([[px - 0.35, py], [px + 0.35, py]], 0.7, '#34353a', 1);
        }
      // Three little openings in the corner, and an oval at each of the others.
      for (const p of [[[140, 122], [182, 118]], [[125, 138], [125, 178]], [[150, 142], [172, 140]]] as Pt[][]) k.pen(at(...p), 1.4, '#050506', 1);
      for (const [x, y] of [[142, 444], [1345, 180], [1330, 468]] as const) {
        k.pen(at([x - 16, y + 14], [x + 16, y - 14]), 2.6, '#111214', 1);
        k.pen(at([x - 14, y + 12], [x + 14, y - 12]), 1.6, '#2c2d31', 1);
      }
    },
  },

  'gb-eagle': {
    body: { col: '#3a3f41' },
    corners: [{ round: 9 }, { round: 9 }, { round: 9 }, { round: 9 }],
    dish: 1,
    lip: { col: '#2b2f31' },
    face(k) {
      // Smooth and rounded: a grained triangle outside the fan in each corner, split by a slit, fine grain between the
      // fans and a shallow raised ledge at the edge of each gap.
      const GRAIN: Paint = k.white ? { col: '#040405' } : { col: '#4b5153', fin: 'mesh' };
      const SEAM = '#1c1f20';
      const reach = Math.min(k.r * 0.72, 34);
      for (const m of k.gaps) k.panel([[m - 3, k.fy], [m - k.r * 0.45, k.yt - 13], [m + k.r * 0.45, k.yt - 13], [m + 3, k.fy], [m + k.r * 0.45, k.yb + 13], [m - k.r * 0.45, k.yb + 13]], GRAIN, { down: 0.1, bevel: 0.2 });
      for (const top of [true, false]) {
        const [e, d] = top ? [k.yt, -1] : [k.yb, 1];
        for (const m of k.gaps) k.panel([[m - 24, e + d], [m - 18, e + d * 5], [m + 18, e + d * 5], [m + 24, e + d]], { col: k.white ? '#0a0a0b' : '#363b3d' }, { down: -0.5, bevel: 0.4 });
        for (const right of [false, true]) {
          const [x, f] = right ? [k.len, -1] : [0, 1];
          k.panel([[x + f * 3.5, e + d * 7], [x + f * 3.5, e + d * reach], [x + f * reach * 0.8, e + d * reach * 0.8], [x + f * (reach + 4), e + d * 3.5], [x + f * 7, e + d * 3.5]], GRAIN, { down: 0.2, bevel: 0.3 });
          k.pen([[x + f * 4, e + d * 4], [x + f * reach * 0.5, e + d * reach * 0.5]], 1.4, SEAM);
          k.pen([[x + f * 3.5, e + d * reach], [x + f * 3.5, e + d * 7], [x + f * 7, e + d * 3.5], [x + f * (reach + 4), e + d * 3.5]], 0.6, SEAM);
        }
      }
    },
  },

  'gb-gaming': {
    body: { col: '#2b2c2f' },
    corners: [{ cut: 12 }, { cut: 12 }, { cut: 5 }, { cut: 5 }],
    dish: 1,
    lip: { col: '#393c3d' },
    face(k) {
      const P: Paint = { col: '#393c3d' };
      const D: Paint = { col: '#131416' };
      const B: Paint = { col: '#515e6b' };
      const { len: L, yb, yt, fy } = k;
      const [first, last] = [k.xs[0]!, k.xs.at(-1)!];
      const c = Math.min(20, yt - yb - 20);
      // The dark plate between two blue grey corners, a bright edge along each cut.
      k.panel([[12, yb + 1.5], [L - 12, yb + 1.5], [L - 2, yb + 12], [L - 2, yt - c], [L - c, yt - 2], [c, yt - 2], [2, yt - c], [2, yb + 12]], P, { down: 0.6 });
      k.panel([[0.8, yt - c - 3], [0.8, yt - 6], [6, yt - 0.8], [c + 3, yt - 0.8]], B, { bevel: 1 });
      k.panel([[L - 0.8, yt - c - 3], [L - 0.8, yt - 6], [L - 6, yt - 0.8], [L - c - 3, yt - 0.8]], B, { bevel: 1 });
      const edge = (s: 1 | -1, a: number, b: number) => {
        const x = (q: number) => (s > 0 ? q : L - q);
        k.line([[x(2.5 + a), yt - c - 4.5 + a], [x(2.5 + b), yt - c - 4.5 + b]], 1.3, { col: '#7d8084', fin: 'metal' });
      };
      edge(1, 0, 6);
      edge(1, 8, 20);
      k.line([[L - 4, yt - c - 9], [L - 20, yt - 9 + 3]], 1.6, D);
      k.pen([[4.5, yt - 9.5], [8.5, yt - 9.5], [8, yt - 5.5], [4.5, yt - 9.5]], 0.6, '#8391a0');
      k.mark((g, ink) => {
        g.rotate(Math.PI / 4);
        gigabyteG(g, ink);
      }, L - 7.6, yt - 7.8, 10, '#ffffff');
      // Ribs along the top from the first fan on, a dark slot through them, then a finely woven panel down to a step.
      const mid = k.gaps.at(-1)!;
      k.panel([[4, fy + 27], [4, yt - c - 5], [c + 5, yt - 4], [mid + 21, yt - 4], [mid - 6, fy + 27]], { col: '#232426' }, { down: 0.35 });
      k.panel([[first + k.r * 0.9, yt - 13], [mid + 13, yt - 13], [mid - 6, fy + 27], [k.gaps[0]! - 3, fy + 27]], { col: '#1f2022', fin: 'mesh' }, { down: 0.12 });
      // Speckled plastic below it.
      for (let i = 0; i < 260; i++) {
        const [x, y] = [5 + ((i * 0.618034) % 1) * (L - 10), yb + 4 + ((i * 0.754878) % 1) * (yt - yb - 12)];
        if (y > fy + 25 && x < mid + 24) continue;
        if (k.xs.some((q) => Math.hypot(x - q, y - fy) < k.r + 2.5)) continue;
        k.pen([[x, y], [x + 0.5 + (i % 3) * 0.3, y + 0.4]], 0.6 + (i % 4) * 0.2, '#17181a');
      }
      for (let x = first + 6; x < first + 72; x += 5) k.line([[x, yt - 13], [x + 5, yt - 4]], 2.2, { col: '#34363a' });
      k.line([[first + 32, yt - 8], [mid + 6, yt - 8]], 2, D);
      k.text('GAMING', mid - 6, yt - 15.5, 22, '#3a3c3f', { style: 'italic 900', stretch: 1.5, high: 1 });
      k.line([[mid + 21, yt - 4.5], [mid - 3, fy + 29]], 0.8, { col: '#8a8d90', fin: 'metal' });
      for (const m of k.gaps) k.line([[m - 7, fy + 25.5], [m + 7, fy + 25.5]], 0.8, D);
      // The see-through end of the plate that slides along the edge.
      k.panel([[L * 0.415, yt - 0.6], [L * 0.85, yt - 0.6], [L * 0.74, yt - 1.4], [L * 0.7, yt - 9], [L * 0.44, yt - 9], [L * 0.42, yt - 6]], { col: '#3f4043', fin: 'gloss' }, { down: -1.6 });
      k.lamp([[L * 0.445, yt - 9], [L * 0.69, yt - 9], [L * 0.692, yt - 7.8], [L * 0.44, yt - 7.8]]);
      k.text('CODE / CYBORG', L * 0.645, yt - 4.6, 15, '#d8dadc', { style: '700', high: 1 });
      // Dimples above the last fan and below the middle one, grooves at the lower corners.
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 26; j++) {
          const a = (0.62 + j * 0.026) * Math.PI;
          const R = k.r + 4.5 + i * 1.7;
          const [x, y] = [last + Math.cos(a) * R, fy + Math.sin(a) * R];
          if (y < yt - 3 && y > fy + 12 && a < Math.PI * 1.02) k.pen([[x - 0.4, y - 0.4], [x + 0.4, y + 0.4]], 0.8, '#18191b');
        }
      for (let j = 0; j < 30; j++) k.pen([[k.gaps[0]! - 19 + j * 1.3, yb + 6.5 + ((j * 7) % 5)], [k.gaps[0]! - 18.4 + j * 1.3, yb + 7.1 + ((j * 7) % 5)]], 0.7, '#1a1b1d');
      k.text('DOMINATING THE GAMES', k.gaps[0]! + 1, yb + 3.4, 40, '#17181a', { style: '700', stretch: 1.3 });
      k.line([[7, yb + 14], [13, yb + 20]], 1.2, D);
      k.line([[L - 7, yb + 14], [L - 13, yb + 20]], 1.2, D);
    },
  },

  aorus: {
    body: { col: '#1b1c1f', fin: 'coated' },
    corners: [{ cut: 5 }, { cut: 5 }, { cut: 5 }, { cut: 5 }],
    dish: 1,
    lip: { col: '#1d1e21', fin: 'gloss' },
    face(k) {
      const at = photo(k, [76, 55, 1737, 677], 632, 1161);
      const last = k.xs.at(-1)!;
      // Glossy corners with a rainbow film, over the first fan and under the last.
      const M: Paint = { col: '#0f1013', fin: 'gloss' };
      k.panel(at([90, 66], [410, 66], [740, 100], [900, 112], [900, 200], [545, 240], [84, 240]), M, { down: 1 });
      k.panel(at([1724, 480], [1718, 666], [1400, 668], [1040, 622], [900, 610], [900, 540], [1240, 500]), M, { down: 1 });
      // One raised ribbon weaves between them, from low by the bracket to high at the far end.
      k.panel(
        at(
          [80, 213], [150, 206], [545, 170], [650, 159], [1020, 128], [1390, 90], [1500, 82], [1570, 88], [1645, 118], [1700, 185], [1724, 300], [1724, 506],
          [1650, 512], [1240, 577], [1070, 586], [800, 621], [420, 658], [330, 660], [215, 640], [120, 565], [86, 450],
        ),
        { col: '#373a3d', fin: 'coated' },
        { bevel: 1.2 },
      );
      const arc = (x: number, r: number, a: number, b: number, w: number, col: string) => k.pen(arcOf(k, x, r, (a * Math.PI) / 180, (b * Math.PI) / 180).filter(([px, py]) => px > 5 && px < k.len - 5 && py > k.yb + 3 && py < k.yt - 3), w, col);
      const film = (x: number, a: number, b: number, band: string[], rays: string[]) => {
        for (let j = 0; j < 6; j++) {
          const [from, to] = [a + ((b - a) * j) / 6, a + ((b - a) * (j + 1)) / 6];
          arc(x, k.r + 3.4, from, to, 2.8, band[j]!);
          // The lines above it are broken here and there, and shorter the further out they are.
          for (let i = 0; i < 7; i++) if (j > (i - 4) / 2 && j < 5 - (i - 4) / 2) arc(x, k.r + 6.2 + i * 1.35, from + ((i * 5 + j) % 7 === 0 ? 2.4 : 0), to - ((i * 3 + j * 2) % 5 === 0 ? 1.8 : 0), 0.75, rays[j]!);
        }
      };
      film(k.xs[0]!, 50, 141, ['#a9a6e8', '#a3b8ea', '#93cbe6', '#92d8e0', '#9cdcd2', '#b4e2c6'], ['#6b4596', '#7450a4', '#5a68ad', '#3f87ac', '#3f9fae', '#3a8f9a']);
      film(last, -129, -40, ['#d99bcb', '#e8a9c0', '#eeb4ae', '#f0b598', '#f1b27e', '#efac69'], ['#8f4588', '#9c4c8c', '#a0587f', '#7f6090', '#5a6c9a', '#40789a']);
      // Fine broken rings pressed into the ribbon round the outside of the first and last fans.
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 7; j++) {
          const [from, to] = [j * 19 + ((i * 7) % 5), j * 19 + 17.5 - ((i * 3) % 4)];
          arc(k.xs[0]!, k.r + 4 + i * 1.5, 176 + from, 176 + to, 0.55, '#191a1d');
          arc(last, k.r + 4 + i * 1.5, -4 + from, -4 + to, 0.55, '#191a1d');
        }
    },
  },

  'aorus-elite': {
    body: { col: '#303136' },
    dish: 1,
    lip: { col: '#17181b', fin: 'gloss' },
    face(k) {
      const at = photo(k, [33, 64, 1780, 712], 620, 1188);
      // Shallow brushed wedges along the bottom, longer towards the far end.
      const W: Paint = { col: '#1b1c20', fin: 'gloss' };
      const wedge = (x0: number, x1: number, y: number, tall: number, lean = 26) => k.panel(at([x0, y], [x1 - 6, y], [x1 + lean, y + tall], [x0 + lean, y + tall]), W, { down: 0.35 });
      for (const [x0, x1] of [[255, 300], [325, 372], [435, 500], [560, 640], [690, 780], [830, 950], [1010, 1180], [1290, 1500], [1600, 1735]] as const) wedge(x0, x1, 670, 27);
      for (const [x0, x1] of [[385, 425], [495, 540], [590, 650], [730, 820], [880, 990], [1060, 1170], [1480, 1590], [1690, 1745]] as const) wedge(x0, x1, 625, 17, 18);
      for (const [x0, x1] of [[545, 590], [630, 680], [1170, 1290], [1690, 1755]] as const) wedge(x0, x1, 590, 15, 16);
      for (const [x0, x1] of [[575, 610], [1125, 1190]] as const) wedge(x0, x1, 550, 13, 14);
      // A ribbed triangle at the bracket end, under a slanted strip that catches the light.
      for (let i = 0; i < 9; i++) {
        const [x, y] = [64 + i * 9, 690 - i * 15];
        // Each line stops at the fan's ring.
        k.pen(at([x, 130 + i * 19], [x, i < 2 ? 300 : 250 - i * 6]), 0.9, '#7d8087');
        k.pen(at([x, 470 + i * 9], [x, y], [175 - i * 9, y - 45 + i * 3]), 0.9, '#7d8087');
      }
      k.pen(at([50, 88], [50, 700]), 0.6, '#8a8d94');
      for (const [a, b, c] of [[0, 0.34, '#e58a92'], [0.34, 0.67, '#e3d08c'], [0.67, 1, '#9fd6a0']] as const) k.pen(at([48 + a * 70, 92 + a * 100], [48 + b * 70, 92 + b * 100]), 2.6, c);
      const [[x, y]] = at([1690, 80]) as [Pt];
      k.text('AORUS DESIGNLAB', x, y, k.len * 0.076, '#d5d7db', { style: '700', stretch: 1.3 });
      k.lamp([[k.len - 24, k.yt - 26], [k.len - 14, k.yt - 21], [k.len - 1.5, k.yt - 21], [k.len - 1.5, k.yt - 24], [k.len - 13, k.yt - 24]]);
    },
  },

  'zotac-solid': {
    body: { col: '#4a4a4b' },
    flat: 1,
    corners: [{ cut: 12 }, { cut: 20 }, { cut: 20 }, { cut: 12 }],
    lip: { col: '#1b1c1f', fin: 'gloss' },
    face: (k) => zotac(k, { col: '#b9a07f', fin: 'metal' }, { col: '#7b7d83', fin: 'metal' }),
  },

  'zotac-amp': {
    body: { col: '#585859' },
    flat: 1,
    corners: [{ cut: 18 }, { cut: 18 }, { cut: 18 }, { cut: 18 }],
    lip: { col: '#1b1c1f', fin: 'gloss' },
    face: (k) => zotac(k, { col: '#c09a72', fin: 'metal' }, { col: '#77767a', fin: 'metal' }),
  },


  'zotac-twin': {
    body: { col: '#505256' },
    flat: 1,
    corners: [{ cut: 18 }, { cut: 18 }, { cut: 18 }, { cut: 18 }],
    lip: { col: '#1d1e22', fin: 'gloss' },
    face: (k) => zotac(k, { col: '#b3b6bc', fin: 'metal' }, { col: '#63666d', fin: 'metal' }),
  },

  pny: {
    body: { col: '#232427' },
    corners: [{ cut: 4 }, { cut: 9 }, { cut: 9 }, { cut: 4 }],
    lip: { col: '#141518', fin: 'gloss' },
    face(k) {
      if (!k.gaps.length) {
        k.panel(plate(1, k.len - 1, k.yb + 8, k.yt - 8, [0, 0, 0, 0]), { col: '#36383b' }, { down: 0.8 });
        waves(k, { col: '#202124', fin: 'gloss' });
        k.mark(pnyMark, k.len - 13, k.fy, 21, '#1b1c1f');
        return;
      }
      if (k.gaps.length > 1) pnyTriple(k, false);
      else pnyFront(k, { col: '#37393c' });
    },
  },

  // PNY Slim: a smooth rounded slab with thin seams between the fans.
  'pny-slim': {
    body: { col: '#25272a' },
    corners: rounded(9),
    lip: { col: '#141518', fin: 'gloss' },
    face(k) {
      // Read off PNY's straight-on picture, the card from (75, 3) to (1397, 606) in it.
      const at = (...p: Pt[]) => p.map(([x, y]): Pt => [((x - 75) / 1322) * k.len, k.yt - ((y - 3) / 603) * (k.yt - k.yb)]);
      k.panel(at([115, 9], [1146, 9], [1080, 85], [1080, 304], [800, 368], [680, 318], [393, 304], [180, 107], [82, 66], [82, 40]), { col: '#393b3e' });
      k.panel(at([810, 418], [661, 600], [1346, 600], [1225, 549], [1080, 304]), { col: '#313337' });
    },
  },

  'pny-argb': {
    body: { col: '#232427' },
    corners: [{ cut: 5 }, { cut: 7 }, { cut: 10 }, { cut: 5 }],
    lip: { col: '#17181b', fin: 'gloss' },
    face(k) {
      pnyTriple(k, true);
    },
  },

  'xfx-swift': {
    body: { col: '#222325' },
    outline: (l, b, t) => [[1.5, b], [l - 1.5, b], [l, b + 1.5], [l, t - 1.5], [l - 1.5, t], [1.5, t], [0, t - 1.5], [0, b + 1.5]],
    dish: 1,
    lip: { col: '#151618', fin: 'gloss' },
    face(k) {
      // One flat plate; glossy pieces run along both edges from the first fan to the last, sweeping round their corners.
      const two = k.gaps.length < 2;
      const at = photo(k, [58, 90, 1600, 668], 577, two ? 577 : 1085);
      // The White Edition is white all over (greys turn round, so near black comes out white).
      const G: Paint = { col: k.white ? '#0a0a0b' : '#2c2d30', fin: 'gloss' };
      k.panel(plate(1, k.len - 1, k.yb + 1, k.yt - 1, [0, 0, 0, 0]), { col: k.white ? '#040405' : '#28292c' }, { down: 1.2, bevel: 0.6 });
      for (const f of [1, -1]) {
        const m = (...p: Pt[]) => at(...(f > 0 ? p : p.map(([x, y]): Pt => [x, 758 - y])));
        k.panel(m([212, 128], [262, 98], [1428, 98], [1484, 142], [1470, 146], [1405, 126], [1250, 126], [1050, 118], [620, 118], [420, 126], [282, 126], [220, 140]), G, { down: 0.5, bevel: 0.6 });
      }
      for (const y of [267, 490]) {
        k.pen(at([60, y], [96, y]), 0.6, '#101113');
        k.pen(at([1560, y], [1598, y]), 0.6, '#101113');
        for (const g of [577, 1085]) k.pen(at([g - 18, y], [g + 18, y]), 0.6, '#101113');
      }
    },
  },

  'xfx-quicksilver': {
    body: { col: '#2b2c30' },
    outline: (l, b, t) => [[0.5, b], [l * 0.976, b], [l, b + (t - b) * 0.27], [l, t - (t - b) * 0.27], [l * 0.976, t], [0.5, t], [0, t - 0.5], [0, b + 0.5]],
    dish: 1,
    lip: { col: '#121316', fin: 'gloss' },
    face(k) {
      // One long plate, widest over the first gap and narrowing to the far end, between slopes along both edges.
      const at = photo(k, [33, 452, 1000, 777], 344, 643);
      const slope = (x: number, y: number) => -Math.max(0, Math.abs(y - k.fy) - k.r + 4) * 0.05 - Math.max(0, x - k.len * 0.93) * 0.03;
      k.panel(at([35, 456], [185, 456], [120, 480], [35, 504]), { col: '#393a3f' }, { down: 0.8, slope });
      k.panel(at([400, 456], [975, 456], [997, 530], [905, 511], [700, 486], [540, 470]), { col: '#26272b' }, { down: 0.8, slope });
      k.panel(at([180, 773], [35, 773], [35, 740]), { col: '#393a3f' }, { down: 0.8 });
      k.panel(at([440, 773], [975, 773], [997, 694], [910, 709], [680, 726], [540, 754]), { col: '#303136' }, { down: 0.8, slope });
      k.panel(at([36, 507], [120, 483], [200, 456], [385, 456], [540, 474], [700, 490], [905, 515], [997, 535], [997, 690], [910, 705], [680, 722], [540, 750], [425, 773], [190, 773], [36, 736]), { col: '#36373b' }, { bevel: 0.8 });
    },
  },

  'xfx-mercury': {
    body: { col: '#29292d' },
    outline: (l, b, t) => [[l * 0.012, b], [l * 0.945, b], [l, b + (t - b) * 0.14], [l, t - 4], [l - 2, t], [2, t], [0, t - 4], [0, b + (t - b) * 0.11]],
    dish: 1,
    lip: { col: '#121316', fin: 'gloss' },
    face(k) {
      // One smooth plate under the light, its lower edge folding away.
      const at = photo(k, [33, 503, 897, 823], 325, 595);
      // The light sits on the slope above it (gpuTops.ts).
      k.panel(at([36, 534], [894, 534], [894, 777], [780, 792], [170, 797], [36, 774]), { col: '#39393d' }, { bevel: 0.8 });
    },
  },

  'asrock-steel-legend': {
    corners: [{ cut: 3 }, { cut: 6 }, { cut: 6 }, { cut: 3 }],
    dish: 1,
    lip: { col: '#030303' },
    face(k) {
      const at = photo(k, [0, 0, 1475, 629], 507, k.gaps.length > 1 ? 989 : 507);
      // The kit turns greys round on white cards, so these are given as their opposites.
      const G: Paint = { col: '#141415' };
      const W: Paint = { col: '#f4f5f7' };
      const T: Paint = { col: '#6c7078' };
      const S: Paint = { col: '#53575e' };
      const two = k.gaps.length < 2;
      // Grey over the first fan, white over the rest, split at a slant.
      k.panel(at([6, 6], [800, 6], [745, 62], [720, 62], [640, 70], [560, 66], [508, 330], [530, 450], [420, 620], [6, 620]), G, { down: 0.6 });
      k.panel(at([805, 6], [1440, 6], [1468, 32], [1468, 596], [1440, 622], [425, 622], [540, 450], [508, 330], [700, 66], [750, 62]), W);
      const g = (...p: Pt[]) => k.pen(at(...p), 0.8, T.col);
      // Moulded lines, louvres and grey inlays.
      g([400, 100], [430, 134], [430, 200], [508, 260]);
      g([430, 90], [600, 90]);
      for (let i = 0; i < 8; i++) g([424 + i * 21, 108], [434 + i * 21, 98]);
      for (const y of [0, 1, 2, 3]) {
        k.line(at([24, 62 + y * 13], [y === 1 || y === 3 ? 48 : 92, 62 + y * 13]), 1.1, S);
        k.line(at([24, 524 + y * 13], [y === 1 || y === 3 ? 92 : 48, 524 + y * 13]), 1.1, S);
      }
      for (let i = 0; i < 7; i++) k.panel(at([950 + i * 42, 34], [978 + i * 42, 34], [992 + i * 42, 10], [964 + i * 42, 10]), { col: '#3c3f45' }, { bevel: 0.1, down: -0.15 });
      k.panel(at([820, 58], [970, 58], [985, 72], [1388, 72], [1396, 82], [975, 82], [955, 68], [820, 68]), T, { bevel: 0.1, down: -0.3 });
      k.panel(at([880, 96], [945, 96], [920, 134], [890, 110]), T, { bevel: 0.1, down: -0.3 });
      for (const x of [0, 18]) k.panel(at([922 + x, 144], [932 + x, 144], [962 + x, 96], [952 + x, 96]), T, { bevel: 0.1, down: -0.3 });
      g([1395, 90], [1440, 130], [1440, 480], [1410, 510], [1000, 520], [965, 540]);
      k.panel(at([528, 495], [600, 495], [700, 556], [560, 556], [524, 518]), T, { bevel: 0.1, down: -0.3 });
      k.panel(at([850, 520], [938, 520], [918, 556], [820, 556]), T, { bevel: 0.1, down: -0.3 });
      k.panel(at([1428, 512], [1428, 528], [1395, 556], [1290, 556], [1290, 546], [1385, 546]), T, { bevel: 0.1, down: -0.3 });
      if (!two) for (let i = 0; i < 6; i++) g([978, 262 + i * 14], [1000, 262 + i * 14]);
      g([720, 622], [735, 604], [1075, 604], [1086, 622]);
      for (let i = 0; i < 4; i++) g([410 + i * 14, 622], [430 + i * 14, 598]);
      for (let i = 0; i < 6; i++) g([1130 + i * 34, 622], [1150 + i * 34, 604]);
      // Bare fins show through a slot along the bottom.
      k.panel(at([58, 584], [400, 584], [382, 624], [58, 624]), { col: '#a5a19a', fin: 'metal' }, { down: 0.5 });
      for (let i = 0; i < 4; i++) k.pen(at([60, 590 + i * 8], [396 - i * 4, 590 + i * 8]), 0.5, '#d4d5d8');
      for (const [x, y] of [[44, 22], [740, 26], [450, 562], [36, 608]] as const) k.screw(...flat(at([x, y])));
    },
  },

  'asrock-challenger': {
    body: { col: '#232427' },
    corners: [{ cut: 4 }, { cut: 8 }, { cut: 5 }, { cut: 13 }],
    lip: { col: '#17181a', fin: 'gloss' },
    face(k) {
      const at = photo(k, [0, 0, 1475, 787], 752);
      const mm = k.len / 1475;
      const P: Paint = { col: '#2d2e32' };
      const N: Paint = { col: '#55575c', fin: 'mesh' };
      const W = '#e4e5e7';
      // Moulded plates round both fans.
      k.panel(at([20, 185], [250, 120], [250, 640], [20, 640]), P, { down: 0.4 });
      k.pen(at([48, 575], [48, 215], [62, 202], [110, 202]), 0.8, '#121315');
      k.panel(at([95, 28], [640, 28], [600, 120], [55, 120], [38, 100]), P, { down: 0.4 });
      k.panel(at([660, 175], [870, 160], [1000, 60], [1400, 200], [1400, 770], [890, 770], [880, 700], [720, 600], [790, 400], [735, 260]), P, { down: 0.4 });
      // Studded plates between them.
      k.panel(at([662, 52], [905, 52], [842, 126], [606, 126]), N, { down: 0.2 });
      k.panel(at([770, 240], [900, 240], [900, 600], [1100, 690], [1300, 690], [1318, 742], [1010, 742], [925, 662], [765, 585], [798, 400]), N, { down: -0.3 });
      // Two outlined and four solid slashes at the top.
      for (let i = 0; i < 6; i++) k.panel(at([70 + i * 32, 114], [90 + i * 32, 114], [(i > 1 ? 122 : 112) + i * 32, 70], [(i > 1 ? 102 : 92) + i * 32, 70]), { col: i > 1 ? '#dfe1e4' : '#08090a' });
      // The name on a dark clear strip under the first fan.
      k.panel(at([8, 612], [672, 612], [830, 775], [8, 775]), GLOSS, { down: 0.1 });
      k.mark(challenger, ...flat(at([336, 694])), 585 * mm, W);
      k.pen(at([26, 624], [12, 624], [12, 646]), 0.9, W);
      k.pen(at([26, 768], [12, 768], [12, 745]), 0.9, W);
      k.pen(at([648, 624], [662, 624], [662, 646]), 0.9, W);
      k.pen(at([648, 768], [662, 768], [662, 745]), 0.9, W);
      for (let i = 0; i < 4; i++) k.panel(at([680 + i * 32, 768], [706 + i * 32, 768], [680 + i * 32, 748], [662 + i * 32, 748]), { col: '#dfe1e4' });
      k.panel(at([728, 640], [760, 628], [868, 710], [868, 760], [840, 760], [720, 672]), GLOSS, { down: -0.3 });
      // The glossy corner with bright arcs following the last fan.
      k.panel(at([905, 80], [990, 14], [1468, 14], [1468, 610], [1440, 610], [1400, 560]), GLOSS, { down: 0.1 });
      const arc = (R: number, a0: number, a1: number) => arcOf(k, k.xs.at(-1)!, R, a0, a1);
      k.pen(arc(k.r + 6, 0.25, 1.2), 1.3, '#c9ccd0');
      k.pen(arc(k.r + 8.6, 0.42, 0.95), 0.7, '#c9ccd0');
      k.pen(arc(k.r + 6, 1.85, 2.4), 1.3, '#c9ccd0');
      for (let i = 0; i < 4; i++) k.panel(at([1366 + i * 23, 40 + i * 14], [1375 + i * 23, 40 + i * 14], [1375 + i * 23, 72 + i * 14], [1366 + i * 23, 72 + i * 14]), { col: '#c9ccd0' });
      k.panel(at([1450, 420], [1466, 420], [1466, 606], [1440, 606], [1406, 560]), { col: '#a9a49a', fin: 'metal' }, { down: -0.3 });
      k.screw(...flat(at([641, 160])));
    },
  },

  // Drawn over Club386's photo, straightened: satin plates reaching in from the corners as an X between the fans, glossy
  // black panels with gold traces behind it, and a clear bar at the end of each arm.
  'asrock-taichi': {
    body: { col: '#1d1e22', fin: 'metal' },
    corners: chamfer(9),
    lip: { col: '#141518', fin: 'gloss' },
    face(k) {
      const P = photo(k, [0, -6, 1664, 666], 555, 1109);
      const S: Paint = { col: '#6f7075', fin: 'metal' };
      const DEEP: Paint = { col: '#2d3036', fin: 'metal' };
      const all = (p: Pt[], paint: Paint, o?: PanelOpts) => {
        for (const right of [false, true]) for (const low of [false, true]) k.panel(P(...p.map(([x, y]): Pt => [right ? 1664 - x : x, low ? 660 - y : y])), paint, o);
      };
      for (const f of [false, true]) k.panel(P(...([[500, 176], [606, 98], [745, 70], [745, 590], [606, 562], [500, 484]] as Pt[]).map(([x, y]): Pt => [f ? 1664 - x : x, y])), GLOSS, { down: 0.9 });
      all([[4, 66], [64, 0], [500, 0], [536, 44], [500, 44], [466, 13], [98, 13], [34, 66]], S);
      all([[4, 72], [214, 72], [48, 214], [4, 236]], S, { down: 0.2 });
      all([[4, 242], [40, 226], [40, 300], [4, 300]], DEEP, { down: 0.5 });
      all([[226, 26], [462, 26], [486, 46], [430, 86], [330, 86], [310, 56], [244, 56]], DEEP, { down: 0.7 });
      all([[436, 118], [532, 52], [724, 52], [744, 68], [622, 68], [566, 94], [482, 166]], S);
      all([[484, 170], [566, 98], [612, 98], [502, 180]], { col: '#c6c9ce', fin: 'gloss' }, { down: 0.3 });
      all([[510, 0], [716, 0], [764, 47], [548, 47]], DEEP, { down: 0.5 });
      for (const low of [false, true]) k.panel(P(...([[724, 0], [940, 0], [892, 50], [772, 50]] as Pt[]).map(([x, y]): Pt => [x, low ? 660 - y : y])), { col: '#7b7d83', fin: 'metal' });
      const gold = '#c08f45';
      const mid = k.xs[(k.xs.length / 2) | 0]!;
      const arc = (c: number, r: number, a: number, b: number, f: number): Pt[] => Array.from({ length: 13 }, (_, i) => {
        const t = (a + ((b - a) * i) / 12) * TURN;
        return [c + f * r * Math.cos(t), k.fy + r * Math.sin(t)];
      });
      for (const f of [-1, 1]) {
        const side = (p: Pt[]): Pt[] => P(...p.map(([x, y]): Pt => [f > 0 ? 1664 - x : x, y]));
        const outer = f < 0 ? k.xs[0]! : k.xs.at(-1)!;
        k.pen(arc(outer, k.r + 2.6, 12, 40, -f), 1.2, '#b98a55');
        k.pen(arc(mid, k.r + 2.8, 22, -32, f), 1.9, gold);
        k.pen(side([[588, 470], [548, 464]]), 2, gold);
        k.pen(side([[522, 502], [612, 556], [664, 556]]), 2, gold);
        // Fine traces running off the ring, and paler ones above.
        for (const [x, y, d] of [[572, 300, 4], [570, 330, 6], [572, 362, 9], [576, 392, 13], [584, 426, 17]] as const) k.pen(side([[x, y], [x - 16, y], [x - 16 - d, y + d], [x - 38 - d, y + d]]), 0.45, gold);
        for (const d of [0, 14, 28]) k.pen(side([[520 + d * 0.6, 478 + d * 0.2], [606 + d * 0.5, 536 - d], [650, 536 - d]]), 0.45, gold);
        for (const d of [0, 1, 2]) k.pen(side([[668 - d * 34, 96 + d * 22], [628 - d * 34, 96 + d * 22], [560 - d * 14, 146 + d * 20]]), 0.4, '#4d483f');
      }
    },
  },

  'intel-le': {
    body: { col: '#3b3c3e' },
    corners: rounded(9),
    flat: 1,
    // A soft raised square round each fan.
    face(k) {
      const half = Math.min(k.fy - k.yb - 3, k.r + 9);
      for (const x of k.xs) k.panel(plate(x - half - 3, x + half + 3, k.fy - half, k.fy + half, Array.from({ length: 4 }, () => ({ round: half * 0.62 }))), { col: '#3b3c3e' }, { bevel: 1.2 });
    },
  },
};

/** PNY's three fan OC front: a satin grey plate round the middle fan and at both ends, glossy black over
 * the outer fans. On the ARGB card the ribs and the arcs round the outer fans are lit. */
function pnyTriple(k: Kit, lit: boolean) {
  const GREY: Paint = { col: '#3f4145' };
  const RIB: Paint = { col: '#5b5e64', fin: 'gloss' };
  const [x0, x2] = [k.xs[0]!, k.xs.at(-1)!];
  const [g1, g2] = [k.gaps[0]!, k.gaps.at(-1)!];
  const R = k.r;
  /** A point beside a fan, `a` degrees up from the side facing the middle. */
  const side = (x: number, f: number, r: number, a: number): Pt => [x + f * Math.cos((a * Math.PI) / 180) * r, k.fy + Math.sin((a * Math.PI) / 180) * r];
  for (const top of [true, false]) {
    const at = (...p: Pt[]) => (top ? p : mirror(k, p));
    // Black over each outer fan, falling away towards the corner.
    k.panel(at([1.5, k.fy + R * 0.62], [1.5, k.yt - 6], [7, k.yt - 1.5], [g1 - R * 0.42, k.yt - 1.5], [g1 - R * 0.62, k.yt - 12], [x0, k.fy + R * 0.7]), GLOSS, { bevel: 1.2 });
    k.panel(at([k.len - 1.5, k.fy + R * 0.62], [k.len - 1.5, k.yt - 10], [k.len - 11, k.yt - 1.5], [g2 + R * 0.42, k.yt - 1.5], [g2 + R * 0.62, k.yt - 12], [x2, k.fy + R * 0.7]), GLOSS, { bevel: 1.2 });
    // Grey from gap to gap over the middle fan.
    k.panel(at([g1 - R * 0.36, k.yt - 1.5], [g2 + R * 0.36, k.yt - 1.5], side(x2, -1, R + 13.5, 57), [g2 - 2, k.fy + R * 0.55], [g2 - 3, k.fy + R * 0.34], [g1 + 3, k.fy + R * 0.34], [g1 + 2, k.fy + R * 0.55], side(x0, 1, R + 13.5, 57)), GREY, { bevel: 1 });
    // Ribs fanning out of each gap along the outer fan's shoulder.
    for (const [m, x, f] of [[g1, x0, 1], [g2, x2, -1]] as const) {
      const on = (r: number, a: number) => side(x, f, r, a);
      k.panel(at(on(R + 1, 26), on(R + 1.5, 60), on(R + 12.5, 57), [m + f * 1.5, k.fy + R * 0.52], [m + f * 1, k.fy + R * 0.38]), GLOSS, { down: 0.6, bevel: 0.4 });
      for (let i = 0; i < 4; i++) {
        const [a, b] = [on(R + 2.6 + i * 0.75, 30), on(R + 3.6 + i * 2.5, 56)];
        if (lit) k.lamp(ribbon(at(a, b), 1.5));
        else k.line(at(a, b), 0.8, RIB);
      }
      if (lit) {
        const q = arcOf(k, x, R + 3.6, (72 * Math.PI) / 180, (142 * Math.PI) / 180).map(([a, b]): Pt => [f > 0 ? a : 2 * x - a, b]);
        if (q.length > 3) k.lamp(ribbon(at(...q), 1.8));
      }
    }
  }
  // The satin ends, with a narrow slot curving round the fan.
  for (const [x, e, f] of [[x0, 1.5, 1], [x2, k.len - 1.5, -1]] as const) {
    k.panel([[e, k.fy + R * 0.56], [x, k.fy + R * 0.64], [x, k.fy - R * 0.64], [e, k.fy - R * 0.56]], GREY, { down: 0.3 });
    const q = arcOf(k, x, R + 4.2, Math.PI - 0.42, Math.PI + 0.42).map(([a, b]): Pt => [f > 0 ? a : 2 * x - a, b]);
    if (q.length > 2 && lit) k.lamp(ribbon(q, 1.8));
    else if (q.length > 2) k.line(q, 1.6, GLOSS);
  }
}

/** PNY's OC front: smooth plates above and below each gap, crossed by an X of glossy ribbed arms, and glossy corners. */
function pnyFront(k: Kit, satin: Paint) {
  const at = photo(k, [95, 5, 1597, 657], 848);
  const h = (k.yt - k.yb) / 652;
  for (const [i, m] of k.gaps.entries()) {
    // Around this gap, in the photo's units (the photo's gap is at 848, 331).
    const p = (...q: Pt[]) => q.map(([x, y]): Pt => [m + (x - 848) * h, k.yt - (y - 5) * h]);
    for (const top of [true, false]) {
      const v = (...q: Pt[]) => p(...(top ? q : q.map(([x, y]): Pt => [1696 - x, 662 - y])));
      k.panel(v([652, 7], [1030, 7], [1096, 62], [884, 238], [842, 240], [586, 58]), satin, { bevel: 1 });
      // Ribbed channel beside the arm.
      k.panel(v([846, 270], [1092, 66], [1108, 84], [905, 316], [886, 310]), GLOSS, { down: 1 });
      for (const o of [0, 12, 24]) k.line(v([858 + o, 272 + o * 0.9], [1088 + o * 0.7, 76 + o * 0.6]), 0.7, { col: '#2c2d30', fin: 'gloss' });
    }
    // The arm running right through the middle, the other way on every second gap.
    const arm: Pt[] = [[582, 66], [610, 62], [842, 262], [900, 330], [1112, 594], [1086, 600], [856, 402], [800, 338]];
    k.panel(p(...(i % 2 ? arm.map(([x, y]): Pt => [x, 662 - y]) : arm)), { col: '#1c1d20', fin: 'gloss' }, { slope: () => 0 });
  }
  // Glossy corner pieces and flat satin ends.
  const g = k.gaps.length > 1;
  for (const f of [1, -1]) {
    const v = (...q: Pt[]) => at(...(f > 0 ? q : q.map(([x, y]): Pt => [x, 662 - y])));
    k.panel(v([97, 8], [g ? 600 : 640, 8], [590, 40], [300, 60], [205, 150], [97, 158]), GLOSS, { bevel: 1.5 });
    k.panel(v([1595, 8], [g ? 1090 : 1040, 8], [1094, 40], [1380, 60], [1470, 150], [1595, 164]), GLOSS, { bevel: 1.5 });
  }
  k.panel(at([97, 166], [300, 166], [300, 496], [97, 496]), satin, { down: 0.4 });
  k.panel(at([1595, 172], [1400, 172], [1400, 490], [1595, 490]), satin, { down: 0.4 });
  k.line(at([198, 164], [170, 330], [196, 500]), 1.4, GLOSS);
  k.line(at([1482, 164], [1508, 330], [1482, 500]), 1.4, GLOSS);
}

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
