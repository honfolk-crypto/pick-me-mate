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
