/**
 * Each screen AIO's own default screen, drawn in code in the style the maker shows it in its product renders (see
 * docs/AIO_LOOKS.md): TRYX's floating rock (HOLO), "X" logo (Panorama) and starburst tunnel (Stage), Thermaltake's
 * temperature pages over a space or landscape picture, Thermalright's clocks, and Lian Li's sensor pages. These are
 * our own drawings of what each default page shows, not the makers' pictures. Readings are samples, as the preview has
 * no live sensors.
 */
import { coolerMaster, iconMark } from './fanMarks';
import { ROG } from './gpuBadges';
import type { PumpLookId } from './pumpLookList';

type G = CanvasRenderingContext2D;

const LIME = '#c8ff00';
const font = (g: G, px: number, weight = 600) => (g.font = `${weight} ${Math.round(px)}px system-ui, sans-serif`);

/** A small repeatable random sequence, so the art is the same every time. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function text(g: G, t: string, x: number, y: number, px: number, color: string, align: CanvasTextAlign = 'center', weight = 600) {
  g.fillStyle = color;
  g.textAlign = align;
  g.textBaseline = 'middle';
  font(g, px, weight);
  g.fillText(t, x, y);
}

function fill(g: G, w: number, h: number, stops: [number, string][], vertical = true) {
  const gr = vertical ? g.createLinearGradient(0, 0, 0, h) : g.createLinearGradient(0, 0, w, 0);
  for (const [o, c] of stops) gr.addColorStop(o, c);
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
}

/** Night sky with stars, a soft nebula and a planet's edge. */
function space(g: G, w: number, h: number) {
  fill(g, w, h, [
    [0, '#05040d'],
    [1, '#120a2a'],
  ]);
  const r = rng(7);
  const neb = g.createRadialGradient(w * 0.7, h * 0.35, 0, w * 0.7, h * 0.35, Math.max(w, h) * 0.6);
  neb.addColorStop(0, 'rgba(160,60,220,0.55)');
  neb.addColorStop(0.5, 'rgba(40,90,200,0.25)');
  neb.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = neb;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 140; i++) {
    g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`;
    const s = r() * 1.6 + 0.4;
    g.fillRect(r() * w, r() * h, s, s);
  }
  const pr = Math.min(w, h) * 0.55;
  const pl = g.createRadialGradient(w * 0.85 - pr * 0.3, h * 1.05 - pr * 0.3, pr * 0.1, w * 0.85, h * 1.05, pr);
  pl.addColorStop(0, '#5aa8ff');
  pl.addColorStop(0.7, '#1b3f8a');
  pl.addColorStop(1, '#0a1530');
  g.fillStyle = pl;
  g.beginPath();
  g.arc(w * 0.85, h * 1.05, pr, 0, Math.PI * 2);
  g.fill();
}

/** Dusk mountains: sky gradient and two layers of ridges. */
function landscape(g: G, w: number, h: number) {
  fill(g, w, h, [
    [0, '#2b3f7a'],
    [0.55, '#e48a5a'],
    [1, '#f4c27a'],
  ]);
  const r = rng(3);
  for (const [col, base, amp] of [
    ['#3b2f55', 0.62, 0.18],
    ['#1a1830', 0.78, 0.14],
  ] as const) {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += w / 14) g.lineTo(x, h * (base - amp * r()));
    g.lineTo(w, h);
    g.fill();
  }
}

/** A rounded, frosted reading tile. */
function tile(g: G, x: number, y: number, w: number, h: number, label: string, value: string, accent = '#ffffff') {
  g.fillStyle = 'rgba(10,12,18,0.55)';
  g.beginPath();
  g.roundRect?.(x, y, w, h, h * 0.18);
  g.fill();
  text(g, label, x + w / 2, y + h * 0.28, h * 0.2, accent);
  text(g, value, x + w / 2, y + h * 0.66, h * 0.38, '#ffffff', 'center', 700);
}

function hexGrid(g: G, w: number, h: number, size: number, stroke: string) {
  g.strokeStyle = stroke;
  g.lineWidth = Math.max(1, size * 0.06);
  const dx = size * 1.5;
  const dy = size * Math.sqrt(3);
  for (let i = -1; i * dx < w + size; i++)
    for (let j = -1; j * dy < h + size; j++) {
      const cx = i * dx;
      const cy = j * dy + (i % 2 ? dy / 2 : 0);
      g.beginPath();
      for (let k = 0; k <= 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const px = cx + size * Math.cos(a);
        const py = cy + size * Math.sin(a);
        if (k) g.lineTo(px, py);
        else g.moveTo(px, py);
      }
      g.stroke();
    }
}

function clock(g: G, x: number, y: number, px: number, color = '#ffffff') {
  text(g, '10:07', x, y, px, color, 'center', 700);
}

// ---------- TRYX ----------

/** HOLO: a grey rock with lime highlights and small HUD labels, on black (black shows as clear in the box). */
function holoRock(g: G, w: number, h: number) {
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, h);
  const r = rng(11);
  const cx = w * 0.42;
  const cy = h * 0.5;
  const R = Math.min(w, h) * 0.3;
  // A lumpy outline: smooth, with a few sharp chips.
  const pts: [number, number][] = [];
  const N = 48;
  const bumps = Array.from({ length: 6 }, () => [r() * Math.PI * 2, 0.06 + r() * 0.1] as const);
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    let rr = 1 + bumps.reduce((v, [p, k]) => v + k * Math.cos(a * 2 + p) + k * 0.5 * Math.cos(a * 3 - p), 0) * 0.6;
    if (r() < 0.12) rr *= 0.9;
    pts.push([cx + Math.cos(a) * R * rr * 1.2, cy + Math.sin(a) * R * rr * 0.85]);
  }
  const outline = () => {
    g.beginPath();
    pts.forEach(([x, y], i) => {
      const [nx, ny] = pts[(i + 1) % N]!;
      if (!i) g.moveTo((x + nx) / 2, (y + ny) / 2);
      else g.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
    });
    g.closePath();
  };
  const sh = g.createRadialGradient(cx - R * 0.45, cy - R * 0.45, R * 0.05, cx, cy, R * 1.35);
  sh.addColorStop(0, '#f1f1ec');
  sh.addColorStop(0.45, '#a3a5a1');
  sh.addColorStop(1, '#1c1e1e');
  g.fillStyle = sh;
  outline();
  g.fill();
  // Surface: speckles, pits and darker facets, kept inside the outline.
  g.save();
  outline();
  g.clip();
  for (let i = 0; i < 900; i++) {
    const x = cx + (r() - 0.5) * R * 2.6;
    const y = cy + (r() - 0.5) * R * 2;
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(20,20,20,${0.15 + r() * 0.25})` : `rgba(255,255,250,${0.1 + r() * 0.2})`;
    g.fillRect(x, y, 1 + r() * R * 0.03, 1 + r() * R * 0.03);
  }
  for (let i = 0; i < 7; i++) {
    g.fillStyle = `rgba(10,10,10,${0.12 + r() * 0.15})`;
    g.beginPath();
    const x = cx + (r() - 0.3) * R;
    const y = cy + (r() - 0.3) * R * 0.8;
    g.moveTo(x, y);
    g.lineTo(x + R * (0.2 + r() * 0.3), y + R * (r() - 0.2) * 0.3);
    g.lineTo(x + R * (r() * 0.3), y + R * (0.2 + r() * 0.3));
    g.closePath();
    g.fill();
  }
  g.restore();
  // Lime shards and glints along the right side.
  g.fillStyle = LIME;
  g.shadowColor = LIME;
  g.shadowBlur = R * 0.12;
  for (const [ox, oy, s] of [
    [0.75, -0.2, 0.22],
    [0.95, 0.35, 0.3],
    [0.55, 0.65, 0.16],
  ] as const) {
    const x = cx + ox * R;
    const y = cy + oy * R;
    g.beginPath();
    g.moveTo(x, y - s * R);
    g.lineTo(x + s * R * 0.35, y);
    g.lineTo(x, y + s * R * 0.9);
    g.lineTo(x - s * R * 0.25, y);
    g.closePath();
    g.fill();
  }
  g.shadowBlur = 0;
  // HUD: a dashed vertical scale and labelled leader lines.
  g.strokeStyle = 'rgba(230,240,220,0.7)';
  g.lineWidth = 1;
  g.setLineDash?.([3, 3]);
  g.beginPath();
  g.moveTo(w * 0.73, h * 0.15);
  g.lineTo(w * 0.73, h * 0.85);
  g.stroke();
  g.setLineDash?.([]);
  const lab = (x: number, y: number, tx: number, ty: number, t: string) => {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(tx, ty);
    g.stroke();
    text(g, t, tx + 3, ty, h * 0.024, 'rgba(230,240,220,0.85)', 'left');
  };
  lab(cx - R * 0.6, cy - R * 0.5, w * 0.1, h * 0.2, 'SURFACE FEATURE A1');
  lab(cx + R * 0.8, cy - R * 0.3, w * 0.75, h * 0.3, 'SURFACE FEATURE B3');
  lab(cx + R * 0.5, cy + R * 0.6, w * 0.75, h * 0.72, 'TARGET ACQUIRED');
}

/**
 * Panorama: the TRYX "X" standing in a room, drawn across the corner: two pairs of flat bars that bend in and meet at
 * a small bow tie. `cx` is where the corner falls. The SE V2 shows it in polished steel on silver.
 */
function panoramaX(g: G, w: number, h: number, cx: number, steel = false) {
  const c = steel
    ? { wall: ['#f1f3f5', '#b3b8bf', '#7d838b'], floor: 'rgba(255,255,255,0.5)', bar: ['#4d525a', '#1c1f24', '#eef1f4'], line: 'rgba(60,66,74,0.35)' }
    : { wall: ['#7ea6b5', '#456370', '#182a33'], floor: 'rgba(150,195,210,0.32)', bar: ['#3c5966', '#16262e', '#8fb7c6'], line: 'rgba(12,28,36,0.45)' };
  const x = w * cx;
  const y = h * 0.52;
  // Two walls lit from above where they meet, and the floor running out from the corner.
  const wall = g.createRadialGradient(x, h * 0.02, h * 0.05, x, h * 0.35, w * 0.62);
  wall.addColorStop(0, c.wall[0]!);
  wall.addColorStop(0.45, c.wall[1]!);
  wall.addColorStop(1, c.wall[2]!);
  g.fillStyle = wall;
  g.fillRect(0, 0, w, h);
  g.fillStyle = c.floor;
  g.beginPath();
  g.moveTo(x, h * 0.76);
  g.lineTo(w, h * 0.95);
  g.lineTo(w, h);
  g.lineTo(0, h);
  g.lineTo(0, h * 0.95);
  g.closePath();
  g.fill();
  g.strokeStyle = c.line;
  g.lineWidth = Math.max(1, h * 0.003);
  for (const [a, b, d, e] of [
    [cx - 0.21, 0.12, cx - 0.21, 0.8],
    [cx + 0.19, 0.1, cx + 0.19, 0.78],
    [0, 0.44, 0.2, 0.42],
    [cx + 0.02, 0.6, 1, 0.9],
  ] as const) {
    g.beginPath();
    g.moveTo(a * w, b * h);
    g.lineTo(d * w, e * h);
    g.stroke();
  }
  // One side's pair of bars, as a line down the middle of the band; `m` mirrors it.
  const u = h * 0.0085;
  const pair = (m: number) => {
    g.beginPath();
    g.moveTo(x - m * h * 0.68, y - h * 0.225);
    g.lineTo(x - m * h * 0.34, y - h * 0.135);
    g.quadraticCurveTo(x - m * h * 0.225, y - h * 0.1, x - m * h * 0.205, y - h * 0.03);
    g.lineTo(x - m * h * 0.205, y + h * 0.03);
    g.quadraticCurveTo(x - m * h * 0.225, y + h * 0.1, x - m * h * 0.34, y + h * 0.135);
    g.lineTo(x - m * h * 0.68, y + h * 0.225);
  };
  const tie = () => {
    g.beginPath();
    g.moveTo(x - h * 0.215, y - h * 0.055);
    g.lineTo(x + h * 0.215, y + h * 0.055);
    g.lineTo(x + h * 0.215, y - h * 0.055);
    g.lineTo(x - h * 0.215, y + h * 0.055);
    g.closePath();
  };
  g.lineJoin = 'round';
  g.lineCap = 'butt';
  // The shadow below, the thick underside, the face, and the lit upper edge.
  for (const [dx, dy, wide, colour] of [
    [2.5, 7, 9, 'rgba(0,0,0,0.18)'],
    [0.8, 1.6, 7.4, c.bar[1]!],
    [0, 0, 7, c.bar[0]!],
  ] as const) {
    g.save();
    g.translate(dx * u, dy * u);
    g.strokeStyle = g.fillStyle = colour;
    g.lineWidth = wide * u;
    for (const m of [1, -1]) {
      pair(m);
      g.stroke();
    }
    tie();
    g.fill();
    g.restore();
  }
  g.save();
  g.translate(0, -u * 3.2);
  g.strokeStyle = c.bar[2]!;
  g.lineWidth = u * 0.6;
  for (const m of [1, -1]) {
    pair(m);
    g.stroke();
  }
  g.restore();
}

/** Stage: a yellow-green zig-zag starburst tunnel on black, centred across both panels. */
function stageTunnel(g: G, w: number, h: number) {
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;
  const n = 18;
  for (let k = 12; k >= 1; k--) {
    const R = (k / 12) * Math.max(w, h) * 0.62;
    g.beginPath();
    for (let i = 0; i <= n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2 + k * 0.12;
      const rr = i % 2 ? R : R * 0.78;
      const px = cx + Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr * 0.75;
      if (i) g.lineTo(px, py);
      else g.moveTo(px, py);
    }
    g.closePath();
    g.fillStyle = k % 2 ? (k % 4 === 1 ? LIME : '#f2ff4d') : '#050505';
    g.fill();
  }
}

// ---------- Thermaltake ----------

function ttTemp(g: G, w: number, h: number) {
  space(g, w, h);
  const m = Math.min(w, h);
  text(g, 'CPU', w * 0.3, h * 0.3, m * 0.09, '#9fe8ff');
  text(g, '53°C', w * 0.3, h * 0.45, m * 0.22, '#ffffff', 'center', 700);
}

function ttTiles(g: G, w: number, h: number) {
  landscape(g, w, h);
  const m = Math.min(w, h);
  tile(g, w * 0.08, h * 0.1, w * 0.4, m * 0.3, 'CPU', '53°C', '#ffd27a');
  tile(g, w * 0.52, h * 0.1, w * 0.4, m * 0.3, 'GPU', '28°C', '#9fe8ff');
}

/** A planet with a tilted ring, for the MAGCurve's space scene. */
function ringedPlanet(g: G, x: number, y: number, r: number) {
  const ring = (front: boolean) => {
    g.save();
    g.translate(x, y);
    g.rotate(-0.35);
    g.strokeStyle = 'rgba(230,205,160,0.85)';
    g.lineWidth = r * 0.12;
    g.beginPath();
    g.ellipse(0, 0, r * 1.9, r * 0.45, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
    g.stroke();
    g.restore();
  };
  ring(false);
  const pl = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  pl.addColorStop(0, '#f0d2a0');
  pl.addColorStop(0.6, '#b0784a');
  pl.addColorStop(1, '#3a2212');
  g.fillStyle = pl;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  ring(true);
}

/** A lit ball with bands and spots: a rocky or cloudy planet. */
function globe(g: G, x: number, y: number, r: number, light: string, mid: string, night: string, seed: number, bands = false) {
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.clip();
  g.fillStyle = mid;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  const q = rng(seed);
  for (let i = 0; i < 90; i++) {
    g.fillStyle = q() < 0.5 ? light : night;
    g.globalAlpha = 0.12 + q() * 0.2;
    g.beginPath();
    const [px, py, s] = [x + (q() * 2 - 1) * r, y + (q() * 2 - 1) * r, r * (0.04 + q() * 0.16)];
    g.ellipse(px, py, bands ? s * 5 : s * 1.3, bands ? s * 0.5 : s, -0.3, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  const sh = g.createRadialGradient(x - r * 0.45, y - r * 0.45, r * 0.1, x - r * 0.2, y - r * 0.2, r * 1.35);
  sh.addColorStop(0, 'rgba(255,255,255,0.35)');
  sh.addColorStop(0.45, 'rgba(0,0,0,0)');
  sh.addColorStop(1, 'rgba(0,0,5,0.92)');
  g.fillStyle = sh;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.restore();
}

/** MAGCurve: planets over deep blue space right round the curve, with a big processor reading at the left. */
function magcurve(g: G, w: number, h: number) {
  fill(g, w, h, [
    [0, '#04060f'],
    [0.55, '#0b2352'],
    [1, '#030510'],
  ]);
  const q = rng(21);
  // The bright limb of a blue world behind everything, and its glow.
  const limb = g.createRadialGradient(w * 0.74, h * 1.15, h * 0.35, w * 0.74, h * 1.15, h * 1.02);
  limb.addColorStop(0, '#dff3ff');
  limb.addColorStop(0.55, '#5aa9ea');
  limb.addColorStop(0.8, '#1b56b4');
  limb.addColorStop(0.86, 'rgba(70,140,255,0.45)');
  limb.addColorStop(1, 'rgba(20,60,160,0)');
  g.fillStyle = limb;
  g.fillRect(0, 0, w, h);
  g.save();
  g.beginPath();
  g.arc(w * 0.74, h * 1.15, h * 0.84, 0, Math.PI * 2);
  g.clip();
  for (let i = 0; i < 120; i++) {
    g.fillStyle = i % 3 ? 'rgba(255,255,255,0.16)' : 'rgba(10,60,140,0.2)';
    g.beginPath();
    g.ellipse(w * (0.35 + q() * 0.75), h * (0.35 + q() * 0.7), h * (0.05 + q() * 0.18), h * (0.008 + q() * 0.03), -0.5, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  for (let i = 0; i < 220; i++) {
    g.fillStyle = `rgba(255,255,255,${0.2 + q() * 0.7})`;
    const s = (0.4 + q() * 1.4) * (h / 500);
    g.fillRect(q() * w, q() * h * 0.6, s, s);
  }
  globe(g, w * 0.2, h * 0.17, h * 0.12, '#c9b08a', '#7d6346', '#2c1f14', 5);
  globe(g, w * 0.41, h * 0.24, h * 0.09, '#cfd6e2', '#6f7888', '#1f242e', 6);
  globe(g, w * 0.66, h * 0.27, h * 0.15, '#f2f6ff', '#9fb6d6', '#31486c', 7, true);
  globe(g, w * 0.89, h * 0.68, h * 0.19, '#e9a06a', '#a4512c', '#3a140a', 8);
  // The ringed one, low at the left behind the reading.
  const [rx, ry, rr] = [w * 0.17, h * 0.79, h * 0.15];
  const ring = (from: number, to: number) => {
    for (const [k, a, c] of [
      [2.1, 0.1, 'rgba(236,214,160,0.85)'],
      [1.75, 0.12, 'rgba(196,164,110,0.8)'],
    ] as const) {
      g.strokeStyle = c;
      g.lineWidth = rr * a;
      g.beginPath();
      g.ellipse(rx, ry, rr * k, rr * k * 0.3, 0.32, from, to);
      g.stroke();
    }
  };
  ring(Math.PI, Math.PI * 2);
  globe(g, rx, ry, rr, '#f7e6bd', '#c9a468', '#4d3516', 9, true);
  ring(0, Math.PI);
  // The reading.
  g.fillStyle = 'rgba(4,8,18,0.62)';
  g.beginPath();
  g.roundRect?.(w * 0.14, h * 0.28, w * 0.23, h * 0.44, h * 0.03);
  g.fill();
  text(g, 'CPU', w * 0.16, h * 0.37, h * 0.085, '#ffffff', 'left', 700);
  text(g, '53', w * 0.155, h * 0.52, h * 0.22, '#ffffff', 'left', 800);
  text(g, '°C', w * 0.355, h * 0.55, h * 0.09, '#ffffff', 'right', 700);
  text(g, 'Load', w * 0.16, h * 0.665, h * 0.045, '#d5dbe6', 'left');
  text(g, '15.5%', w * 0.355, h * 0.665, h * 0.045, '#d5dbe6', 'right');
}

// ---------- Thermalright ----------

function warframe(g: G, w: number, h: number) {
  fill(g, w, h, [
    [0, '#101722'],
    [1, '#05070b'],
  ]);
  const m = Math.min(w, h);
  g.globalAlpha = 0.12;
  for (let y = m * 0.12; y < h; y += m * 0.22) for (let x = (y / (m * 0.22)) % 2 ? 0 : m * 0.15; x < w; x += m * 0.3) text(g, 'FW', x, y, m * 0.14, '#9fb3c8', 'center', 800);
  g.globalAlpha = 1;
  text(g, 'FROZEN', w / 2, h * 0.42, m * 0.2, '#ffffff', 'center', 800);
  text(g, 'WARFRAME', w / 2, h * 0.62, m * 0.15, '#cfe6ff', 'center', 800);
}

function warframePro(g: G, w: number, h: number) {
  fill(g, w, h, [
    [0, '#1d6fd6'],
    [1, '#0a2a66'],
  ]);
  const m = Math.min(w, h);
  text(g, '2026/12/18', w / 2, h * 0.14, m * 0.07, '#d9ecff');
  clock(g, w / 2, h * 0.36, m * 0.24);
  tile(g, w * 0.08, h * 0.58, w * 0.4, m * 0.3, 'CPU', '45°', '#9fe8ff');
  tile(g, w * 0.52, h * 0.58, w * 0.4, m * 0.3, 'GPU', '52°', '#ffd27a');
}

function grandVision(g: G, w: number, h: number) {
  fill(g, w, h, [
    [0, '#0b0d14'],
    [1, '#05060a'],
  ]);
  const m = Math.min(w, h);
  hexGrid(g, w, h, m * 0.07, 'rgba(90,110,140,0.28)');
  for (const [c, y, a] of [
    ['rgba(0,220,255,0.55)', 0.25, -0.35],
    ['rgba(255,60,170,0.5)', 0.72, -0.3],
  ] as const) {
    g.save();
    g.translate(w / 2, h * y);
    g.rotate(a);
    const gr = g.createLinearGradient(-w, 0, w, 0);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(0.5, c);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(-w, -m * 0.025, w * 2, m * 0.05);
    g.restore();
  }
  clock(g, w / 2, h / 2, m * 0.28);
}

function hyperVision(g: G, w: number, h: number) {
  fill(g, w, h, [
    [0, '#0c111c'],
    [1, '#04060a'],
  ]);
  const m = Math.min(w, h);
  g.strokeStyle = '#38d6ff';
  g.lineWidth = m * 0.025;
  g.shadowColor = '#38d6ff';
  g.shadowBlur = m * 0.04;
  g.beginPath();
  for (let k = 0; k <= 6; k++) {
    const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
    const px = w / 2 + Math.cos(a) * m * 0.4;
    const py = h / 2 + Math.sin(a) * m * 0.4;
    if (k) g.lineTo(px, py);
    else g.moveTo(px, py);
  }
  g.stroke();
  g.shadowBlur = 0;
  clock(g, w / 2, h * 0.47, m * 0.22);
  text(g, 'CPU 45°C', w / 2, h * 0.66, m * 0.07, '#9fe8ff');
}

/** Trofeo: clock and temperature on the left, the Earth on the right. */
function trofeo(g: G, w: number, h: number) {
  space(g, w, h);
  const R = h * 0.62;
  const ex = w * 0.78;
  const ey = h * 0.55;
  const sea = g.createRadialGradient(ex - R * 0.4, ey - R * 0.4, R * 0.1, ex, ey, R);
  sea.addColorStop(0, '#4fa3ff');
  sea.addColorStop(0.8, '#123c8c');
  sea.addColorStop(1, '#06163a');
  g.fillStyle = sea;
  g.beginPath();
  g.arc(ex, ey, R, 0, Math.PI * 2);
  g.fill();
  g.save();
  g.clip();
  const r = rng(5);
  g.fillStyle = '#3f8f4a';
  for (let i = 0; i < 7; i++) {
    g.beginPath();
    g.ellipse(ex + (r() - 0.5) * R * 1.4, ey + (r() - 0.5) * R * 1.4, R * (0.15 + r() * 0.25), R * (0.1 + r() * 0.15), r() * 3, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  clock(g, w * 0.24, h * 0.4, h * 0.34);
  text(g, '27°C', w * 0.24, h * 0.72, h * 0.16, '#9fe8ff');
}

/** Glacier One LCD: three round gauges over grey shards. */
function phanteksGauges(g: G, w: number, h: number) {
  fill(g, w, h, [[0, '#26272a'], [1, '#050506']]);
  const r = rng(23);
  for (let i = 0; i < 16; i++) {
    const x = r() * w;
    const y = r() * h;
    const a = r() * 6.3;
    const l = h * (0.35 + r() * 0.5);
    const s = g.createLinearGradient(x, y, x + l * Math.cos(a), y + l * Math.sin(a));
    const v = Math.round(60 + r() * 130);
    s.addColorStop(0, `rgba(${v},${v},${v + 3},0.75)`);
    s.addColorStop(1, 'rgba(10,10,12,0.5)');
    g.fillStyle = s;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + l * Math.cos(a), y + l * Math.sin(a));
    g.lineTo(x + l * Math.cos(a + 0.6), y + l * Math.sin(a + 0.6));
    g.fill();
  }
  const R = h * 0.18;
  for (const [at, value, unit, name, under, dark, pale] of [
    [0.245, '58', '°C', 'CPU', 'Processor', '#1693ff', '#a6d8ff'],
    [0.5, '35', '°C', 'GPU', 'Graphics card', '#5a1cf0', '#c3b2ff'],
    [0.755, '1260', '', 'FAN', 'Port #1', '#c316f5', '#ecb0ff'],
  ] as const) {
    const [x, y] = [w * at, h * 0.5];
    g.lineWidth = R * 0.22;
    for (const [from, to, ink] of [[135, 290, dark], [290, 380, pale], [380, 405, '#ff2a2a']] as const) {
      g.strokeStyle = ink;
      g.beginPath();
      g.arc(x, y, R, (from * Math.PI) / 180, (to * Math.PI) / 180);
      g.stroke();
    }
    text(g, value, x - (unit ? R * 0.12 : 0), y, R * 0.62, '#ffffff', 'center', 800);
    if (unit) text(g, unit, x + R * 0.5, y - R * 0.12, R * 0.3, '#ffffff', 'center', 700);
    text(g, name, x, y + R * 0.86, R * 0.34, '#ffffff', 'center', 700);
    text(g, under, x, y + R * 1.22, R * 0.26, '#e4e6ea', 'center', 500);
  }
}

/** HYTE THICC Q60: a yellow pixel fish with three bubbles over a soft rainbow. */
function hyteFish(g: G, w: number, h: number) {
  fill(g, w, h, [[0, '#19c8f0'], [0.45, '#5fe6c6'], [0.75, '#c8ee3c'], [1, '#f0e41c']]);
  const pink = g.createLinearGradient(0, h * 0.25, w * 0.72, h * 0.12);
  pink.addColorStop(0, 'rgba(225,20,255,1)');
  pink.addColorStop(0.45, 'rgba(230,60,255,0.85)');
  pink.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = pink;
  g.fillRect(0, 0, w, h);
  const blue = g.createLinearGradient(0, 0, 0, h * 0.35);
  blue.addColorStop(0, 'rgba(40,120,255,0.75)');
  blue.addColorStop(1, 'rgba(40,120,255,0)');
  g.fillStyle = blue;
  g.fillRect(0, 0, w, h);
  // k black, y yellow, o orange, w white.
  const FISH = [
    '........kkkkk......',
    '......kkyyyyokk....',
    'kkk..kyyyyyyyyokk..',
    'kyykkyyyyyyyyyyyyk.',
    '.kyyyyyoyyoyyywkyyk',
    '..kyyyyyyyyyyykkyyk',
    '.kyyyyoyyoyyyyyyyyk',
    'kyyokyyyyyyyyyykkk.',
    'kookk.kooyyyyook...',
    'kkk....kkyokkkk....',
    '.........kkk.......',
  ];
  const INK: Record<string, string> = { k: '#17140c', y: '#ffd21c', o: '#e39a12', w: '#ffffff' };
  const u = (w * 0.56) / 19;
  const put = (x: number, y: number, ink: string) => {
    g.fillStyle = ink;
    g.fillRect(Math.floor(x), Math.floor(y), Math.ceil(u), Math.ceil(u));
  };
  FISH.forEach((row, j) => [...row].forEach((c, i) => c !== '.' && put(w * 0.2 + i * u, h * 0.52 + j * u, INK[c]!)));
  for (const [bx, by, n] of [[0.8, 0.44, 3], [0.83, 0.5, 2], [0.74, 0.5, 3]] as const)
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i === 0 || j === 0 || i === n - 1 || j === n - 1) put(w * bx + i * u, h * by + j * u, '#17140c');
}

/** Wonder Vision: amber glass blocks and clear panes taking off from a dark, crumpled base, in a pale studio. */
function wonderCube(g: G, w: number, h: number) {
  const back = g.createRadialGradient(w * 0.35, h * 0.2, h * 0.1, w * 0.5, h * 0.5, w * 0.62);
  back.addColorStop(0, '#f4f5f6');
  back.addColorStop(0.55, '#c3c6ca');
  back.addColorStop(1, '#74787e');
  g.fillStyle = back;
  g.fillRect(0, 0, w, h);
  const flat = (y0: number, c0: string, c1: string) => {
    const gr = g.createLinearGradient(0, h * y0, 0, h);
    gr.addColorStop(0, c0);
    gr.addColorStop(1, c1);
    g.fillStyle = gr;
    g.fillRect(0, h * y0, w, h * (1 - y0));
  };
  flat(0.7, 'rgba(255,255,255,0.35)', 'rgba(90,94,100,0.55)');
  const cx = w * 0.5;
  const u = h * 0.0105;
  // The crumpled base: dark facets in a heap.
  const q = rng(17);
  g.fillStyle = '#101113';
  g.beginPath();
  g.ellipse(cx - u * 3, h * 0.86, u * 31, u * 6, 0, 0, Math.PI * 2);
  g.fill();
  for (let i = 0; i < 260; i++) {
    const a = q() * Math.PI * 2;
    const far = Math.sqrt(q());
    const [px, py] = [cx - u * 3 + Math.cos(a) * u * 31 * far, h * 0.855 + Math.sin(a) * u * 7 * far];
    const v = Math.round(10 + q() ** 3 * 120);
    const [s, lean] = [u * (1.2 + q() * 2.4), q() * 3];
    g.fillStyle = `rgb(${v},${v},${v + 3})`;
    g.beginPath();
    g.moveTo(px + Math.cos(lean) * s, py + Math.sin(lean) * s * 0.7);
    g.lineTo(px + Math.cos(lean + 2.2) * s, py + Math.sin(lean + 2.2) * s * 0.7);
    g.lineTo(px + Math.cos(lean + 4) * s, py + Math.sin(lean + 4) * s * 0.7);
    g.closePath();
    g.fill();
  }
  const shape = (pts: [number, number][], paint: string | CanvasGradient) => {
    g.fillStyle = paint;
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fill();
  };
  // A block seen from its upper left: the front, the top and the right side, amber lit from within.
  const block = (x: number, y: number, bw: number, bh: number, d: number) => {
    const [dx, dy] = [d * 0.75, -d * 0.42];
    const front = g.createLinearGradient(x, y, x + bw * 0.4, y + bh);
    front.addColorStop(0, '#ffc766');
    front.addColorStop(0.45, '#ef9420');
    front.addColorStop(1, '#a84f05');
    const top = g.createLinearGradient(x, y + dy, x + bw, y);
    top.addColorStop(0, '#ffe3a6');
    top.addColorStop(1, '#f5a93a');
    const side = g.createLinearGradient(x + bw, y, x + bw + dx, y + bh);
    side.addColorStop(0, '#c4690d');
    side.addColorStop(1, '#6b2e03');
    shape([[x, y], [x + bw, y], [x + bw, y + bh], [x, y + bh]], front);
    shape([[x, y], [x + dx, y + dy], [x + bw + dx, y + dy], [x + bw, y]], top);
    shape([[x + bw, y], [x + bw + dx, y + dy], [x + bw + dx, y + bh + dy], [x + bw, y + bh]], side);
    g.fillStyle = 'rgba(255,240,205,0.3)';
    g.fillRect(x + bw * 0.12, y + bh * 0.14, bw * 0.55, bh * 0.2);
    g.strokeStyle = 'rgba(255,238,200,0.75)';
    g.lineWidth = Math.max(1, u * 0.35);
    g.strokeRect(x, y, bw, bh);
  };
  block(cx - u * 27, h * 0.27, u * 16, u * 40, u * 9);
  block(cx - u * 5, h * 0.25, u * 14, u * 15, u * 9);
  block(cx + u * 12, h * 0.62, u * 13, u * 15, u * 9);
  block(cx - u * 13, h * 0.62, u * 18, u * 17, u * 10);
  block(cx - u * 12, h * 0.4, u * 34, u * 17, u * 13);
  // Clear panes hanging round them.
  for (const [x, y, pw, ph, lean] of [
    [-42, 26, 17, 27, 5],
    [-30, 9, 19, 11, -3],
    [-6, 6, 25, 8, 9],
    [29, 28, 14, 17, -4],
    [21, 55, 15, 30, -3],
    [-40, 62, 16, 16, 4],
  ] as const) {
    const [px, py] = [cx + x * u, (y / 100) * h];
    const pts: [number, number][] = [[px, py], [px + pw * u, py + lean * u], [px + pw * u, py + (lean + ph) * u], [px, py + ph * u]];
    shape(pts, 'rgba(255,255,255,0.26)');
    g.strokeStyle = 'rgba(255,255,255,0.9)';
    g.lineWidth = Math.max(1, u * 0.45);
    g.stroke();
  }
}

function coreMatrix(g: G, w: number, h: number) {
  fill(g, w, h, [
    [0, '#161616'],
    [1, '#060606'],
  ]);
  const m = Math.min(w, h);
  text(g, 'CPU', w * 0.08, h * 0.25, m * 0.14, '#d9b45a', 'left');
  text(g, '45°C', w * 0.08, h * 0.52, m * 0.3, '#ffffff', 'left', 700);
  g.fillStyle = '#2a2a2a';
  g.fillRect(w * 0.08, h * 0.76, w * 0.84, m * 0.06);
  g.fillStyle = '#d9b45a';
  g.fillRect(w * 0.08, h * 0.76, w * 0.84 * 0.45, m * 0.06);
}

// ---------- Lian Li ----------

function galahad(g: G, w: number, h: number) {
  const m = Math.min(w, h);
  const cg = g.createConicGradient?.(0, w / 2, h / 2);
  if (cg) {
    ['#ff3d7f', '#ffb13d', '#e9ff3d', '#3dffb0', '#3db4ff', '#9a3dff', '#ff3d7f'].forEach((c, i, a) => cg.addColorStop(i / (a.length - 1), c));
    g.fillStyle = cg;
  } else g.fillStyle = '#6a3dff';
  g.fillRect(0, 0, w, h);
  const dim = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, m * 0.6);
  dim.addColorStop(0, 'rgba(0,0,0,0.75)');
  dim.addColorStop(1, 'rgba(0,0,0,0.2)');
  g.fillStyle = dim;
  g.fillRect(0, 0, w, h);
  text(g, 'CPU', w / 2, h * 0.36, m * 0.1, '#ffffff');
  text(g, '58°C', w / 2, h * 0.54, m * 0.26, '#ffffff', 'center', 700);
}

/** NZXT's cyan to violet sweep, left to right. */
function sweep(g: G, w: number) {
  const s = g.createLinearGradient(w * 0.15, 0, w * 0.85, 0);
  s.addColorStop(0, '#22d9ff');
  s.addColorStop(1, '#8a35ff');
  return s;
}

function kraken(g: G, w: number, h: number) {
  const m = Math.min(w, h);
  g.fillStyle = '#0a0a0c';
  g.fillRect(0, 0, w, h);
  g.lineCap = 'round';
  g.lineWidth = m * 0.1;
  // The arc runs clockwise from the upper left; the rest of its track is a dim violet.
  g.strokeStyle = 'rgba(138,53,120,0.35)';
  g.beginPath();
  g.arc(w * 0.5, h * 0.5, m * 0.43, 0, Math.PI * 0.65);
  g.stroke();
  g.strokeStyle = sweep(g, w);
  g.beginPath();
  g.arc(w * 0.5, h * 0.5, m * 0.43, -Math.PI * 0.65, 0);
  g.stroke();
  text(g, 'NZXT', w * 0.1, h * 0.27, m * 0.12, '#ffffff', 'left', 800);
  text(g, '32°', w * 0.08, h * 0.5, m * 0.36, '#ffffff', 'left', 800);
  text(g, 'Liquid', w * 0.1, h * 0.73, m * 0.14, '#ffffff', 'left', 600);
}

function krakenElite(g: G, w: number, h: number) {
  const m = Math.min(w, h);
  fill(g, w, h, [
    [0, '#202024'],
    [1, '#060607'],
  ]);
  g.lineCap = 'round';
  g.lineWidth = m * 0.022;
  g.strokeStyle = sweep(g, w);
  for (const [a, b] of [[0.78, 1.1], [1.26, 2.22]] as const) {
    g.beginPath();
    g.arc(w / 2, h / 2, m * 0.45, Math.PI * a, Math.PI * b);
    g.stroke();
  }
  g.fillStyle = '#3ff0e0';
  g.beginPath();
  g.arc(w / 2 + m * 0.45 * Math.cos(Math.PI * 1.18), h / 2 + m * 0.45 * Math.sin(Math.PI * 1.18), m * 0.03, 0, Math.PI * 2);
  g.fill();
  text(g, 'NZXT', w * 0.5, h * 0.22, m * 0.075, '#ffffff', 'center', 800);
  text(g, '32', w * 0.38, h * 0.49, m * 0.27, '#ffffff', 'center', 800);
  text(g, '°', w * 0.58, h * 0.47, m * 0.17, '#ffffff', 'center', 700);
  text(g, 'GPU', w * 0.38, h * 0.66, m * 0.07, '#ffffff');
  g.fillStyle = 'rgba(255,255,255,0.5)';
  g.fillRect(w * 0.645, h * 0.38, m * 0.005, h * 0.3);
  text(g, '34°', w * 0.76, h * 0.43, m * 0.11, '#ffffff', 'center', 700);
  text(g, 'CPU', w * 0.74, h * 0.5, m * 0.045, '#ffffff');
  text(g, '29°', w * 0.76, h * 0.6, m * 0.11, '#ffffff', 'center', 700);
  text(g, 'Liquid', w * 0.75, h * 0.67, m * 0.045, '#ffffff');
}

function hs2c(g: G, w: number, h: number) {
  fill(g, w, h, [
    [0, '#0d1020'],
    [1, '#04050a'],
  ]);
  const m = Math.min(w, h);
  text(g, 'CPU', w / 2, h * 0.28, m * 0.1, '#8fd3ff');
  text(g, '23°', w / 2, h * 0.45, m * 0.26, '#ffffff', 'center', 700);
  text(g, 'PUMP', w / 2, h * 0.64, m * 0.08, '#8fd3ff');
  text(g, '2000', w / 2, h * 0.76, m * 0.12, '#ffffff');
}

function hs2s(g: G, w: number, h: number) {
  fill(g, w, h, [
    [0, '#16113a'],
    [1, '#05040f'],
  ]);
  const m = Math.min(w, h);
  text(g, 'WATER', w / 2, h * 0.2, m * 0.08, '#b7a8ff');
  text(g, '24°C', w / 2, h * 0.36, m * 0.2, '#ffffff', 'center', 700);
  text(g, 'PUMP', w / 2, h * 0.6, m * 0.08, '#b7a8ff');
  text(g, '2000 RPM', w / 2, h * 0.74, m * 0.13, '#ffffff', 'center', 700);
}

/** The first HydroShift LCD: load dials for CPU and GPU with their temperatures over the edge of the Earth. */
function hs1(g: G, w: number, h: number) {
  fill(g, w, h, [
    [0, '#0a1a33'],
    [1, '#04101f'],
  ]);
  const m = Math.min(w, h);
  g.fillStyle = '#2f7fd0';
  g.beginPath();
  g.arc(w * 0.72, h * 1.36, m * 0.6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#07182c';
  g.beginPath();
  g.arc(w * 0.74, h * 1.39, m * 0.6, 0, Math.PI * 2);
  g.fill();
  for (const [x, y, n, t, c] of [
    [0.28, 0.3, '9%', 'CPU LOAD', '#f08a3c'],
    [0.74, 0.44, '3%', 'GPU LOAD', '#5ec8ff'],
  ] as const) {
    g.strokeStyle = c;
    g.lineWidth = m * 0.025;
    g.beginPath();
    g.arc(w * x, h * y, m * 0.19, Math.PI * 0.75, Math.PI * 2.1);
    g.stroke();
    text(g, n, w * x, h * y - m * 0.02, m * 0.14, '#ffffff', 'center', 700);
    text(g, t, w * x, h * y + m * 0.1, m * 0.045, '#dfe9f5');
  }
  text(g, 'CPU 63°C', w * 0.27, h * 0.68, m * 0.07, '#ffd23c', 'center', 700);
  text(g, 'GPU 48°C', w * 0.27, h * 0.79, m * 0.07, '#4fe0c0', 'center', 700);
}

/** HydroShift II OLED: a white-on-black instrument page: the time between circuit lines, load and temperatures, and a gauge round the corner. */
function hs2oled(g: G, w: number, h: number) {
  g.fillStyle = '#020204';
  g.fillRect(0, 0, w, h);
  const lw = Math.max(1, h * 0.006);
  const line = (pts: [number, number][], c = '#e8ecf2', t = lw) => {
    g.strokeStyle = c;
    g.lineWidth = t;
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h)));
    g.stroke();
  };
  // Circuit lines above and below the time.
  for (let i = 0; i < 4; i++) {
    const d = i * 0.028;
    const c = i % 2 ? '#7f8794' : '#e8ecf2';
    for (const m of [1, -1]) {
      const y = (v: number) => (m > 0 ? v : 1 - v);
      line([[0.03, y(0.1 + d)], [0.08 + d * 0.6, y(0.1 + d)], [0.12 + d * 0.6, y(0.2 + d)], [0.24 - d, y(0.2 + d)], [0.27 - d, y(0.27 + d * 0.6)]], c);
      g.fillStyle = c;
      g.beginPath();
      g.arc((0.27 - d) * w, y(0.27 + d * 0.6) * h, lw * 2.2, 0, Math.PI * 2);
      g.fill();
    }
  }
  text(g, '12:00', w * 0.17, h * 0.47, h * 0.17, '#ffffff', 'center', 800);
  text(g, 'OUT OF THE ORDINARY', w * 0.17, h * 0.585, h * 0.042, '#c9cfd8', 'center', 700);
  // Panels with cut corners.
  const panel = (x: number, y: number, pw: number, ph: number) => {
    const [cx, cy] = [0.012, 0.012 * (w / h)];
    line([[x + cx, y], [x + pw, y], [x + pw, y + ph - cy], [x + pw - cx, y + ph], [x, y + ph], [x, y + cy], [x + cx, y]]);
    line([[x + pw * 0.3, y + 0.012], [x + pw * 0.7, y + 0.012]], '#8b93a0', lw * 2);
  };
  panel(0.33, 0.08, 0.25, 0.37);
  text(g, 'CPU USAGE', w * 0.455, h * 0.155, h * 0.05, '#c9cfd8', 'center', 700);
  text(g, '87%', w * 0.455, h * 0.31, h * 0.2, '#ffffff', 'center', 800);
  for (const [x, l, v] of [
    [0.33, 'CPU TEMP', '55°'],
    [0.46, 'GPU TEMP', '55°'],
  ] as const) {
    panel(x, 0.5, 0.12, 0.23);
    text(g, l, w * (x + 0.06), h * 0.555, h * 0.036, '#c9cfd8', 'center', 700);
    text(g, v, w * (x + 0.062), h * 0.65, h * 0.11, '#ffffff', 'center', 800);
  }
  text(g, 'CPU CLOCK RATE', w * 0.33, h * 0.79, h * 0.036, '#c9cfd8', 'left', 700);
  for (let i = 0; i < 18; i++) {
    g.fillStyle = i < 12 ? '#f2f5f9' : '#333842';
    g.fillRect(w * (0.33 + i * 0.0139), h * 0.83, w * 0.01, h * 0.07);
  }
  // Round the corner: a ring of ticks with a coloured sweep.
  const [gx, gy, gr] = [w * 0.81, h * 0.44, h * 0.3];
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    g.strokeStyle = i < 39 ? `hsl(${190 + i * 3},90%,62%)` : '#353a44';
    g.lineWidth = lw * 1.8;
    g.beginPath();
    g.moveTo(gx + Math.cos(a) * gr * 0.84, gy + Math.sin(a) * gr * 0.84);
    g.lineTo(gx + Math.cos(a) * gr, gy + Math.sin(a) * gr);
    g.stroke();
  }
  g.strokeStyle = '#8b93a0';
  g.lineWidth = lw;
  g.beginPath();
  g.arc(gx, gy, gr * 0.74, 0, Math.PI * 2);
  g.stroke();
  text(g, 'GPU', gx, gy - gr * 0.36, h * 0.055, '#c9cfd8', 'center', 700);
  text(g, '65%', gx, gy + gr * 0.05, h * 0.16, '#ffffff', 'center', 800);
  text(g, 'PUMP 776 RPM', gx, h * 0.87, h * 0.05, '#c9cfd8', 'center', 700);
}

/** Cooler Master Atmos II LCD: processor and graphics load inside a ring of fine ticks. */
function atmosLoad(g: G, w: number, h: number) {
  const m = Math.min(w, h);
  g.fillStyle = '#0a0b0d';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    // Teal on the left through blue to violet on the right.
    const t = (1 + Math.sin(a)) / 2;
    g.strokeStyle = `rgb(${Math.round(40 + 90 * t)}, ${Math.round(200 - 140 * t)}, ${Math.round(205 + 20 * t)})`;
    g.lineWidth = m * 0.009;
    g.beginPath();
    g.moveTo(w / 2 + m * 0.4 * Math.sin(a), h / 2 - m * 0.4 * Math.cos(a));
    g.lineTo(w / 2 + m * 0.45 * Math.sin(a), h / 2 - m * 0.45 * Math.cos(a));
    g.stroke();
  }
  g.save();
  g.translate(w / 2, h * 0.25);
  coolerMaster(m * 0.15, '#e8e9eb')(g);
  g.restore();
  for (const [name, load, y, ink] of [['CPU', 90, 0.46, '#35e0d8'], ['GPU', 35, 0.66, '#8a4dff']] as const) {
    text(g, name, w * 0.26, h * y, m * 0.06, '#ffffff', 'left', 600);
    text(g, String(load), w * 0.62, h * y, m * 0.14, '#ffffff', 'right', 700);
    text(g, '%', w * 0.68, h * y, m * 0.07, '#ffffff', 'left', 600);
    g.fillStyle = '#4b4d52';
    g.fillRect(w * 0.26, h * (y + 0.075), w * 0.48, m * 0.018);
    g.fillStyle = ink;
    g.fillRect(w * 0.26, h * (y + 0.075), (w * 0.48 * load) / 100, m * 0.018);
  }
}

/** DeepCool MYSTIQUE: the CPU temperature over a round patch of fine teal squares, three smaller readings below. */
/** Light Loop IO LCD: the name, the coolant temperature and "Liquid", white on black. */
function beQuietLiquid(g: G, w: number, h: number) {
  g.fillStyle = '#060607';
  g.fillRect(0, 0, w, h);
  text(g, 'be quiet!', w / 2, h * 0.245, w * 0.1, '#f2f3f5', 'center', 800);
  text(g, '38', w * 0.47, h * 0.5, w * 0.38, '#f2f3f5', 'center', 800);
  text(g, '°', w * 0.765, h * 0.46, w * 0.26, '#f2f3f5', 'center', 700);
  text(g, 'Liquid', w / 2, h * 0.755, w * 0.1, '#b9bbbf', 'center', 500);
}

function mystiqueTemp(g: G, w: number, h: number) {
  g.fillStyle = '#050607';
  g.fillRect(0, 0, w, h);
  const [cx, cy, r, s] = [w * 0.52, h * 0.4, w * 0.4, w / 34];
  for (let x = cx - r; x < cx + r; x += s)
    for (let y = cy - r; y < cy + r; y += s) {
      const d = Math.hypot(x + s / 2 - cx, y + s / 2 - cy) / r;
      if (d > 1) continue;
      g.fillStyle = `rgba(60,150,150,${(0.34 * (1 - d * d)).toFixed(3)})`;
      g.fillRect(x, y, s * 0.78, s * 0.78);
    }
  text(g, 'CPU TEMPERATURE', w / 2, h * 0.25, w * 0.062, '#6fe3e0', 'center', 500);
  text(g, '68', w / 2, h * 0.43, w * 0.36, '#ffffff', 'center', 600);
  text(g, '°C', w * 0.76, h * 0.355, w * 0.075, '#ffffff', 'center', 400);
  for (const [v, u, x] of [['2.22', 'GHz', 0.21], ['32', '%', 0.5], ['21', '%', 0.79]] as const) {
    text(g, v, w * x, h * 0.78, w * 0.095, '#6fe3e0', 'center', 500);
    g.strokeStyle = '#6fe3e0';
    g.lineWidth = w * 0.01;
    g.strokeRect(w * (x - 0.07), h * 0.838, w * 0.045, w * 0.045);
    text(g, u, w * (x + 0.05), h * 0.857, w * 0.045, '#6fe3e0', 'center', 500);
  }
}

/** DeepCool LM: power on the left, clock and temperature on the right, parted by a thin line. */
function lmPower(g: G, w: number, h: number) {
  g.fillStyle = '#070809';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,0.05)';
  g.lineWidth = 1;
  for (let i = 1; i < 32; i++) {
    g.beginPath();
    g.moveTo((i / 32) * w, 0);
    g.lineTo((i / 32) * w, h);
    if (i < 24) {
      g.moveTo(0, (i / 24) * h);
      g.lineTo(w, (i / 24) * h);
    }
    g.stroke();
  }
  g.strokeStyle = '#9a9ea5';
  g.lineWidth = w * 0.005;
  for (const p of [[[0.12, 0.2], [0.55, 0.2], [0.58, 0.24], [0.58, 0.46], [0.93, 0.46], [0.93, 0.2]], [[0.93, 0.52], [0.62, 0.52], [0.62, 0.84], [0.6, 0.88], [0.12, 0.88]]]) {
    g.beginPath();
    p.forEach(([x, y]) => g.lineTo(x! * w, y! * h));
    g.stroke();
  }
  for (let i = 0; i < 4; i++) {
    g.fillStyle = i < 1 ? '#2f4a50' : '#59d7ea';
    g.fillRect(w * 0.535, h * (0.27 + i * 0.05), w * 0.028, h * 0.035);
  }
  for (const [v, u, name, x, y, s] of [['123', 'W', 'CPU Power', 0.13, 0.52, 0.2], ['5.4', 'GHz', 'CPU FREQ', 0.64, 0.29, 0.105], ['55', '°C', 'CPU TEMP', 0.66, 0.66, 0.105]] as const) {
    text(g, v, w * x, h * y, w * s, '#ffffff', 'left', 600);
    const right = w * x + g.measureText(v).width;
    text(g, u, right + w * 0.02, h * y + w * s * 0.24, w * s * 0.36, '#ffffff', 'left', 500);
    g.fillStyle = '#59d7ea';
    g.fillRect(w * x, h * y + w * s * 0.62, w * 0.032, w * 0.032);
    text(g, name, w * (x + 0.045), h * y + w * s * 0.62 + w * 0.016, w * 0.035, '#c9ccd2', 'left', 500);
  }
}

/** ROG Strix LC III LCD: the CPU temperature over a dark globe with fine lines of latitude and longitude. */
function strixTemp(g: G, w: number, h: number) {
  const m = Math.min(w, h);
  g.fillStyle = '#0d1016';
  g.fillRect(0, 0, w, h);
  const [cx, cy, r] = [w / 2, h * 0.46, m * 0.34];
  g.fillStyle = '#2a3346';
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(140,165,210,0.45)';
  g.lineWidth = m * 0.004;
  for (let i = -3; i <= 3; i++) {
    const y = (i / 4) * r;
    const half = Math.sqrt(r * r - y * y);
    g.beginPath();
    g.moveTo(cx - half, cy + y);
    g.lineTo(cx + half, cy + y);
    g.stroke();
    g.beginPath();
    g.ellipse(cx, cy, Math.abs(Math.sin((i * Math.PI) / 8)) * r, r, 0, 0, Math.PI * 2);
    g.stroke();
  }
  text(g, 'CPU', w / 2, h * 0.34, m * 0.11, '#7cc0f5', 'center', 700);
  text(g, '56.0', w * 0.46, h * 0.52, m * 0.22, '#ffffff', 'center', 800);
  text(g, '°C', w * 0.78, h * 0.55, m * 0.1, '#ffffff', 'center', 700);
}

/** Corsair TITAN II LCD: a tall page with the coolant temperature and a line graph, four dials and a clock. */
function titanPage(g: G, w: number, h: number) {
  fill(g, w, h, [[0, '#15161c'], [0.5, '#191722'], [1, '#12151b']]);
  const r = rng(12);
  g.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    // Short slanted dashes in dim blue and pink behind everything.
    const [x, y, l] = [r() * w, r() * h, w * (0.04 + r() * 0.1)];
    g.strokeStyle = i % 2 ? 'rgba(210,50,110,0.28)' : 'rgba(60,170,190,0.24)';
    g.lineWidth = w * 0.012;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + l, y - l * 0.6);
    g.stroke();
  }
  text(g, 'COOLANT', w * 0.07, h * 0.055, w * 0.045, '#e8ecf2', 'left', 600);
  text(g, '42.6', w * 0.06, h * 0.13, w * 0.15, '#ffffff', 'left', 800);
  text(g, '°C', w * 0.415, h * 0.142, w * 0.05, '#ffffff', 'left', 600);
  g.strokeStyle = '#4fc3cf';
  g.lineWidth = w * 0.008;
  g.beginPath();
  const line = [0, 0.02, 0.01, 0.07, 0.02, 0.015, 0.06, 0.01, 0.02, 0.01, 0.015, 0.075, 0.02, 0.05];
  line.forEach((v, i) => g.lineTo(w * (0.5 + (i / (line.length - 1)) * 0.46), h * (0.205 - v)));
  g.stroke();
  const dial = (x: number, y: number, v: string, unit: string, name: string, part: number, col: string) => {
    for (const [to, c] of [[1, 'rgba(255,255,255,0.25)'], [part, col]] as const) {
      g.strokeStyle = c;
      g.lineWidth = w * 0.028;
      g.beginPath();
      g.arc(w * x, h * y, w * 0.155, Math.PI * 0.8, Math.PI * (0.8 + 1.4 * to));
      g.stroke();
    }
    text(g, unit, w * x, h * y - w * 0.085, w * 0.045, '#ffffff');
    text(g, v, w * x, h * y, w * 0.115, '#ffffff', 'center', 800);
    text(g, name, w * x, h * y + w * 0.125, w * 0.045, '#ffffff');
  };
  dial(0.28, 0.385, '42.6', '°C', 'CPU Temp', 0.3, '#ff5fb0');
  dial(0.72, 0.385, '81', '%', 'CPU Load', 0.81, '#ff5fb0');
  dial(0.28, 0.63, '58.4', '°C', 'GPU Temp', 0.6, '#57d6e6');
  dial(0.72, 0.63, '73', '%', 'GPU Load', 0.6, '#57d6e6');
  ['10', '22', '01'].forEach((t, i) => {
    const x = w * (0.24 + i * 0.26);
    g.fillStyle = '#4fd3e4';
    g.fillRect(x - w * 0.115, h * 0.825, w * 0.23, h * 0.118);
    g.fillStyle = '#12151b';
    g.fillRect(x - w * 0.003, h * 0.825, w * 0.006, h * 0.118);
    text(g, t[0]!, x - w * 0.058, h * 0.886, w * 0.16, '#12151b', 'center', 700);
    text(g, t[1]!, x + w * 0.058, h * 0.886, w * 0.16, '#12151b', 'center', 700);
  });
}

/** ROG Ryujin III: the ROG eye in chrome over clouds of violet, pink and blue. */
function ryujinEye(g: G, w: number, h: number) {
  fill(g, w, h, [[0, '#0b0a2e'], [1, '#160a3c']]);
  const r = rng(31);
  const tint = ['120,40,220', '230,50,140', '50,70,230', '255,110,150'];
  for (let i = 0; i < 90; i++) {
    // Thicker towards the edges, so the eye stands on the dark middle.
    const a = r() * Math.PI * 2;
    const d = 0.3 + r() * 0.35;
    const [x, y, s] = [w * (0.5 + Math.cos(a) * d), h * (0.5 + Math.sin(a) * d), h * (0.05 + r() * 0.16)];
    const c = g.createRadialGradient(x, y, 0, x, y, s);
    c.addColorStop(0, `rgba(${tint[i % 4]},0.5)`);
    c.addColorStop(1, `rgba(${tint[i % 4]},0)`);
    g.fillStyle = c;
    g.fillRect(x - s, y - s, s * 2, s * 2);
  }
  const u = w * 0.7;
  const c = g.createLinearGradient(3, 5, 21, 19);
  for (const [at, col] of [[0, '#5a8cff'], [0.35, '#f4f1ff'], [0.55, '#8d7be8'], [0.75, '#ffffff'], [1, '#c070e0']] as const) c.addColorStop(at, col);
  g.translate(w / 2, h / 2);
  // Tests have no Path2D.
  if (typeof Path2D !== 'undefined') iconMark(ROG, u, c)(g);
}

/** ID-COOLING SPACE: the CPU's clock inside a rainbow ring, the series' name on top. */
function spaceClock(g: G, w: number, h: number) {
  fill(g, w, h, [[0, '#07080a'], [1, '#0c0e11']]);
  for (let i = 0; i < 180; i++) {
    g.strokeStyle = `hsl(${(i * 2 + 300) % 360},95%,56%)`;
    g.lineWidth = w * 0.085;
    g.beginPath();
    g.arc(w / 2, h / 2, w * 0.455, (i / 180) * Math.PI * 2, ((i + 1.4) / 180) * Math.PI * 2);
    g.stroke();
  }
  text(g, 'SPACE', w * 0.5, h * 0.24, w * 0.075, '#ffffff', 'center', 800);
  text(g, 'CPU', w * 0.31, h * 0.37, w * 0.07, '#ffffff');
  text(g, 'MHz', w * 0.68, h * 0.37, w * 0.07, '#ffffff');
  text(g, '5087', w * 0.5, h * 0.54, w * 0.25, '#ffffff', 'center', 600);
  for (let i = 0; i < 9; i++) {
    g.fillStyle = `hsl(${i * 34},90%,58%)`;
    g.beginPath();
    g.arc(w * (0.34 + i * 0.04), h * 0.74, w * 0.011, 0, Math.PI * 2);
    g.fill();
  }
}

/** MSI: the MPG emblem in poured metal, pink at the top to violet at the bottom, on a dark disc. */
function msiEmblem(g: G, w: number, h: number) {
  const c = g.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w * 0.5);
  c.addColorStop(0, '#1c0f19');
  c.addColorStop(1, '#070506');
  g.fillStyle = c;
  g.fillRect(0, 0, w, h);
  const u = (w * 0.68) / 1000;
  g.translate(w * 0.5 - 500 * u, h * 0.5 - 500 * u);
  g.scale(u, u);
  const strokes: [number, number][][] = [
    [[47, 470], [50, 418], [620, 84], [675, 110]], [[0, 540], [415, 298], [415, 525], [355, 562], [355, 400], [0, 602]],
    [[462, 268], [521, 236], [521, 402], [927, 168], [927, 236], [462, 502]], [[226, 665], [768, 350], [768, 558], [462, 734], [462, 665], [704, 523], [704, 450], [415, 612], [415, 1000], [355, 1000], [355, 655], [226, 732]],
  ];
  g.beginPath();
  for (const p of strokes) {
    p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  }
  // The broken ring round them.
  for (const [a, b] of [[187, 286], [-23, 90], [134, 165]] as const) {
    const [p, q] = [(a * Math.PI) / 180, (b * Math.PI) / 180];
    g.moveTo(465 + 420 * Math.cos(p), 473 + 420 * Math.sin(p));
    g.arc(465, 473, 420, p, q);
    g.arc(465, 473, 362, q, p, true);
    g.closePath();
  }
  const m = g.createLinearGradient(420, 0, 300, 1000);
  for (const [at, col] of [[0, '#d6156f'], [0.3, '#cf3f92'], [0.55, '#b45fb4'], [0.8, '#7a4fb0'], [1, '#4c3b9c']] as const) m.addColorStop(at, col);
  g.fillStyle = m;
  g.fill();
  g.clip();
  // Bright streaks along the strokes, as on polished metal.
  const r = rng(22);
  for (let i = 0; i < 46; i++) {
    const [x, y, l] = [r() * 1000, r() * 1000, 60 + r() * 190];
    g.strokeStyle = `rgba(255,${200 + Math.floor(r() * 55)},255,${0.25 + r() * 0.45})`;
    g.lineWidth = 3 + r() * 9;
    g.beginPath();
    g.moveTo(x, y);
    g.bezierCurveTo(x + l * 0.3, y - l * 0.05, x + l * 0.6, y - l * 0.45, x + l, y - l * 0.52);
    g.stroke();
  }
}

/** Corsair: the CPU temperature inside rings of fine teal, blue and violet lines. */
function corsairTemp(g: G, w: number, h: number) {
  const m = Math.min(w, h);
  g.fillStyle = '#101114';
  g.fillRect(0, 0, w, h);
  const c = g.createLinearGradient(w * 0.1, h * 0.1, w * 0.9, h * 0.9);
  c.addColorStop(0, 'rgba(30,60,130,0.75)');
  c.addColorStop(0.5, 'rgba(24,100,110,0.75)');
  c.addColorStop(1, 'rgba(60,40,140,0.75)');
  g.strokeStyle = c;
  g.lineWidth = m * 0.16;
  g.beginPath();
  g.arc(w / 2, h / 2, m * 0.415, 0, Math.PI * 2);
  g.stroke();
  g.lineWidth = m * 0.008;
  for (let i = 0; i < 6; i++) {
    const ring = g.createLinearGradient(w * (i % 2 ? 0.9 : 0.1), 0, w * (i % 2 ? 0.1 : 0.9), h);
    ring.addColorStop(0, '#7f6cf0');
    ring.addColorStop(0.45, '#58b8f4');
    ring.addColorStop(1, '#36d8c4');
    g.strokeStyle = ring;
    g.beginPath();
    g.arc(w / 2, h / 2, m * (0.485 - i * 0.026), 0, Math.PI * 2);
    g.stroke();
  }
  text(g, 'CPU TEMP', w / 2, h * 0.27, m * 0.075, '#7fb0ff', 'center', 600);
  text(g, '42', w / 2, h * 0.51, m * 0.42, '#d5e8ff', 'center', 500);
  g.strokeStyle = '#4f82d8';
  g.lineWidth = m * 0.006;
  g.strokeRect(w / 2 - m * 0.065, h * 0.755, m * 0.13, m * 0.08);
  text(g, '°C', w / 2, h * 0.797, m * 0.055, '#ffffff', 'center', 600);
}

const ART: Record<PumpLookId, (g: G, w: number, h: number) => void> = {
  holo: holoRock,
  // The Panorama's corner falls a little past the middle: the screen runs to the back edge of the face towards the glass.
  panorama: (g, w, h) => panoramaX(g, w, h, 0.48),
  'panorama-se': (g, w, h) => panoramaX(g, w, h, 0.54),
  'panorama-se-v2': (g, w, h) => panoramaX(g, w, h, 0.54, true),
  stage: stageTunnel,
  magfloe: ttTemp,
  magcurve,
  'th-v3': ttTiles,
  'lb-ultra': ttTiles,
  warframe,
  'warframe-pro': warframePro,
  'grand-vision': grandVision,
  'hyper-vision': hyperVision,
  trofeo,
  'wonder-vision': wonderCube,
  'core-matrix': coreMatrix,
  'galahad-lcd': galahad,
  'hs2-lcd-c': hs2c,
  'hs2-lcd-s': hs2s,
  'hs-lcd': hs1,
  'light-loop-lcd': beQuietLiquid,
  'hs2-oled': hs2oled,
  kraken,
  'kraken-elite': krakenElite,
  'titan-lcd': corsairTemp,
  'titan-ii-lcd': titanPage,
  'nautilus-lcd': corsairTemp,
  'atmos-lcd': atmosLoad,
  'strix-lcd': strixTemp,
  'ryujin-iii': ryujinEye,
  'ryujin-iii-x': ryujinEye,
  'msi-p22': msiEmblem,
  'msi-p13': msiEmblem,
  'id-space': spaceClock,
  mystique: mystiqueTemp,
  'deepcool-lm': lmPower,
  'glacier-one-lcd': phanteksGauges,
  'hyte-q60': hyteFish,
};

/** Paint the cooler's own default screen onto a w × h canvas context. */
export function paintStock(g: G, w: number, h: number, look: PumpLookId) {
  g.save();
  ART[look](g, w, h);
  g.restore();
}

/** What each default screen shows, in words for an image model. */
export const STOCK_WORDS: Record<PumpLookId, string> = {
  holo: 'a floating grey rock with lime green highlights and small sci-fi labels',
  panorama: 'the TRYX "X" standing in a dim teal room, across the curved corner',
  'panorama-se': 'the TRYX "X" standing in a dim teal room, across the curved corner',
  'panorama-se-v2': 'the TRYX "X" in steel on silver, across the curved corner',
  stage: 'a yellow-green zig-zag starburst tunnel on black, continued across both screens',
  magfloe: 'the CPU temperature "53°C" over a space picture',
  magcurve: 'planets over a blue world, with CPU 53°C and its load in a panel on the left',
  'th-v3': 'two tiles, CPU 53°C and GPU 28°C, over a mountain landscape',
  'lb-ultra': 'two tiles, CPU 53°C and GPU 28°C, over a mountain landscape',
  warframe: 'the words "FROZEN WARFRAME" in white over a dark FW pattern',
  'warframe-pro': 'the date, a clock and CPU and GPU temperatures on blue',
  'grand-vision': 'a clock reading 10:07 over a dark hexagon pattern with cyan and pink streaks',
  'hyper-vision': 'a clock inside a glowing cyan hexagon',
  trofeo: 'a clock and "27°C" on the left and the Earth on the right',
  'wonder-vision': 'amber glass blocks and clear panes over a dark, crumpled base',
  'core-matrix': 'the CPU temperature in white with a gold bar',
  'galahad-lcd': 'the CPU temperature "58°C" over a colour swirl',
  'hs2-lcd-c': 'the CPU temperature and pump speed',
  'hs-lcd': 'the CPU and GPU load on round dials with their temperatures, over the Earth',
  'light-loop-lcd': 'the coolant temperature "38°" in white on black under the be quiet! name',
  'hs2-lcd-s': 'the water temperature 24°C and pump speed 2000 RPM',
  kraken: 'NZXT, the liquid temperature "32°" and a cyan to violet arc',
  'kraken-elite': 'NZXT, the GPU temperature "32°" with CPU 34° and Liquid 29° beside it, and a thin cyan to violet arc round the edge',
  'titan-ii-lcd': 'the coolant temperature with a line graph, four round dials for CPU and GPU, and a clock',
  'titan-lcd': 'the CPU temperature "42 °C" inside rings of fine teal, blue and violet lines',
  'nautilus-lcd': 'the CPU temperature "42 °C" inside rings of fine teal, blue and violet lines',
  'atmos-lcd': 'the CPU and GPU load, "90 %" and "35 %", inside a ring of fine ticks',
  'strix-lcd': 'the CPU temperature "56.0 °C" over a dark globe',
  'ryujin-iii': 'the ROG eye in chrome over violet, pink and blue clouds',
  'ryujin-iii-x': 'the ROG eye in chrome over violet, pink and blue clouds',
  'msi-p22': 'the angular MPG emblem in a broken ring, in polished pink to violet metal on black',
  'msi-p13': 'the angular MPG emblem in a broken ring, in polished pink to violet metal on black',
  'id-space': 'the CPU clock "5087" MHz inside a rainbow ring, SPACE written above it',
  mystique: 'the CPU temperature "68 °C" over a round patch of teal squares, with three smaller readings below',
  'deepcool-lm': 'the CPU power "123 W", clock "5.4 GHz" and temperature "55 °C"',
  'glacier-one-lcd': 'three round gauges, CPU 58°C, GPU 35°C and FAN 1260, over dark grey shards',
  'hyte-q60': 'a yellow pixel fish with bubbles over a soft rainbow',
  'hs2-oled': 'a white-on-black instrument page: the time, processor load and temperatures, and a gauge round the corner',
};
