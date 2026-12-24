/**
 * The small things on a motherboard tray, for the cases where they have been measured: tie bridges, hooks, screws, screw
 * holes, pressed outlines and the smaller cut-outs. The large openings are with each case's look (caseStyles.ts). All in
 * case mm: [from the back, down from the top]. Sources and what is still missing: docs/CASE_LOOKS.md.
 *
 * Motherboard standoffs aren't listed here: every case gets them at the standard places (boardHoles.ts).
 */
import type { CaseLookId } from './caseLookList';
import type { Hole, Rect } from './caseKit';

type At = [number, number];
export interface TrayDetails {
  /** Metal bridges for cable ties, by their centre and length: lying flat, and standing. */
  tiesU?: [number, number, number][];
  tiesV?: [number, number, number][];
  /** Half-round hooks pressed out of the tray. */
  hooks?: At[];
  /** Screws holding what is behind the tray, each in a round dimple. */
  screws?: At[];
  /** Thumbscrews sunk in a pressed well, for the drive plates behind the tray. */
  wells?: At[];
  /** Small threaded holes. */
  taps?: At[];
  /** Plain round holes: [from the back, down, radius]. */
  holes?: [number, number, number][];
  /** Keyholes a bracket hangs on. */
  keys?: At[];
  /** Outlines pressed into the steel. */
  press?: Rect[];
  /** More cut-outs right through the tray. */
  cuts?: Hole[];
}

const at = (xs: number[], ys: number[]): At[] => ys.flatMap((y) => xs.map((x): At => [x, y]));
const ties = (xs: number[], ys: number[], len: number): [number, number, number][] => at(xs, ys).map(([x, y]) => [x, y, len]);

/** Read from Lian Li's own CAD files. */
export const CASE_DETAILS: Partial<Record<CaseLookId, TrayDetails>> = {
  'lancool-207': {
    tiesU: ties([376], [110, 190], 20),
    hooks: [[97, 36], [218, 36]],
    screws: at([307.7, 370.5], [84, 218, 309]),
    taps: [[118, 39.5], [239.5, 39.5]],
    press: [[37.7, 227.7, 170.5, 332.7], [192, 227.7, 238, 332.7]],
    cuts: [{ r: [408.6, 110.5, 411.8, 126.8] }, { r: [408.6, 251, 411.8, 268] }],
  },
  'lancool-iii': {
    tiesV: [[28, 322, 15]],
    hooks: [[72, 214], [124.8, 214], [165.7, 214], [218.6, 214]],
    screws: [[58, 309], [168, 309]],
    taps: [[24.5, 67.6], [24.5, 76.7], [24.5, 187.6], [24.5, 196.7], ...at([34, 43, 52], [128.6, 243.8]), ...at([145], [33, 42, 51]), ...at([247.6], [138.6, 147.6, 156.7])],
    holes: [...at([77, 124, 187.6, 234], [289, 329]), [98, 55.7] as At, [192, 55.7] as At, [252.4, 182] as At].map(([x, y]) => [x, y, 3.3]),
    press: [[65.7, 233.3, 258.6, 251.4], [232, 51.4, 236.7, 225.7], [388, 160.5, 415, 213], [388, 243, 415, 291]],
    cuts: [{ r: [387, 86, 412, 91], rad: 2.4 }, { r: [387, 305, 412, 310], rad: 2.4 }],
  },
  'lancool-217': {
    tiesU: [[253, 67, 20]],
    tiesV: [[212.7, 268, 22], [204, 334.5, 22], [236, 334.5, 22], ...ties([27.7, 91, 112, 175.5], [259], 9)],
    hooks: [[30, 335], [88.6, 335], [114, 335], [173, 335], [88.6, 227.7], [88.6, 286.8]],
    cuts: [{ r: [34.5, 267.7, 62.7, 288.2], rad: 2 }, { r: [31.8, 296.4, 176.8, 315], rad: 2 }, { pts: [[242, 240], [265, 240], [265, 334], [242, 334], [242, 315], [187, 315], [187, 296.4], [242, 296.4]] }],
  },
  'a3-matx': {
    taps: [[255, 103], [255, 132.7]],
    cuts: [{ pts: [[38, 79], [219.6, 79], [219.6, 194], [158.5, 194], [158.5, 253], [38, 253]] }, { r: [252, 118, 257.5, 125] }, { r: [252, 143, 257.5, 149] }, { r: [252, 208, 257.5, 215] }],
  },
  'o11-vision-compact': {
    tiesU: [...ties([118.6, 176.4], [41, 86], 20), ...ties([59.5, 137.7, 215], [312, 372], 20)],
    wells: [[226.4, 161], [226.4, 237], [156, 287], [228, 287]],
    taps: [[42.7, 282.7], [56.4, 282.7]],
    holes: [[233.6, 371.8, 2.3]],
    cuts: [{ r: [58.6, 73.6, 103, 95.5], rad: 2 }],
  },
  'o11-evo': {
    tiesV: [[105, 57.5, 20], ...ties([213, 248], [175, 275, 369.6], 20)],
    screws: [[223.3, 67], [198.8, 101.7], [223.3, 220.4], [223.3, 241.3], [198.8, 275.8], [223.3, 394]],
    cuts: [{ r: [34, 404, 147, 417], rad: 2 }, { r: [167, 404, 264, 417], rad: 2 }],
  },
  'o11-evo-rgb': {
    tiesU: [[141, 40, 18], [141, 75, 18], [24, 57.5, 12]],
    tiesV: [[198.5, 355, 28], [244, 355, 28]],
    press: [[48.5, 254.5, 154, 390]],
    cuts: [{ pts: [[62, 111], [173, 111], [173, 121], [206, 121], [206, 240], [39, 240], [39, 125], [62, 125]] }],
    // The holes for the board's upper position, 20 mm higher than it ships.
    taps: [[53, 94], [185, 94], [257.5, 94], [30, 251.5], [185, 251.5], [257.5, 251.5], [30, 297], [30, 376], [185, 376], [257.5, 376]],
  },
  'o11-evo-xl': {
    tiesU: ties([29, 140, 260], [28], 18),
    screws: [[289.5, 85.5], [289.5, 432.5]],
    keys: [[193, 417], [193, 442.5], [193, 468], [267.5, 417], [270, 442.5], [270, 468]],
  },
  'o11-mini-v2': {
    tiesU: ties([70.5, 150.5], [266.5, 328], 18),
    tiesV: ties([198.5], [269, 314.5], 17),
    // The holes for microATX and Mini-ITX boards, which sit one slot lower.
    taps: [[50.5, 79], [182.5, 79], [255, 79], [182.5, 236.5], [182.5, 282], [182.5, 302.5]],
    holes: [[27.5, 58.5, 2.3], [206, 79, 2.3]],
  },
  'o11-vision': {
    tiesU: ties([134], [42.5, 84], 18),
    wells: [[257, 45.5]],
    keys: at([175.5], [118.5, 144, 170, 195]),
    taps: [[45, 393.5], [58.5, 393.5]],
  },
  'sup-01': {
    tiesU: [[212.5, 104, 14], [212.5, 239.5, 14], [154.5, 322.5, 14]],
    hooks: [[75, 205.5], [129.5, 205.5]],
    screws: [[102.5, 58.5], [212, 175], [186, 232.5], [186, 310.5], [212, 310.5], [154.5, 393]],
    cuts: [{ r: [20.5, 245.5, 36.5, 259] }, { r: [39.5, 221.5, 47, 225.5] }, { r: [127.5, 221.5, 135, 225.5] }, { r: [39.5, 277, 45.5, 282] }, { pts: [[172, 334], [233, 334], [233, 342], [245, 342], [245, 351], [172, 351]] }],
  },
  v100: {
    tiesU: [[103.5, 37, 14], [183.5, 37, 14], [105.5, 308.5, 10], [105.5, 332, 10]],
    tiesV: [...ties([198.5, 245.5], [215.5, 330], 14), [95, 211.5, 9], [95, 274, 9]],
    hooks: [[171.5, 213.5], [171.5, 272.5]],
    cuts: [{ r: [37.5, 34, 83, 41.5], rad: 2 }, { r: [204.5, 34, 250, 41.5], rad: 2 }, { r: [270.5, 342, 282, 364.5], rad: 2 }],
  },
};
