/** What the screens built into cases show: our own example readings, not a maker's theme. */
import * as THREE from 'three';
import type { CaseKit, Face, Rect } from './caseKit';

/** A lit screen on a side of the case, w x h mm, drawn by `paint` in units of 1/10 mm. */
export function screen(k: CaseKit, f: Face, [a, b, c, d]: Rect, depth: number, paint: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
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
  const m = k.reg.mat(new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveMap: t, emissiveIntensity: 0.9, roughness: 0.15, metalness: 0 }));
  const p = new THREE.PlaneGeometry(c - a, d - b);
  p.translate((a + c) / 2, -(b + d) / 2, depth);
  k.put(f, p, m);
}

const FONT = 'Inter, Helvetica, Arial, sans-serif';

/** A plain wide readout: two dials for the processor and graphics card, and the time. */
export function statsScreen(k: CaseKit, f: Face, r: Rect, depth: number) {
  screen(k, f, r, depth, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, w, h);
    sky.addColorStop(0, '#07101f');
    sky.addColorStop(1, '#122a4a');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const dial = (x: number, name: string, value: string, part: number, colour: string) => {
      const y = h / 2;
      const q = h * 0.31;
      g.lineWidth = h * 0.05;
      g.lineCap = 'round';
      for (const [to, c] of [[1, '#22344f'], [part, colour]] as const) {
        g.strokeStyle = c;
        g.beginPath();
        g.arc(x, y, q, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * to));
        g.stroke();
      }
      g.fillStyle = '#fff';
      g.font = `700 ${h * 0.21}px ${FONT}`;
      g.fillText(value, x, y);
      g.fillStyle = '#9fb3cf';
      g.font = `600 ${h * 0.09}px ${FONT}`;
      g.fillText(name, x, y + q * 0.86);
    };
    dial(w * 0.17, 'CPU', '42°', 0.42, '#3ec6ff');
    dial(w * 0.47, 'GPU', '51°', 0.51, '#7c6bff');
    g.fillStyle = '#fff';
    g.font = `700 ${h * 0.24}px ${FONT}`;
    g.fillText('19:30', w * 0.81, h * 0.4);
    g.fillStyle = '#9fb3cf';
    g.font = `600 ${h * 0.09}px ${FONT}`;
    g.fillText('FANS 900 RPM', w * 0.81, h * 0.64);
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
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const words = (s: string, x: number, y: number, size: number, c = '#fff', weight = 700) => {
      g.fillStyle = c;
      g.font = `${weight} ${size}px ${FONT}`;
      g.fillText(s, x, y);
    };
    const card = (y: number, tall: number) => {
      g.fillStyle = '#0a1024a8';
      g.beginPath();
      g.roundRect(w * 0.04, y, w * 0.92, tall, w * 0.04);
      g.fill();
    };
    words('THU 25 DEC', w / 2, h * 0.022, w * 0.045);
    for (const [i, n] of ['19', '30', '24'].entries()) {
      g.fillStyle = '#2f66d8';
      g.beginPath();
      g.roundRect(w * (0.04 + i * 0.312), h * 0.036, w * 0.296, h * 0.085, w * 0.035);
      g.fill();
      words(n, w * (0.188 + i * 0.312), h * 0.08, w * 0.17);
    }
    card(h * 0.4, h * 0.12);
    for (const [x, name, value, part, c] of [[0.27, 'CPU', '42°', 0.42, '#7fd4ff'], [0.73, 'GPU', '51°', 0.51, '#c3a6ff']] as const) {
      for (const [to, q] of [[1, '#ffffff30'], [part, c]] as const) {
        g.strokeStyle = q;
        g.lineWidth = w * 0.022;
        g.beginPath();
        g.arc(w * x, h * 0.46, w * 0.15, -Math.PI / 2, Math.PI * (2 * to - 0.5));
        g.stroke();
      }
      words(value, w * x, h * 0.463, w * 0.085);
      words(name, w * x, h * 0.44, w * 0.04, '#c5d2ea', 600);
    }
    card(h * 0.53, h * 0.105);
    words('24°', w * 0.3, h * 0.573, w * 0.18);
    words('Clear', w * 0.7, h * 0.567, w * 0.075);
    words('H 29°  L 16°', w * 0.7, h * 0.594, w * 0.042, '#c5d2ea', 600);
    card(h * 0.645, h * 0.1);
    g.fillStyle = '#ffb36b';
    g.fillRect(w * 0.09, h * 0.66, w * 0.25, w * 0.25);
    words('Now playing', w * 0.65, h * 0.675, w * 0.065);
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
    g.fillStyle = white ? '#c9cbcd' : '#131417';
    g.fillRect(0, 0, w, h);
    const [lit, off] = ['#ffffff', white ? '#c0c2c5' : '#17191c'];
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
  });
}
