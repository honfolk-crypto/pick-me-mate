/** What the screens built into cases show: our own example readings, not a maker's theme. */
import * as THREE from 'three';
import type { CaseKit, Face, Rect } from './caseKit';

/** A lit screen on a side of the case, w x h mm, drawn by `paint` in units of 1/10 mm. With `clear`, what it leaves bare shows the case behind. */
export function screen(k: CaseKit, f: Face, [a, b, c, d]: Rect, depth: number, paint: (g: CanvasRenderingContext2D, w: number, h: number) => void, clear = false) {
  const [w, h] = [(c - a) * 10, (d - b) * 10];
  const cv = document.createElement('canvas');
  const s = Math.min(1, 2048 / Math.max(w, h));
  cv.width = Math.round(w * s);
  cv.height = Math.round(h * s);
  const g = cv.getContext('2d')!;
  g.scale(s, s);
  paint(g, w, h);
  const t = k.reg.tex(new THREE.CanvasTexture(cv));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const m = k.reg.mat(new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveMap: t, emissiveIntensity: 0.9, roughness: 0.15, metalness: 0, ...(clear ? { map: t, transparent: true } : {}) }));
  const p = new THREE.PlaneGeometry(c - a, d - b);
  p.translate((a + c) / 2, -(b + d) / 2, depth);
  k.put(f, p, m);
}

const FONT = 'Inter, Helvetica, Arial, sans-serif';

type Paint = CanvasRenderingContext2D;
const words = (g: Paint, s: string, x: number, y: number, size: number, c = '#fff', weight = 700, align: CanvasTextAlign = 'center') => {
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillStyle = c;
  g.font = `${weight} ${size}px ${FONT}`;
  g.fillText(s, x, y);
};
/** An open ring, lit as far as `part`, with its value in the middle and its name in the gap below. */
const gauge = (g: Paint, x: number, y: number, q: number, name: string, value: string, part: number, colour: string) => {
  g.lineWidth = q * 0.15;
  g.lineCap = 'round';
  for (const [to, c] of [[1, '#ffffff1c'], [part, colour]] as const) {
    g.strokeStyle = c;
    g.beginPath();
    g.arc(x, y, q, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * to));
    g.stroke();
  }
  words(g, value, x, y, q * 0.62);
  words(g, name, x, y + q * 0.86, q * 0.27, '#a9b7cc', 600);
};
/** A rounded panel. */
const card = (g: Paint, x: number, y: number, w: number, h: number, c = '#ffffff0f') => {
  g.fillStyle = c;
  g.beginPath();
  g.roundRect(x, y, w, h, Math.min(w, h) * 0.09);
  g.fill();
};
/** A named bar, lit as far as `part`, its value at the right. */
const meter = (g: Paint, x: number, y: number, w: number, size: number, name: string, value: string, part: number, colour: string) => {
  words(g, name, x, y, size, '#a9b7cc', 600, 'left');
  words(g, value, x + w, y, size, '#fff', 700, 'right');
  for (const [to, c] of [[1, '#ffffff1c'], [part, colour]] as const) {
    g.fillStyle = c;
    g.beginPath();
    g.roundRect(x, y + size * 0.85, w * to, size * 0.42, size * 0.21);
    g.fill();
  }
};
/** Soft pools of colour over a dark ground: [across, down, how far, colour], shares of the screen. */
const pools = (g: Paint, w: number, h: number, ground: string, list: [number, number, number, string][]) => {
  g.fillStyle = ground;
  g.fillRect(0, 0, w, h);
  for (const [x, y, q, c] of list) {
    const f = g.createRadialGradient(w * x, h * y, 0, w * x, h * y, w * q);
    f.addColorStop(0, c);
    f.addColorStop(1, `${c.slice(0, 7)}00`);
    g.fillStyle = f;
    g.fillRect(0, 0, w, h);
  }
};

/** A plain wide readout in three panels: the processor's and graphics card's temperature, then the time over the load. */
export function statsScreen(k: CaseKit, f: Face, r: Rect, depth: number) {
  screen(k, f, r, depth, (g, w, h) => {
    pools(g, w, h, '#05070c', [[0.12, 0.1, 0.4, '#0e4a6e90'], [0.5, 1, 0.36, '#3a2a8a80'], [0.95, 0.2, 0.3, '#0d3b5a80']]);
    const p = h * 0.055;
    // Each ring's panel is as wide as it needs, or a third of a squarer screen.
    const one = Math.min(h * 0.96, (w - p * 4) * 0.31);
    const q = Math.min(one * 0.39, h * 0.33);
    for (const [i, name, value, part, colour] of [[0, 'CPU', '42°', 0.42, '#38c8ff'], [1, 'GPU', '51°', 0.51, '#8f7bff']] as const) {
      const x = p + i * (one + p);
      card(g, x, p, one, h - p * 2);
      gauge(g, x + one / 2, h * 0.53, q, name, value, part, colour);
    }
    const x = p * 3 + one * 2;
    const wide = w - x - p;
    card(g, x, p, wide, h - p * 2);
    const size = Math.min(wide * 0.3, h * 0.27);
    words(g, '19:30', x + wide / 2, h * 0.27, size);
    const [a, b, t] = [x + wide * 0.09, wide * 0.82, Math.min(wide * 0.095, h * 0.085)];
    meter(g, a, h * 0.5, b, t, 'CPU load', '18%', 0.18, '#38c8ff');
    meter(g, a, h * 0.655, b, t, 'GPU load', '34%', 0.34, '#8f7bff');
    meter(g, a, h * 0.81, b, t, 'Fans', '900 rpm', 0.45, '#41d6a0');
  });
}

/** A very wide touch screen (Corsair's 14.5 inch XENEON EDGE): a clock, temperatures with their last minutes, and the fans. */
export function edgeScreen(k: CaseKit, f: Face, r: Rect, depth: number) {
  screen(k, f, r, depth, (g, w, h) => {
    pools(g, w, h, '#070a16', [[0.05, 0, 0.32, '#c98a5ca0'], [0.33, 0.1, 0.3, '#b23a57b0'], [0.62, 0.9, 0.34, '#5a35b0c0'], [0.98, 0.7, 0.3, '#2a3fa8b0']]);
    // The clock.
    const [cx, cy, q] = [w * 0.15, h * 0.5, h * 0.41];
    g.lineCap = 'round';
    const hand = (turn: number, from: number, to: number, wide: number, c: string) => {
      const [s, z] = [Math.sin(turn * Math.PI * 2), -Math.cos(turn * Math.PI * 2)];
      g.strokeStyle = c;
      g.lineWidth = wide;
      g.beginPath();
      g.moveTo(cx + s * from * q, cy + z * from * q);
      g.lineTo(cx + s * to * q, cy + z * to * q);
      g.stroke();
    };
    for (let i = 0; i < 60; i++) hand(i / 60, i % 5 ? 0.97 : 0.9, 1, i % 5 ? h * 0.006 : h * 0.014, i % 5 ? '#ffffff90' : '#fff');
    for (const [n, x, y] of [['12', 0, -0.74], ['3', 0.76, 0], ['6', 0, 0.74], ['9', -0.76, 0]] as const) words(g, n, cx + x * q, cy + y * q, h * 0.085);
    hand((7 + 30 / 60) / 12, -0.08, 0.5, h * 0.026, '#fff');
    hand(30 / 60, -0.08, 0.72, h * 0.018, '#fff');
    hand(24 / 60, -0.16, 0.82, h * 0.008, '#ffd34d');
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(cx, cy, h * 0.022, 0, Math.PI * 2);
    g.fill();
    // Two panels with a temperature and its last minutes.
    for (const [i, name, value, colour, load] of [[0, 'CPU', '42°', '#4fd2ff', 0.18], [1, 'GPU', '51°', '#ff9d6b', 0.34]] as const) {
      const [x, y, a, b] = [w * 0.31, h * (0.07 + i * 0.445), w * 0.36, h * 0.415];
      card(g, x, y, a, b, '#0a0f2490');
      words(g, name, x + a * 0.05, y + b * 0.24, h * 0.07, '#c3cde4', 600, 'left');
      words(g, value, x + a * 0.05, y + b * 0.63, h * 0.19, '#fff', 700, 'left');
      const [x0, x1, y0, y1] = [x + a * 0.36, x + a * 0.96, y + b * 0.16, y + b * 0.86];
      const line = Array.from({ length: 41 }, (_, n) => [x0 + ((x1 - x0) * n) / 40, y1 - (y1 - y0) * (0.42 + load * 0.5 + 0.2 * Math.sin(n * 0.55 + i * 2) + 0.12 * Math.sin(n * 1.37 + i))] as const);
      g.beginPath();
      g.moveTo(x0, y1);
      for (const [u, v] of line) g.lineTo(u, v);
      g.lineTo(x1, y1);
      g.fillStyle = `${colour}30`;
      g.fill();
      g.beginPath();
      line.forEach(([u, v], n) => (n ? g.lineTo(u, v) : g.moveTo(u, v)));
      g.strokeStyle = colour;
      g.lineWidth = h * 0.012;
      g.stroke();
    }
    // The fans and the memory.
    const [x, a] = [w * 0.69, w * 0.29];
    card(g, x, h * 0.07, a, h * 0.86, '#0a0f2490');
    words(g, 'Cooling', x + a * 0.06, h * 0.17, h * 0.075, '#fff', 700, 'left');
    for (const [i, name, value, part, c] of [[0, 'Front fans', '900 rpm', 0.45, '#4fd2ff'], [1, 'Rear fan', '850 rpm', 0.42, '#8f7bff'], [2, 'Pump', '2100 rpm', 0.7, '#41d6a0'], [3, 'Memory', '31%', 0.31, '#ff9d6b']] as const) meter(g, x + a * 0.06, h * (0.33 + i * 0.165), a * 0.88, h * 0.062, name, value, part, c);
  });
}

/** A 7 inch screen (CH690 LCD): readings over a city at night, our own drawing. */
export function cityScreen(k: CaseKit, f: Face, r: Rect, depth: number) {
  screen(k, f, r, depth, (g, w, h) => {
    pools(g, w, h, '#050914', [[0.5, 0.62, 0.5, '#1f7fa8c0'], [0.86, 0.5, 0.3, '#b0407a90'], [0.12, 0.55, 0.26, '#1b4f9a90']]);
    // Towers, the nearer the darker, with a few lit windows; `n` only spreads them out.
    const spread = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;
    for (const [row, base, c, light] of [[0, 0.68, '#12304a', '#7fd8ff'], [1, 0.72, '#0a1a2c', '#ffd9a0']] as const) {
      const count = 15 - row * 3;
      for (let i = 0; i < count; i++) {
        const middle = Math.abs((i + 0.5) / count - 0.5) * 2;
        const [x, a, tall] = [(w * i) / count, (w / count) * (0.7 + spread(i + row * 40) * 0.5), h * (0.16 + (0.24 + row * 0.14) * middle + spread(i * 3 + row * 17) * 0.2)];
        g.fillStyle = c;
        g.fillRect(x, h * base - tall, a, tall);
        g.fillStyle = `${light}b0`;
        for (let n = 0; n < 26; n++) if (spread(n + i * 31 + row * 7) > 0.55) g.fillRect(x + a * (0.12 + 0.2 * (n % 4)), h * base - tall + h * 0.03 + Math.floor(n / 4) * h * 0.045, a * 0.1, h * 0.014);
      }
    }
    // The wet street, with streaks of light running to where it ends.
    const street = g.createLinearGradient(0, h * 0.72, 0, h);
    street.addColorStop(0, '#1b5d7c');
    street.addColorStop(1, '#04070d');
    g.fillStyle = street;
    g.fillRect(0, h * 0.72, w, h * 0.28);
    g.lineCap = 'round';
    for (let i = 0; i < 22; i++) {
      const to = i / 21;
      g.strokeStyle = ['#ff5a7a90', '#ffb36b90', '#7fe3ff90'][i % 3]!;
      g.lineWidth = h * 0.007;
      g.beginPath();
      g.moveTo(w * (0.5 + (to - 0.5) * 0.25), h * 0.745);
      g.lineTo(w * (0.5 + (to - 0.5) * 1.5), h * (0.86 + spread(i) * 0.12));
      g.stroke();
    }
    const read = (x: number, y: number, name: string, value: string, unit: string) => {
      g.fillStyle = '#fff';
      g.fillRect(w * x, h * (y - 0.035), w * 0.006, h * 0.12);
      words(g, name, w * (x + 0.02), h * (y - 0.015), h * 0.042, '#d5e4f2', 600, 'left');
      words(g, value, w * (x + 0.02), h * (y + 0.05), h * 0.08, '#fff', 700, 'left');
      const wide = g.measureText(value).width;
      words(g, unit, w * (x + 0.03) + wide, h * (y + 0.06), h * 0.04, '#d5e4f2', 600, 'left');
    };
    read(0.06, 0.14, 'CPU FREQ', '4.70', 'GHz');
    read(0.74, 0.14, 'GPU FREQ', '2.38', 'GHz');
    read(0.06, 0.84, 'FAN SPEED', '900', 'rpm');
    read(0.74, 0.84, 'GPU POWER', '95', 'W');
    words(g, 'CPU LOAD', w / 2, h * 0.3, h * 0.05, '#d5e4f2', 600);
    words(g, '18', w / 2, h * 0.45, h * 0.23);
    words(g, '%', w / 2, h * 0.6, h * 0.055, '#d5e4f2', 600);
  });
}

/** A squarer readout: three round gauges in a row, the middle one the largest, with the fans' speed under them. */
export function dialScreen(k: CaseKit, f: Face, r: Rect, depth: number) {
  screen(k, f, r, depth, (g, w, h) => {
    g.fillStyle = '#07080b';
    g.fillRect(0, 0, w, h);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineCap = 'round';
    const dial = (x: number, q: number, name: string, value: string, part: number, colour: string) => {
      const y = h * 0.44;
      g.lineWidth = q * 0.13;
      for (const [to, c] of [[1, '#23262e'], [part, colour]] as const) {
        g.strokeStyle = c;
        g.beginPath();
        g.arc(x, y, q, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * to));
        g.stroke();
      }
      g.fillStyle = '#fff';
      g.font = `700 ${q * 0.56}px ${FONT}`;
      g.fillText(value, x, y);
      g.fillStyle = '#9aa2b1';
      g.font = `600 ${q * 0.26}px ${FONT}`;
      g.fillText(name, x, y + q * 0.84);
    };
    dial(w * 0.17, h * 0.2, 'CPU', '42°', 0.42, '#3ec6ff');
    dial(w * 0.5, h * 0.27, 'GPU', '51°', 0.51, '#7c6bff');
    dial(w * 0.83, h * 0.2, 'MEMORY', '31%', 0.31, '#41d6a0');
    g.fillStyle = '#9aa2b1';
    g.font = `600 ${h * 0.055}px ${FONT}`;
    g.fillText('FANS 900 RPM', w / 2, h * 0.88);
  });
}

/** A tall touch screen: the time, two dials, the weather and a song, over soft waves of colour. */
export function panelScreen(k: CaseKit, f: Face, r: Rect, depth: number) {
  screen(k, f, r, depth, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, w, h);
    for (const [at, c] of [[0, '#1b2a6b'], [0.35, '#3b2f9e'], [0.6, '#12657f'], [1, '#2a1650']] as const) sky.addColorStop(at, c);
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = ['#59c7ff2e', '#b67bff2e', '#ff8ad02a'][i % 3]!;
      g.lineWidth = w * (0.03 + 0.03 * (i % 4));
      const y = (h * i) / 22 - h * 0.08;
      g.beginPath();
      g.moveTo(-w * 0.1, y);
      g.bezierCurveTo(w * 0.35, y + h * 0.09, w * 0.6, y - h * 0.07, w * 1.1, y + h * 0.05);
      g.stroke();
    }
    const say = (s: string, x: number, y: number, size: number, c = '#fff', weight = 700) => words(g, s, x, y, size, c, weight);
    const panel = (y: number, tall: number) => card(g, w * 0.04, y, w * 0.92, tall, '#0a1024a8');
    say('THU 25 DEC', w / 2, h * 0.022, w * 0.045);
    for (const [i, n] of ['19', '30', '24'].entries()) {
      g.fillStyle = '#2f66d8';
      g.beginPath();
      g.roundRect(w * (0.04 + i * 0.312), h * 0.036, w * 0.296, h * 0.085, w * 0.035);
      g.fill();
      say(n, w * (0.188 + i * 0.312), h * 0.08, w * 0.17);
    }
    panel(h * 0.4, h * 0.12);
    for (const [x, name, value, part, c] of [[0.27, 'CPU', '42°', 0.42, '#7fd4ff'], [0.73, 'GPU', '51°', 0.51, '#c3a6ff']] as const) {
      for (const [to, q] of [[1, '#ffffff30'], [part, c]] as const) {
        g.strokeStyle = q;
        g.lineWidth = w * 0.022;
        g.beginPath();
        g.arc(w * x, h * 0.46, w * 0.15, -Math.PI / 2, Math.PI * (2 * to - 0.5));
        g.stroke();
      }
      say(value, w * x, h * 0.463, w * 0.085);
      say(name, w * x, h * 0.44, w * 0.04, '#c5d2ea', 600);
    }
    panel(h * 0.53, h * 0.105);
    say('24°', w * 0.3, h * 0.573, w * 0.18);
    say('Clear', w * 0.7, h * 0.567, w * 0.075);
    say('H 29°  L 16°', w * 0.7, h * 0.594, w * 0.042, '#c5d2ea', 600);
    panel(h * 0.645, h * 0.1);
    g.fillStyle = '#ffb36b';
    g.fillRect(w * 0.09, h * 0.66, w * 0.25, w * 0.25);
    say('Now playing', w * 0.65, h * 0.675, w * 0.065);
    g.fillStyle = '#ffffff40';
    g.fillRect(w * 0.42, h * 0.708, w * 0.46, w * 0.014);
    g.fillStyle = '#fff';
    g.fillRect(w * 0.42, h * 0.708, w * 0.2, w * 0.014);
    for (const [i, c] of ['#ff6f7d', '#f3f4f7', '#4fc38a', '#ffcf4a'].entries()) {
      g.fillStyle = c;
      g.beginPath();
      g.roundRect(w * (0.08 + i * 0.235), h * 0.945, w * 0.13, w * 0.13, w * 0.035);
      g.fill();
    }
  });
}

/** Which of a digit's seven bars are lit: top, upper right, lower right, bottom, lower left, upper left, middle. */
const BARS = ['1111110', '0110000', '1101101', '1111001', '0110011', '1011011', '1011111', '1110000', '1111111', '1111011'];

/** A number of seven bars, q tall, with the bars that are off faintly there. */
function segments(g: CanvasRenderingContext2D, x: number, y: number, q: number, n: number | null, lit: string, off: string) {
  const [l, t] = [q * 0.52, q * 0.11];
  const bars: Rect[] = [[t, 0, l - t, t], [l - t, t, l, q / 2 - t / 2], [l - t, q / 2 + t / 2, l, q - t], [t, q - t, l - t, q], [0, q / 2 + t / 2, t, q - t], [0, t, t, q / 2 - t / 2], [t, q / 2 - t / 2, l - t, q / 2 + t / 2]];
  bars.forEach(([a, b, c, d], i) => {
    g.fillStyle = n !== null && BARS[n]![i] === '1' ? lit : off;
    g.fillRect(x + a + 1, y + b + 1, c - a - 2, d - b - 2);
  });
}

/** DeepCool's small readout: the processor's and graphics card's temperature in seven-bar digits, under a row of ten for load. */
export function tempScreen(k: CaseKit, f: Face, r: Rect, depth: number) {
  screen(k, f, r, depth, (g, w, h) => {
    g.fillStyle = '#050607';
    g.fillRect(0, 0, w, h);
    const [lit, off] = ['#f4f7fa', '#15181b'];
    const digit = (x: number, y: number, q: number, n: number | null) => segments(g, x, y, q, n, lit, off);
    const side = (x: number, name: string, temp: number, load: number) => {
      const s = w * 0.42;
      g.textBaseline = 'top';
      g.textAlign = 'left';
      g.font = `700 ${h * 0.12}px ${FONT}`;
      g.fillStyle = lit;
      g.fillText(name, x, h * 0.03);
      g.textAlign = 'right';
      g.fillText('°C', x + s, h * 0.42);
      g.fillStyle = '#5d646b';
      g.fillText('USAGE', x + s, h * 0.03);
      for (let i = 0; i < 10; i++) {
        g.fillStyle = i >= 10 - load ? '#35d0c5' : '#101f20';
        g.fillRect(x + (s / 10) * i, h * 0.24, s / 10 - 5, h * 0.1);
      }
      const q = h * 0.54;
      [null, Math.floor(temp / 10), temp % 10].forEach((n, i) => digit(x + q * 0.66 * i, h * 0.42, q, n));
    };
    side(w * 0.03, 'CPU', 42, 3);
    side(w * 0.55, 'GPU', 51, 4);
  });
}

/** The CH270 Digital's strip in the base, 170 mm wide: the processor's temperature, power, load and speed. */
export function loadScreen(k: CaseKit, f: Face, r: Rect, depth: number, white: boolean) {
  screen(k, f, r, depth, (g, w, h) => {
    // Barely there, so the digits' edges stay white where they fade out.
    g.fillStyle = '#ffffff05';
    g.fillRect(0, 0, w, h);
    const [lit, off] = ['#ffffff', white ? '#0000001a' : '#ffffff0a'];
    g.textBaseline = 'top';
    g.fillStyle = lit;
    g.font = `700 27px ${FONT}`;
    g.fillText('CPU', 40, 62);
    // Each reading: its name, its number from the right in so many places, and its unit [mm from the strip's left end].
    for (const [name, x, places, value, unit] of [['TEMP', 15.4, 3, '42', '°C'], ['POWER', 50.8, 4, '95', 'W'], ['USAGE', 94.8, 3, '18', '%'], ['FREQ', 130.6, 4, '4700', 'MHz']] as const) {
      g.fillStyle = lit;
      g.font = `600 20px ${FONT}`;
      g.fillText(name, x * 10, 46);
      for (let i = 0; i < places; i++) {
        const c = value.padStart(places)[i]!;
        segments(g, x * 10 + i * 83, 88, 104, c === ' ' ? null : Number(c), lit, off);
      }
      g.fillStyle = lit;
      g.font = `700 27px ${FONT}`;
      g.fillText(unit, x * 10 + places * 83 + 2, 166);
    }
  }, true);
}
