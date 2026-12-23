/**
 * M.2 drives as they really look: the board with its chips, small parts and gold contacts, and each line's own label.
 * Measured off makers' and reviewers' pictures; sources and guesses are in docs/DRIVE_LOOKS.md.
 *
 * Positions are in mm from the top left corner with the label the right way up: the screw end at the left (x 0), the
 * contacts at the right (x 76 to 80), y down, the board 22 mm high. Seen turned over its long edge, the back has the
 * screw end at the left too.
 */
import * as THREE from 'three';
import type { Part, StorSpecs } from '@pcbuilder/shared';
import { corsair } from './fanMarks';
import { chance, bars, crucial, fill, marks, NARROW, outline, seagateMark, squareCode, text, type Corner, type G } from './labelKit';
import type { Kit } from './looseKit';
import { m2LineFor, type M2LineId } from './m2LookList';

type Drive = Part<StorSpecs>;
/** A chip on the board: x, y, width, height, colour. */
type Chip = [number, number, number, number, string?];

interface M2Look {
  board: string;
  /** The label's outline. */
  label: Corner[];
  /** Its base colour. */
  paper: string;
  draw: (g: G, cap: string, part: Drive) => void;
  /** Chips in view and under the label. Left out: four memory chips and a controller under the label. */
  chips?: Chip[];
  /** Printed on the back, if that side was seen. */
  back?: (g: G, cap: string, part: Drive) => void;
}

const BLACK = '#17181b';
const MEMORY = '#1f2023';
const SILVER = '#a4a6a8';
const WHITE = '#f1f2f4';
const GREY = '#a6a9ae';
const slab = (x0: number, y0: number, x1: number, y1: number, r = 1): Corner[] => [[x0, y0, r], [x1, y0, r], [x1, y1, r], [x0, y1, r]];
const stroke = (g: G, colour: string, w: number, pts: [number, number][]) => {
  g.strokeStyle = colour;
  g.lineWidth = w;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};
const ring = (g: G, colour: string, w: number, x: number, y: number, r: number) => {
  g.strokeStyle = colour;
  g.lineWidth = w;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.stroke();
};
/** Move and scale a traced outline into place. */
const placed = (pts: [number, number][], x: number, y: number, k: number): Corner[] => pts.map(([a, b]) => [x + a * k, y + b * k]);
/** A capacity with its unit smaller, as WD prints it. */
const bigCap = (g: G, cap: string, x: number, y: number, size: number) => {
  const [, n = cap, unit = ''] = /^(\d+)(\w+)$/.exec(cap) ?? [];
  text(g, n, x, y, size, WHITE, { w: 700, max: n.length * size * 0.56 });
  text(g, unit, x + n.length * size * 0.56 + 0.7, y, size * 0.56, WHITE, { w: 600 });
};

// ---------- Crucial ----------

const nvme = (g: G, x: number, y: number, k: number, ink: string) => {
  text(g, 'nvm', x, y, 4.4 * k, ink, { w: 800, italic: true, max: 6.4 * k });
  text(g, 'EXPRESS', x + 3 * k, y + 1.5 * k, 1.3 * k, ink, { w: 800, italic: true });
};

/** The two black labels Crucial puts on the back: approvals on one, name and size on the other. */
function crucialBack(name: string, gen: string): M2Look['back'] {
  return (g, cap, part) => {
    fill(g, '#0b0c0e', slab(6.4, 4.6, 24, 16.8));
    fill(g, '#121316', slab(25.6, 3.8, 71.6, 18.8));
    fill(g, WHITE, slab(8, 5.6, 12.4, 10.4, 0));
    squareCode(g, 8.3, 5.9, 3.8, 14, false);
    marks(g, 13.4, 5.8, 2.6, 'co', WHITE);
    marks(g, 13.4, 9.2, 1.6, 'oootb', WHITE);
    g.fillStyle = GREY;
    for (const y of [11.6, 12.8, 14, 15.2]) g.fillRect(8, y, y < 14 ? 7 : 11, 0.45);
    text(g, name, 27, 7.4, 3.2, WHITE, { w: 700, max: 21 });
    text(g, cap, 70.4, 7.4, 3.2, WHITE, { w: 700, align: 'right' });
    text(g, `${gen} x4 M.2 2280`, 27, 9.4, 1.45, WHITE, { w: 500 });
    text(g, `PN: ${part.mpn ?? ''}`, 27, 11, 1.45, WHITE, { w: 500, max: 16 });
    text(g, 'WWW.CRUCIAL.COM', 27, 16.6, 1.45, WHITE, { w: 500 });
    g.fillStyle = GREY;
    for (const [y, w] of [[11.9, 11], [13.2, 8], [14.5, 13]] as const) g.fillRect(27, y, w, 0.45);
    g.fillRect(47, 15.8, 15, 0.45);
    g.fillRect(46, 17, 16, 0.45);
    nvme(g, 51.6, 13, 1, WHITE);
    fill(g, WHITE, slab(63.6, 10, 70.6, 17, 0));
    squareCode(g, 63.9, 10.3, 6.4, 20, false);
  };
}

/** The older Crucial labels: the name with its swoosh, "by Micron" between two short lines. */
const swoosh = (at: number, w: number, y: number, name: string, nameX: number, gen: string): M2Look['draw'] => (g) => {
  crucial(g, at, y, w, WHITE);
  g.fillStyle = WHITE;
  for (const x of [at, at + w * 0.79]) g.fillRect(x, y + w * 0.09, w * 0.23, 0.12);
  text(g, name, nameX, y - 0.4, 3.4, WHITE, { w: 700 });
  text(g, gen, nameX, y + 1.9, 1.75, WHITE, { w: 500, max: gen.length * 0.72 });
};
/** The newer ones: "micron" over a bold "crucial." */
const newCrucial = (x: number, y: number, w: number, name: string, nameX: number, nameY: number): M2Look['draw'] => (g) => {
  const font = '"Trebuchet MS", "Century Gothic", Arial, sans-serif';
  text(g, 'micron', x + 0.4, y - w * 0.27, w * 0.17, WHITE, { w: 700, max: w * 0.46, font });
  text(g, 'crucial.', x, y, w * 0.32, WHITE, { w: 800, max: w, font });
  text(g, name, nameX, nameY, 3.7, WHITE, { w: 700 });
  text(g, 'PCIe® Gen5 NVMe™ 2280 M.2 SSD', nameX, nameY + 3, 2, WHITE, { w: 500, max: 29.4 });
};

// ---------- Kingston ----------

const kingston = (g: G, x: number, y: number, w: number, ink: string) => text(g, 'Kingston', x, y, w * 0.25, ink, { w: 700, font: '"Rockwell", "Roboto Slab", Georgia, serif', max: w });

/** Kingston FURY's slanted name, traced: hundredths of its width. */
const FURY: [number, number][][] = [
  [[1.9, 0.9], [28.8, 0], [26.8, 6], [15.4, 6.4], [13.8, 10.3], [24.7, 10.3], [23, 15], [12.2, 15.2], [7.2, 25.2], [0, 27.6], [0.6, 15.4], [3.7, 8]],
  [[32, 0.4], [38, 0.2], [33.4, 12.3], [41, 12.3], [46, 0.2], [52, 0.2], [46, 18.8], [26, 18.8], [25.4, 16]],
  [[53.7, 0.2], [76, 0.2], [76.8, 3], [73.4, 11.4], [67.6, 13], [75.2, 20], [74.6, 25.3], [57.6, 11.4], [55.3, 19.3], [49.7, 19.3], [55.3, 5.2], [68.4, 5.2], [66.6, 8.2], [59, 8.6]],
  [[79.4, 0.2], [85.4, 0.2], [83.7, 8], [90.3, 9.1], [93.4, 0.2], [100, 0.2], [96, 13.4], [90.2, 29.6], [84.8, 29.6], [88.8, 14.4], [78.3, 14.4], [77.8, 9]],
];

function renegade(g: G) {
  // Thin lines, the same in all four quarters.
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
    g.save();
    g.translate(40.1, 11);
    g.scale(sx, sy);
    const at = (pts: [number, number][]) => stroke(g, '#c9cbce', 0.16, pts.map(([x, y]) => [x - 40.1, y - 11]));
    at([[13.7, 1], [19.7, 11]]);
    at([[21.6, 11], [18.9, 6.6], [20.4, 6.4], [20.7, 5.5], [16.4, 4.2], [17.5, 6.6], [18.9, 6.6]]);
    at([[19.6, 1], [23.8, 8.4], [24.4, 11]]);
    at([[23.6, 1], [26.6, 6.2], [28.2, 5.6], [27.7, 5], [30.9, 4], [31.2, 5.2], [28.8, 6]]);
    at([[29.4, 1], [33.7, 5.7], [39, 5.7], [40.1, 6.4]]);
    g.restore();
  }
  text(g, 'KINGSTON', 30.6, 8.7, 1.4, WHITE, { w: 600, track: 0.45, max: 9.4 });
  for (const p of FURY) fill(g, WHITE, placed(p, 30.3, 9.1, 0.185));
  for (const [s, x, size, o] of [['PCIe 4.0 NVMe M.2', 9.2, 1.75, { w: 500, max: 15 }], ['RENEGADE', 72.2, 2.5, { w: 700, italic: true, max: 16.6 }]] as const) {
    g.save();
    g.translate(x, x < 20 ? 18.6 : 19.2);
    g.rotate(-Math.PI / 2);
    text(g, s, 0, 0, size, WHITE, o);
    g.restore();
  }
}

function kc3000(g: G) {
  for (const x of [8.4, 10.3]) for (const y of [2.8, 4.6]) {
    g.fillStyle = WHITE;
    g.fillRect(x, y, 0.45, 0.45);
  }
  text(g, 'KC3000', 8, 16.2, 4.5, WHITE, { w: 300, font: NARROW, max: 15.4, track: 0.2 });
  text(g, 'PCIe 4.0 NVMe M.2', 8.2, 18.2, 1.8, WHITE, { w: 500, max: 15.2 });
  for (const p of [
    [[26.5, 17.4], [33, 17.4], [34.2, 18.3], [41.9, 18.3], [49.4, 11], [52, 11], [53, 12], [56.6, 12]],
    [[43.4, 20.4], [45.4, 18.4], [45.4, 17], [50.4, 12], [53, 12]],
    [[47.7, 16.6], [50.6, 13.8], [57.4, 13.8], [61.8, 9.6]],
    [[45.6, 20.4], [51, 15], [58.6, 15], [61.8, 11.8], [70.6, 11.7]],
  ] as [number, number][][]) stroke(g, WHITE, 0.22, p);
  for (const [x, y] of [[26, 17.4], [57, 12], [47.3, 17], [62.2, 9.2], [71, 11.7]] as const) ring(g, WHITE, 0.22, x, y, 0.5);
  kingston(g, 59.8, 18.6, 11.6, WHITE);
}

function nv3(g: G, cap: string) {
  const ink = '#1c1d20';
  kingston(g, 5.8, 5.6, 12, '#33363b');
  g.fillStyle = '#8fb4e6';
  g.beginPath();
  g.arc(20.6, 4.2, 2.3, 0, Math.PI * 2);
  g.fill();
  for (const [x, y, r] of [[20.2, 4.4, 1.6], [20.8, 4.6, 1], [19.6, 4.8, 0.5]] as const) ring(g, '#4f86cf', 0.18, x, y, r);
  text(g, 'WARRANTY VOID IF REMOVED', 23.6, 2.9, 1.45, ink, { w: 600, max: 18 });
  text(g, 'NV3', 7.8, 10.8, 4, '#4a4d52', { w: 300, font: NARROW, max: 6.4 });
  text(g, 'PCIe 4.0 NVMe M.2', 7.8, 12.4, 1.5, '#4a4d52', { w: 500, max: 14 });
  const n = cap.replace(/\D/g, '');
  text(g, n, 71 - 2.2, 4.4, 3, ink, { w: 700, align: 'right', max: 5 });
  text(g, cap.replace(/\d/g, ''), 69, 4.4, 2, ink, { w: 400 });
  marks(g, 5.8, 13.4, 4.2, 'c', ink);
  text(g, 'UK', 13.6, 15.4, 3, ink, { w: 500, max: 5 });
  text(g, 'CA', 13.6, 18.2, 3, ink, { w: 500, max: 5 });
  ring(g, ink, 0.35, 21.8, 15.2, 2.3);
  text(g, '10', 21.8, 16.2, 2.5, ink, { w: 700, align: 'center' });
  marks(g, 26, 12.6, 2, 'oco', ink);
  marks(g, 30, 15.8, 2.4, 't', ink);
  nvme(g, 36, 14.6, 1.1, ink);
  text(g, 'PCI', 46.4, 14, 1.8, '#6a6d72', { w: 500 });
  text(g, 'EXPRESS', 46.4, 15.2, 1.05, '#6a6d72', { w: 700 });
  g.fillStyle = '#6a6d72';
  g.fillRect(37, 16.7, 11.4, 0.6);
  marks(g, 69.4, 11, 4.4, 'b', ink);
  g.fillStyle = ink;
  g.fillRect(69.6, 16.8, 4, 0.9);
}

// ---------- WD ----------

const wdBlack = (model: string, line: [string, string][], redX: number, box: [number, number], showCap: boolean): M2Look['draw'] => (g, cap) => {
  g.fillStyle = '#c41c14';
  g.fillRect(redX, 0, 0.85, 22);
  let x = 5.2;
  const mono = '"Roboto Mono", "DejaVu Sans Mono", Menlo, monospace';
  for (const [words, colour] of line) {
    text(g, words, x, 3.9, 2.55, colour, { w: 300, font: mono, max: words.length * 1.27 });
    x += (words.length + 1) * 1.27;
  }
  text(g, 'WD_', 55, 3.7, 3, WHITE, { w: 400, track: 0.5, max: 6.2 });
  text(g, 'BLACK', 61.8, 3.7, 3.1, WHITE, { w: 800, track: 0.4, max: 10.8 });
  text(g, model, 72.6, 7.7, 3.7, '#dd7e16', { w: 400, font: mono, align: 'right', max: model.length * 2 });
  if (showCap) bigCap(g, cap, 6, 20, 4.3);
  const [bx, by] = box;
  g.fillStyle = '#c20a18';
  g.fillRect(bx, by, 72.4 - bx, 22 - by - (by < 17.2 ? 0.8 : 0));
  text(g, 'POWERED BY', bx + 1.3, by + 2.95, 1.6, WHITE, { w: 600, max: 9.8 });
  text(g, 'SANDISK', bx + 12, by + 3.05, 2.2, WHITE, { w: 900, max: 13, track: 0.25 });
};

function sn5000(g: G, cap: string) {
  fill(g, '#063a82', [[0, 0], [17.2, 0, 1], [16.4, 7.4, 5], [19.6, 13.6, 3], [28.4, 22], [0, 22]]);
  g.fillStyle = '#074794';
  g.beginPath();
  g.arc(67.4, 15, 10.6, 0, Math.PI * 2);
  g.fill();
  text(g, 'Western', 13.4, 7, 1.75, WHITE, { w: 600, align: 'right', max: 6.6 });
  text(g, 'Digital.', 13.8, 8.7, 1.75, WHITE, { w: 600, align: 'right', max: 5.8 });
  for (const x of [11, 11.8, 12.6]) fill(g, WHITE, [[x, 3.7], [x + 0.5, 3.7], [x + 0.9, 4.9], [x + 0.4, 4.9]]);
  bigCap(g, cap, 6.8, 17.7, 5.5);
  text(g, 'WD Blue', 26, 8.6, 5.4, WHITE, { w: 700, max: 22.4 });
  text(g, 'SN5000 NVMe™ SSD', 26, 13.6, 3.4, WHITE, { w: 400, max: 32.4 });
  text(g, 'PCIe® 4.0', 26, 17.1, 2.5, WHITE, { w: 300, max: 10.4 });
  // A small laptop and tower.
  fill(g, '#9cc8f2', slab(64.4, 7.4, 68.4, 12.4, 0.4));
  fill(g, '#5f9fdc', slab(65.2, 8.2, 68.4, 11.6, 0.2));
  fill(g, '#bcdcf8', [[64, 12.6], [68.4, 12.6], [68.4, 14.8], [63.4, 14.8]]);
  fill(g, '#e4f1fd', slab(68, 5.4, 72.7, 16, 0.6));
  stroke(g, '#2f7ac4', 0.22, [[69.4, 7.8], [71.6, 7.8]]);
  stroke(g, '#2f7ac4', 0.22, [[69.4, 9], [71.6, 9]]);
  ring(g, '#2f7ac4', 0.14, 70.4, 13.6, 0.3);
}

// ---------- Seagate ----------

/** The FireCuda dragon's head, traced: hundredths of a mm. */
const DRAGON: [number, number][][] = [
  [[320, 66], [460, 112], [522, 94], [570, 168], [616, 122], [830, 270], [960, 380], [950, 434], [885, 462], [792, 342], [644, 287], [478, 232], [130, 250], [368, 186], [405, 150]],
  [[64, 324], [258, 380], [386, 324], [570, 315], [755, 380], [847, 453], [626, 398], [442, 398], [313, 407]],
  [[203, 480], [350, 416], [497, 425], [589, 508], [736, 582], [589, 619], [626, 582], [534, 517], [386, 471]],
  [[708, 480], [828, 508], [920, 508], [1030, 655], [865, 600], [755, 545]],
];

function firecuda(g: G) {
  for (const p of DRAGON) fill(g, '#e04208', placed(p, 11.6, 3.4, 0.01));
  text(g, 'FIRECUDA', 23, 8.6, 2.9, '#e04208', { w: 400, track: 0.95, max: 21.6 });
  fill(g, '#e04208', [[51.4, 2.6], [55.4, 2.6], [54, 4.4], [50, 4.4]]);
  fill(g, '#e04208', [[56.4, 2.6], [76, 2.6], [76, 4.4], [55, 4.4]]);
  text(g, '530R', 74.8, 11, 4, WHITE, { w: 500, align: 'right', max: 10 });
  g.fillStyle = '#b84216';
  g.fillRect(7.6, 12.9, 68, 0.2);
  seagateMark(g, 14.4, 16.4, 0.5);
  text(g, 'SEAGATE', 17.8, 17.3, 1.8, WHITE, { w: 500, track: 0.7, max: 11.4 });
  text(g, 'PCIe Gen4 SSD', 74.8, 16.3, 2.5, WHITE, { w: 400, align: 'right', max: 18.8 });
}

// ---------- the rest ----------

const samsung = (g: G, x: number, y: number, size: number, max: number) => text(g, 'SΛMSUNG', x, y, size, WHITE, { w: 900, max, track: size * 0.06 });

function mp700(g: G) {
  g.save();
  g.translate(37.5, 5.4);
  // Tests have no Path2D.
  if (typeof Path2D !== 'undefined') corsair(4.7, WHITE)(g);
  g.restore();
  text(g, 'MP700 ELITE', 37.5, 13.3, 5.4, WHITE, { w: 600, align: 'center', max: 33.8 });
  text(g, 'PCIe 5.0 x4 NVMe SSD', 37.4, 16.1, 1.95, WHITE, { w: 500, align: 'center', max: 19 });
  const y1 = '#cfd34a';
  for (const [x, y, c] of [
    [6.7, 13.2], [9, 11.9, 1], [9, 14.6], [13.6, 14.8, 1], [11.3, 16], [13.6, 17.6], [9, 17.3, 1], [6.7, 18.8], [6.7, 16, 1], [11.3, 18.8], [16, 18.8, 1], [18.3, 17.5], [23.2, 20, 1],
    [52, 20, 1], [54.4, 18.9], [56.6, 17.4, 1], [58.9, 16], [61, 17.5], [63.4, 16.1, 1], [63.4, 13.2], [65.9, 11.9, 1], [65.9, 14.6], [68.2, 13.2], [68.2, 16.1, 1], [65.9, 17.5], [68.2, 18.8], [61, 20.2], [70.6, 11.7, 1], [70.6, 17.5, 1],
  ] as [number, number, number?][])
    for (const a of [-150, -30, 90]) {
      const t = (a * Math.PI) / 180;
      stroke(g, c ? y1 : WHITE, 0.26, [[x, y], [x + Math.cos(t) * 1.4, y + Math.sin(t) * 1.4]]);
    }
}

function nm790(g: G) {
  g.fillStyle = '#7c7e81';
  g.fillRect(3, 2, 72, 8.4);
  g.save();
  g.beginPath();
  g.rect(3, 2, 72, 8);
  g.clip();
  for (let x = -6; x < 75; x += 0.62) stroke(g, '#aeb0b2', 0.2, [[x, 2], [x + 7, 10]]);
  text(g, '790', 59.8, 12.2, 13.4, '#0c0c0e', { w: 700, font: NARROW, align: 'center', max: 19.2 });
  g.restore();
  g.fillStyle = '#c9cbcd';
  g.fillRect(3, 10, 72, 0.8);
  text(g, 'Lexar', 8, 17.4, 5, WHITE, { w: 500, max: 12.4 });
  text(g, 'NM790', 69.2, 15.6, 2.5, WHITE, { w: 700, font: NARROW, align: 'right', max: 6.8 });
  text(g, 'M.2 2280 PCIe Gen4x4 NVMe SSD', 69.2, 17.4, 1.5, WHITE, { w: 500, align: 'right', max: 21 });
}

function p41(g: G) {
  const sheen = g.createLinearGradient(5, 0, 36, 21);
  for (const [at, c] of [[0, '#42246e'], [0.25, '#882f98'], [0.5, '#552f88'], [0.75, '#5f399e'], [1, '#422b78']] as const) sheen.addColorStop(at, c);
  fill(g, sheen as unknown as string, [[4, 0], [16, 0], [38.6, 22], [4, 22]]);
  fill(g, 'rgba(205,60,165,0.45)', [[4, 1], [18, 22], [4, 22]]);
  fill(g, 'rgba(160,190,240,0.35)', [[4, 0], [9, 0], [17.6, 20], [16.8, 20]]);
  fill(g, '#7fa2e2', [[15, 0], [18.6, 0], [38.8, 21.6], [36.4, 20.4]]);
  fill(g, '#ac8ede', [[18.6, 0], [23, 0], [31, 10.6], [33, 15]]);
  fill(g, WHITE, [[50.4, 3.6], [53.4, 6.2, 1], [53.4, 9.2], [50.9, 7.4]]);
  fill(g, WHITE, [[57.2, 7.3], [54, 6.4, 1], [53.9, 9.6], [56, 9]]);
  text(g, 'SK', 46.7, 12.8, 5, WHITE, { w: 700, max: 5.6 });
  text(g, 'hynix', 54, 12.8, 3.9, WHITE, { w: 500, max: 10 });
  text(g, 'PLATINUM P41', 39.5, 17.7, 2.8, WHITE, { w: 700, max: 17.6 });
  text(g, 'NVMe', 57.8, 17.7, 2.5, WHITE, { w: 500, max: 6.4 });
}

function p41Back(g: G, cap: string) {
  fill(g, '#e4e5e7', slab(7.4, 1.6, 55, 20.4));
  const ink = '#1c1d20';
  g.fillStyle = '#5b5f66';
  for (const [y, w] of [[3.6, 17], [6.2, 16], [8.8, 14], [11.4, 13], [14, 19], [16.6, 44], [18, 30]] as const) g.fillRect(9, y, w, 0.6);
  text(g, cap, 33.4, 4.6, 1.9, ink, { w: 500, align: 'center' });
  squareCode(g, 31, 6.4, 5, 16, false);
  marks(g, 39, 3, 3.4, 'oco', ink);
  marks(g, 39, 8, 3.4, 'tbo', ink);
  text(g, 'SK hynix', 9, 19.4, 2, ink, { w: 700, max: 8 });
}

function mp44(g: G, cap: string) {
  const ink = '#17181b';
  g.fillStyle = '#1a1617';
  g.fillRect(3, 0, 72, 7);
  text(g, 'TEAM', 5.8, 6, 4.1, WHITE, { w: 600, max: 10 });
  text(g, 'GROUP', 15.9, 6, 4.1, WHITE, { w: 200, max: 12 });
  text(g, 'Team', 31, 5.5, 2.8, WHITE, { w: 700, italic: true, font: 'Georgia, serif', max: 5.6 });
  g.strokeStyle = WHITE;
  g.lineWidth = 0.4;
  g.beginPath();
  g.arc(32.6, 4.4, 2.8, Math.PI * 0.72, Math.PI * 1.72);
  g.stroke();
  fill(g, WHITE, [[58.6, 2.3], [71.8, 2.3], [70.6, 4.8], [57.4, 4.8]]);
  text(g, 'GRAPHENE', 64.6, 4.4, 2, ink, { w: 700, italic: true, align: 'center', max: 11.4 });
  text(g, 'www.teamgroupinc.com', 71, 6.3, 1.2, WHITE, { w: 500, align: 'right', max: 18 });
  text(g, 'Warranty void if removed', 5.8, 8.8, 1.1, ink, { max: 11.6 });
  text(g, 'M.2 Solid State Drive', 5.8, 10.3, 1.35, ink, { w: 700, max: 12.8 });
  text(g, 'MP44', 5.6, 16.5, 5, ink, { w: 600, max: 11.8 });
  bars(g, 31.8, 8.4, 18.4, 1.9);
  g.fillStyle = '#5b5f66';
  for (const [y, w] of [[11.4, 13.6], [13.1, 24], [14.7, 16]] as const) g.fillRect(31.8, y, w, 0.65);
  text(g, cap, 64.4, 9.2, 2.9, ink, { w: 700, align: 'center' });
  text(g, '5 YEARS WARRANTY', 64.4, 10.6, 1.05, ink, { w: 600, align: 'center' });
  bars(g, 58.8, 11, 11.4, 6);
  text(g, 'PCI', 5.8, 18.4, 1.5, ink, { w: 600 });
  text(g, 'EXPRESS', 5.8, 19.5, 0.95, ink, { w: 700 });
  nvme(g, 11.6, 19, 0.72, ink);
  marks(g, 19.4, 17.8, 1.8, 'ocotoootobtoo', ink);
}

const crucialCopper = '#2a2320';

const LOOKS: Record<M2LineId, M2Look> = {
  'samsung-990-evo-plus': {
    board: '#131417',
    label: slab(21.6, 3.6, 71.4, 18.2, 0.8),
    paper: '#101110',
    chips: [[5, 2, 12.6, 18, MEMORY], [22.6, 2.4, 11, 17, MEMORY], [36, 4, 12, 14, MEMORY], [66, 4, 8.8, 10.2, SILVER]],
    draw: (g, cap) => {
      samsung(g, 22.2, 5.6, 1.85, 7.4);
      text(g, '990', 22.1, 9.8, 4.5, WHITE, { w: 700, max: 7.4 });
      text(g, 'EVO', 22.1, 13, 3.9, '#8db4ea', { w: 700, max: 7.4 });
      text(g, 'Plus', 22.1, 16.3, 3.9, WHITE, { w: 700, max: 7.4 });
      text(g, 'samsung.com/ssd', 22.2, 17.6, 1.1, GREY, { max: 8.4 });
      text(g, cap, 33, 17.3, 2.5, GREY, { w: 600 });
    },
  },
  'samsung-990-pro': {
    board: '#141517',
    label: [[5.4, 3.2, 1.6], [70, 3.2, 0.6], [70, 18.2, 0.6], [5.4, 18.2, 1.6]],
    paper: '#111213',
    chips: [[4.4, 2.6, 13.6, 17, MEMORY], [20, 2.6, 13.6, 17, MEMORY], [36, 4, 6, 14, MEMORY], [45, 4, 12, 14, MEMORY], [59, 4, 12.6, 13.6, SILVER]],
    draw: (g, cap) => {
      text(g, 'V-NAND SSD', 7, 6.2, 2.2, WHITE, { w: 300, max: 13.4 });
      text(g, '990', 6.9, 10.5, 4.5, WHITE, { w: 700, max: 7.8 });
      text(g, 'PRO', 15.4, 10.5, 4.5, '#c02420', { w: 600, max: 8.8 });
      g.fillStyle = '#c02420';
      g.fillRect(5.6, 11.4, 18.6, 0.18);
      text(g, 'PCIe®4.0 NVMe™M.2 SSD', 7, 13.6, 1.8, WHITE, { w: 400, max: 17 });
      text(g, 'www.samsung.com/ssd', 7, 15.3, 1.1, GREY, { max: 8 });
      text(g, 'SAMSUNG ELECTRONICS CO., LTD.', 7, 16.8, 1.15, WHITE, { w: 500, max: 17 });
      text(g, cap, 27.2, 16.8, 2.9, WHITE, { w: 700, max: 7 });
      samsung(g, 56.6, 6.3, 2.6, 12.2);
    },
  },
  'samsung-9100-pro': {
    board: '#16181b',
    label: [[6.4, 5.7, 0.2], [71.7, 5.7, 1.6], [71.7, 16.4, 1.6], [6.4, 16.4, 0.2]],
    paper: '#1c1d1f',
    chips: [[4.2, 2.2, 14, 17.8, MEMORY], [19.4, 2.2, 14.2, 17.8, MEMORY], [46.4, 7, 13, 13, MEMORY], [62, 3.2, 12.8, 15.8, SILVER]],
    draw: (g, cap) => {
      samsung(g, 7.2, 7.5, 1.9, 7.4);
      text(g, '9100', 7.1, 11.1, 3.8, WHITE, { w: 700, max: 7.5 });
      text(g, 'PRO', 7.1, 14.7, 3.8, '#b80d1a', { w: 700, max: 7.4 });
      text(g, cap, 37, 8.6, 2.3, WHITE, { w: 600 });
    },
  },
  'crucial-p3-plus': {
    board: '#15161c',
    label: slab(4.4, 1.4, 72.6, 20.8, 1.4),
    paper: '#1a1a1e',
    draw: swoosh(8.6, 17, 14.9, 'P3 Plus', 53.7, 'PCIe® 4.0 M.2 2280'),
    back: crucialBack('P3 Plus  M.2 2280', 'PCIe Gen4'),
  },
  'crucial-p510': { board: '#1b1b26', label: slab(4.8, 0.9, 73.4, 19, 1.2), paper: '#14151b', draw: newCrucial(8.6, 15, 17.8, 'P510', 38.6, 12), back: crucialBack('Crucial P510', 'PCIe Gen5') },
  'crucial-t500': { board: crucialCopper, label: slab(4.8, 1.4, 73.6, 20, 1.2), paper: '#232324', draw: swoosh(8.6, 17, 14.3, 'T500', 46.6, 'PCIe® Gen4 NVMe™ M.2 SSD'), back: crucialBack('Crucial T500', 'PCIe Gen4') },
  // No picture of the version without a heatsink was found: the T500's label with the words on the other version.
  'crucial-t705': { board: crucialCopper, label: slab(4.8, 1.4, 73.6, 20, 1.2), paper: '#232324', draw: swoosh(8.6, 17, 14.3, 'T705', 46.6, 'PCIe® Gen5 NVMe™ M.2 SSD'), back: crucialBack('Crucial T705', 'PCIe Gen5') },
  'crucial-p310': {
    board: '#221f1e',
    label: slab(26.4, 1.4, 72.2, 17.2, 0.6),
    paper: '#17191f',
    chips: [[27, 2, 14, 15, MEMORY], [43, 2, 13, 15, MEMORY], [58, 2, 13, 13, MEMORY]],
    draw: swoosh(29.3, 15, 11.6, 'P310', 51.4, 'PCIe® Gen4 NVMe™ M.2 SSD'),
    back: crucialBack('Crucial P310', 'PCIe Gen4'),
  },
  'crucial-t710': { board: crucialCopper, label: slab(5.6, 1, 75, 19.8, 1.2), paper: '#212123', draw: newCrucial(9.4, 16.4, 19.6, 'T710', 41.8, 13.8), back: crucialBack('Crucial T710', 'PCIe Gen5') },
  'kingston-nv3': { board: '#0a3a7c', label: slab(5, 0.9, 74.8, 18.8, 0.8), paper: '#eceef0', draw: nv3 },
  'kingston-kc3000': { board: '#17161b', label: slab(5.6, 0.8, 74, 21, 2), paper: '#141316', draw: kc3000 },
  'kingston-fury-renegade': { board: '#17181b', label: slab(5.8, 0.8, 74.4, 21, 1.8), paper: '#121214', draw: renegade },
  'wd-black-sn850x': { board: BLACK, label: slab(0.1, 0.1, 75.6, 21.4, 0.2), paper: '#0d0e0f', draw: wdBlack('SN850X', [['WD_BLACK™', '#c3c5c9'], ['SN850X', '#c3c5c9'], ['NVMe™', '#c3c5c9'], ['SSD', '#c3c5c9']], 0.4, [45.2, 17], false) },
  'wd-black-sn8100': { board: BLACK, label: slab(0.1, 0.1, 75.4, 21.9, 0.2), paper: '#0f1010', draw: wdBlack('SN8100', [['PCIe®', '#cc7414'], ['GEN', '#cc7414'], ['5', '#cc7414'], ['NVMe™', '#a9abb0'], ['SSD', '#a9abb0']], 0.1, [43.4, 17.6], false) },
  'wd-black-sn7100': { board: BLACK, label: slab(0.1, 0.1, 75.4, 21.9, 0.2), paper: '#0f1010', draw: wdBlack('SN7100', [['WD_BLACK™', '#c3c5c9'], ['SN7100', '#c3c5c9'], ['NVMe™', '#c3c5c9'], ['SSD', '#c3c5c9']], 1.1, [45, 17.4], true) },
  'wd-blue-sn5000': { board: '#1b1c22', label: slab(0.6, 0.6, 75.6, 21.2, 0.8), paper: '#074fa6', draw: sn5000 },
  'lexar-nm790': { board: '#1b1c1f', label: slab(3.3, 1.9, 74, 20, 0.2), paper: '#08080a', draw: nm790 },
  'sk-hynix-platinum-p41': { board: '#1c1a1b', label: slab(4.8, 0.3, 69.8, 21.4, 0.3), paper: '#2a282a', chips: [[6, 2, 14, 18, MEMORY], [22, 2, 14, 18, MEMORY], [38, 4, 11, 14, MEMORY], [52, 4, 14, 14, MEMORY], [71, 14, 3.4, 4.6, '#8e8a82']], draw: p41, back: p41Back },
  'seagate-firecuda-530r-heatsink': { board: BLACK, label: [], paper: '#3a3b3d', draw: () => {} },
  'seagate-firecuda-530r': { board: '#26272a', label: slab(7.2, 1, 76, 19.4, 0.8), paper: '#0b0b0d', draw: firecuda },
  'teamgroup-mp44': { board: '#1b1b1d', label: slab(3.8, 0.8, 73.6, 21, 0.6), paper: '#eeeff1', draw: mp44 },
  'corsair-mp700-elite': { board: '#1c1d20', label: slab(4.6, 2, 70.8, 20, 0.8), paper: '#0f0d0d', draw: mp700 },
};

/** A drive without a look of its own: its name in plain type. */
const plain = (part: Drive): M2Look => ({
  board: BLACK,
  label: slab(5, 1.4, 73, 20.4, 0.8),
  paper: '#1d2026',
  draw: (g, cap) => {
    text(g, part.brand.toUpperCase(), 8, 7, 3, GREY, { w: 600 });
    text(g, part.name.replace(cap, '').trim(), 8, 13, 5, WHITE, { w: 700, max: 44 });
    text(g, cap, 70, 13, 5, WHITE, { w: 700, align: 'right' });
    text(g, `M.2 2280 · ${part.specs.if ?? ''}`, 8, 17.6, 2.2, GREY);
  },
});

const UNDER: Chip[] = [[7, 2.6, 13, 16.4], [21.6, 2.6, 13, 16.4], [37, 5, 10, 12], [49, 2.6, 11.6, 16.4], [61.4, 2.6, 11.4, 16.4]];

export function m2Drive(k: Kit, part: Drive, [, W, H]: [number, number, number], heatsink: boolean) {
  const line = m2LineFor(part.slug);
  const look = line ? LOOKS[line] : plain(part);
  const cap = part.specs.cap;
  const x0 = -40;
  const at = (x: number, y: number): [number, number] => [x0 + x, 11 - y];
  const block = (x: number, y: number, w: number, h: number, z: number, d: number, m: THREE.Material) => k.box(w, h, d, m, ...at(x + w / 2, y + h / 2), z);
  const gold = k.mat({ color: '#d2a84a', metalness: 0.85, roughness: 0.35 });

  // The board: a half-round cut-out for the screw at the left, contacts with the M-key notch at the right.
  const s = new THREE.Shape();
  s.moveTo(...at(0, 0)).lineTo(...at(76, 0)).lineTo(...at(76, 1.1)).lineTo(...at(80, 1.1));
  s.lineTo(...at(80, 16.4)).lineTo(...at(77.2, 16.4)).absarc(...at(77.2, 17), 0.6, Math.PI / 2, -Math.PI / 2, false).lineTo(...at(80, 17.6));
  s.lineTo(...at(80, 20.9)).lineTo(...at(76, 20.9)).lineTo(...at(76, 22)).lineTo(...at(0, 22)).lineTo(...at(0, 13.75));
  s.absarc(...at(0, 11), 2.75, -Math.PI / 2, Math.PI / 2, false).lineTo(...at(0, 0));
  k.slab(s, 0.8, k.mat({ color: look.board, roughness: 0.5 }));
  const eye = (z: number, back: boolean) => {
    const m = k.add(new THREE.RingGeometry(2.75, 3.6, 24, 1, -Math.PI / 2, Math.PI), gold, ...at(0, 11), z);
    if (back) m.rotation.x = Math.PI;
  };
  eye(0.82, false);
  eye(-0.02, true);

  /** Many small boxes in one go: [x, y, w, h] each. */
  const many = (list: [number, number, number, number][], z: number, d: number, m: THREE.Material) => {
    if (!list.length) return;
    const first = k.add(new THREE.BoxGeometry(1, 1, 1), m);
    k.group.remove(first);
    const all = new THREE.InstancedMesh(first.geometry, m, list.length);
    const to = new THREE.Matrix4();
    list.forEach(([x, y, w, h], i) => {
      const [cx, cy] = at(x + w / 2, y + h / 2);
      all.setMatrixAt(i, to.makeScale(w, h, d).setPosition(cx, cy, z + d / 2));
    });
    all.receiveShadow = true;
    all.castShadow = d > 0.1;
    k.group.add(all);
    k.trash.push(all);
  };
  const fingers: [number, number, number, number][] = [];
  for (let y = 1.6; y < 20.6; y += 0.5) if (y < 15.9 || y > 17.7) fingers.push([77, y, 2.9, 0.32]);
  many(fingers, 0.8, 0.03, gold);
  many(fingers, -0.03, 0.03, gold);

  if (heatsink) {
    // A smooth dark block over the board: a thin plate below, the thick one above, the screw's half circle left clear.
    const alu = k.mat({ color: '#3b3d40', metalness: 0.45, roughness: 0.55 });
    const body = (d: number, z: number) => {
      const b = new THREE.Shape();
      b.moveTo(x0, W / 2).lineTo(x0 + 76, W / 2).lineTo(x0 + 76, -W / 2).lineTo(x0, -W / 2).lineTo(x0, -3.4).absarc(x0, 0, 3.4, -Math.PI / 2, Math.PI / 2, false).closePath();
      k.slab(b, d, alu, z, 0.25);
    };
    body(H - 2.4, 0.9);
    body(1.4, -1.5);
    const top = H - 1.5;
    k.print(76, W, (g) => {
      const silver = '#b9bcc0';
      for (const p of DRAGON) fill(g, silver, placed(p, 4.6, 15, 0.0074));
      text(g, 'FIRECUDA', 13.4, 19.8, 3, silver, { w: 400, track: 0.8, max: 19 });
      g.fillStyle = '#c4480f';
      g.fillRect(62.6, 0, 0.9, W);
      seagateMark(g, 69.6, 18.6, 0.58, silver);
    }, x0 + 38, 0, top + 0.02, { transparent: true, metalness: 0.2 }, 1536);
    return;
  }

  // Chips, then the small parts round the label.
  for (const [x, y, w, h, colour] of look.chips ?? UNDER) {
    const bare = colour === SILVER;
    const chip = block(x, y, w, h, 0.8, bare ? 1.08 : 1.15, k.mat(bare ? { color: colour, metalness: 0.6, roughness: 0.45 } : { color: colour ?? MEMORY, roughness: 0.55 }));
    // So close under the label, its shadow would show through as specks.
    chip.castShadow = false;
  }
  const xs = look.label.map((c) => c[0]);
  const ys = look.label.map((c) => c[1]);
  const [lx0, lx1, ly0, ly1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const taken: [number, number, number, number][] = [[lx0 - 0.3, ly0 - 0.3, lx1 + 0.3, ly1 + 0.3], [-1, 6.6, 4, 15.4], ...(look.chips ?? []).map(([x, y, w, h]) => [x - 0.3, y - 0.3, x + w + 0.3, y + h + 0.3] as [number, number, number, number])];
  const kinds: [number, number, number, number][][] = [[], [], []];
  for (let i = 0; i < 900 && kinds[0]!.length + kinds[1]!.length + kinds[2]!.length < 110; i++) {
    // Most sit in rows, a few are larger.
    const big = chance(i + 500) > 0.86;
    const [w, h] = big ? [1.5, 0.9] : chance(i + 900) > 0.5 ? [0.8, 0.4] : [0.4, 0.8];
    const x = 1 + Math.round(chance(i) * 148) / 2;
    const y = 0.35 + Math.round(chance(i + 300) * 52) * 0.4;
    if (x + w > 75.6 || y + h > 21.7) continue;
    if (taken.some(([a, b, c, d]) => x < c && x + w > a && y < d && y + h > b)) continue;
    // The bare end by the screw has few parts.
    if (x < lx0 && chance(i + 1300) > (lx0 > 25 ? 0.04 : 0.25)) continue;
    taken.push([x - 0.2, y - 0.2, x + w + 0.2, y + h + 0.2]);
    kinds[big ? 0 : i % 3]!.push([x, y, w, h]);
  }
  many(kinds[0]!, 0.8, 0.6, k.mat({ color: '#a08d72', roughness: 0.6 }));
  many(kinds[1]!, 0.8, 0.45, k.mat({ color: '#9b9da0', metalness: 0.5, roughness: 0.45 }));
  many(kinds[2]!, 0.8, 0.4, k.mat({ color: '#0c0d0f', roughness: 0.6 }));

  // The label is a thin sheet lying on the chips.
  const sheet = new THREE.Shape();
  // Where it reaches the screw end, the half circle is left clear.
  const clear = lx0 < 3.7;
  outline({ moveTo: (x, y) => sheet.moveTo(...at(x, y)), lineTo: (x, y) => sheet.lineTo(...at(x, y)), quadraticCurveTo: (a, b, x, y) => sheet.quadraticCurveTo(...at(a, b), ...at(x, y)) }, look.label);
  if (clear) {
    const [cx, cy] = at(0, 11);
    const h = Math.sqrt(Math.max(0, 3.7 ** 2 - lx0 ** 2));
    sheet.lineTo(cx + lx0, cy - h);
    const a = Math.atan2(h, lx0);
    sheet.absarc(cx, cy, 3.7, -a, a, false);
  }
  sheet.closePath();
  const top = 2.08;
  // The offset keeps the edges of the chips right under it from showing through as specks.
  const over = (units: number) => ({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -units });
  k.slab(sheet, 0.12, k.mat({ color: look.paper, roughness: 0.6, ...over(2000) }), top - 0.12).castShadow = false;
  k.print(80, 22, (g) => {
    g.beginPath();
    outline(g, look.label);
    g.closePath();
    g.clip();
    if (clear) {
      g.beginPath();
      g.rect(0, 0, 80, 22);
      g.arc(0, 11, 3.7, 0, Math.PI * 2, true);
      g.clip();
    }
    g.fillStyle = look.paper;
    g.fillRect(0, 0, 80, 22);
    look.draw(g, cap, part);
  }, 0, 0, top + 0.03, { transparent: true, roughness: 0.55, ...over(2600) }, 2048);

  if (look.back) {
    // Turned over its long edge: x stays, y runs up.
    const m = k.print(80, 22, (g) => look.back!(g, cap, part), 0, 0, -0.05, { transparent: true, roughness: 0.55 }, 2048);
    m.rotation.x = Math.PI;
  }
}
