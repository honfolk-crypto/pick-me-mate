/**
 * The light that lit fans throw into the case: a few coloured lamps that tint the parts around the fans, and a soft
 * halo round each fan. Kept apart from the model itself, so neither counts as a part in the fit checks.
 */
import * as THREE from 'three';
import { hue } from './fanKit';

export interface FanLight {
  /** Which row of fans it belongs to: fans of a row share one lamp. */
  row: string;
  /** Centre of the fan and the way it blows, in model space. */
  at: THREE.Vector3;
  flow: THREE.Vector3;
  /** Fan size and frame thickness in mm. */
  size: number;
  depth: number;
  /** The fan's colour, or null for rainbow. */
  colour: string | null;
  /** A lit cable, not a fan: it gets a weaker lamp and no round halo. */
  band?: true;
}

/**
 * How many lamps the stage holds: all of them when any fan is lit, none otherwise, as every lamp costs time on every pixel.
 * Not one by one: each change of number makes the browser rebuild every material. The viewer has the new ones prepared on
 * the side (`ready`), so switching the first fan's lights on doesn't freeze the view.
 */
export const LAMPS = 4;
/** Brightness of a one-fan lamp, for distances in mm: a white case throws far more of it back than a black one. */
const POWER = { dark: 52000, pale: 15000 };
/** How far (mm) a lamp reaches. */
const REACH = 900;

export interface Lamp {
  at: THREE.Vector3;
  colour: string | null;
  power: number;
}

/** One lamp per row of lit fans, the biggest rows first, standing a little way in from the fans. */
export function planLamps(lights: FanLight[], pale = false): Lamp[] {
  const rows = new Map<string, FanLight[]>();
  for (const f of lights) {
    // A row lit in two colours gets a lamp for each.
    const id = `${f.row}|${f.colour ?? 'rainbow'}`;
    rows.set(id, [...(rows.get(id) ?? []), f]);
  }
  return [...rows.values()]
    .sort((a, b) => Number(!!a[0]!.band) - Number(!!b[0]!.band) || b.length - a.length)
    .slice(0, LAMPS)
    .map((fs) => {
      const at = fs.reduce((v, f) => v.add(f.at), new THREE.Vector3()).divideScalar(fs.length);
      // Towards the middle of the case, clear of the fans' own frames.
      const inwards = at.clone().negate();
      at.add(inwards.clampLength(0, 70));
      return { at, colour: fs[0]!.colour, power: POWER[pale ? 'pale' : 'dark'] * Math.sqrt(fs.length) * (fs[0]!.band ? 0.4 : 1) };
    });
}

const haloTex: { white?: THREE.DataTexture; rainbow?: THREE.DataTexture } = {};
/** A ring of light, brightest at the fan's edge and fading out to nothing: white to be tinted, or a colour wheel. */
function halo(kind: 'white' | 'rainbow'): THREE.DataTexture {
  const have = haloTex[kind];
  if (have) return have;
  const N = 128;
  const px = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const dx = (x + 0.5) / N - 0.5;
      const dy = (y + 0.5) / N - 0.5;
      const r = Math.hypot(dx, dy) * 2;
      const v = r < 0.5 ? 0.55 + 0.45 * (r / 0.5) : Math.max(0, 1 - (r - 0.5) / 0.5) ** 2.2;
      px.set([...(kind === 'white' ? [255, 255, 255] : hue(Math.atan2(dy, dx) / (Math.PI * 2))), Math.round(255 * v)], (y * N + x) * 4);
    }
  }
  const t = new THREE.DataTexture(px, N, N);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  t.center.set(0.5, 0.5);
  t.needsUpdate = true;
  haloTex[kind] = t;
  return t;
}

export interface FanGlow {
  /** Light the case for these fans (none switches the lamps off); `pale` for a white or light-coloured case. */
  set: (lights: FanLight[], pale?: boolean) => void;
  /** Run `prepare` with the lamps as they will be for these fans, then put them back as they are. */
  ready: <T>(lights: FanLight[], prepare: () => T) => T;
  /** Move rainbow lamps and halos on to time `now` (ms), in step with the fans' own rainbow. */
  drift: (now: number) => void;
  dispose: () => void;
}

export function createFanGlow(root: THREE.Scene): FanGlow {
  const lamps = Array.from({ length: LAMPS }, () => {
    const l = new THREE.PointLight('#ffffff', 0, REACH, 2);
    l.visible = false;
    root.add(l);
    return l;
  });
  const quad = new THREE.PlaneGeometry(1, 1);
  const halos = new THREE.Group();
  root.add(halos);
  let mats: THREE.MeshBasicMaterial[] = [];
  let moving: { colour: THREE.Color; offset: number }[] = [];
  const clear = () => {
    halos.clear();
    for (const m of mats) m.dispose();
    mats = [];
    moving = [];
  };
  const drift = (now: number) => {
    for (const m of moving) m.colour.setHSL((now / 4000 + m.offset) % 1, 1, 0.5);
    if (haloTex.rainbow) haloTex.rainbow.rotation = (-now / 4000) * Math.PI * 2;
  };
  const show = (on: boolean) => {
    const was = lamps[0]!.visible;
    for (const l of lamps) l.visible = on;
    return was;
  };
  return {
    ready: (lights, prepare) => {
      const was = show(lights.length > 0);
      const out = prepare();
      show(was);
      return out;
    },
    set: (lights, pale) => {
      clear();
      show(lights.length > 0);
      const plan = planLamps(lights, pale);
      lamps.forEach((l, i) => {
        const p = plan[i];
        l.intensity = p?.power ?? 0;
        if (!p) return;
        l.position.copy(p.at);
        if (p.colour) l.color.set(p.colour);
        else moving.push({ colour: l.color, offset: i / LAMPS });
      });
      const shared = new Map<string, THREE.MeshBasicMaterial>();
      for (const f of lights) {
        if (f.band) continue;
        const key = f.colour ?? 'rainbow';
        let m = shared.get(key);
        if (!m) {
          m = new THREE.MeshBasicMaterial({ map: halo(f.colour ? 'white' : 'rainbow'), color: f.colour ?? '#ffffff', transparent: true, opacity: f.colour ? 0.3 : 0.2, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
          shared.set(key, m);
          mats.push(m);
        }
        // On the fan's face towards the middle of the case, where it is seen through the glass.
        const n = f.flow.clone().normalize();
        if (n.dot(f.at) > 0) n.negate();
        const h = new THREE.Mesh(quad, m);
        h.scale.setScalar(f.size * 1.75);
        h.position.copy(f.at).addScaledVector(n, f.depth / 2 + 2);
        h.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
        h.renderOrder = 3;
        halos.add(h);
      }
      drift(0);
    },
    drift,
    dispose: () => {
      clear();
      quad.dispose();
      root.remove(halos, ...lamps);
    },
  };
}
