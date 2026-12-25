import type { FanSpecs, Part } from '@pcbuilder/shared';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { batchModel } from '../lib/batch3d';
import { loadBoardPhoto, needsBoardPhoto } from '../lib/boardPhotos';
import { loadCadModel, needsCadLoad } from '../lib/cadModels';
import { coolerCadFan } from '../lib/coolerLookList';
import { buildPartModel, fansShown, type PartModel } from '../lib/partModel';
import { createPace, createStage, driftLights, hasMovingLights, type Stage3d } from '../lib/stage3d';

/** Every part is scaled to this radius, so a CPU and a case both fill the picture and get the same light and shadow. */
const RADIUS = 300;
const FOV = 30;

interface Live {
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  root: THREE.Scene;
  ground: Stage3d['ground'];
  model: PartModel | null;
  goal: THREE.Vector3 | null;
  spin: boolean;
  dirty: boolean;
}

/** How far back the camera goes, looking along `from`, for the part's corners to just fit in the picture. */
const distance = (m: PartModel, from: THREE.Vector3, aspect: number) => {
  const z = from.clone().normalize();
  const x = new THREE.Vector3(0, 1, 0).cross(z).normalize();
  const y = z.clone().cross(x);
  const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const k = m.group.scale.x / 2;
  let d = 0;
  for (const i of [-k, k]) for (const j of [-k, k]) for (const l of [-k, k]) {
    const c = new THREE.Vector3(m.size[0] * i, m.size[1] * j, m.size[2] * l);
    d = Math.max(d, c.dot(z) + Math.max(Math.abs(c.dot(x)) / aspect, Math.abs(c.dot(y))) / tan);
  }
  return d * 1.12;
};

/**
 * A grey studio backdrop, brightest behind the part. Lighter than the build view's stage: a black part has no lit case
 * around it to stand out against, and white parts still need to show.
 */
function studioBackdrop(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const f = g.createRadialGradient(128, 118, 10, 128, 128, 180);
  f.addColorStop(0, '#8f95a1');
  f.addColorStop(1, '#3b404a');
  g.fillStyle = f;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** One part on its own in 3D, to turn and zoom. */
export default function PartViewer3D({ part }: { part: Part }) {
  const host = useRef<HTMLDivElement>(null);
  const live = useRef<Live | null>(null);
  const [failed, setFailed] = useState(false);
  const [turn, setTurn] = useState(false);
  const [spin, setSpin] = useState(false);
  const [hasFans, setHasFans] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let stage: Stage3d;
    try {
      stage = createStage(el);
    } catch {
      setFailed(true);
      return;
    }
    const { renderer, root, floor } = stage;
    const backdrop = studioBackdrop();
    root.background = backdrop;
    root.environmentIntensity = 0.85;
    // The back of a part gets looked at too, so light it as well.
    const behind = new THREE.DirectionalLight('#ffffff', 1.6);
    behind.position.set(-400, 500, -900);
    root.add(behind);
    const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 10000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = RADIUS * 1.15;
    controls.maxDistance = 3500;
    controls.autoRotateSpeed = 2;
    // The view sits in the middle of a page that scrolls. Swiping up or down on a phone scrolls the page and swiping
    // sideways turns the part; a mouse wheel zooms only once the part has been clicked, until the pointer leaves.
    const canvas = renderer.domElement;
    canvas.style.touchAction = 'pan-y';
    const wheel = (e: WheelEvent) => {
      if (!canvas.dataset.active && !e.ctrlKey) e.stopImmediatePropagation();
    };
    const leave = () => delete canvas.dataset.active;
    el.addEventListener('wheel', wheel, { capture: true });
    canvas.addEventListener('pointerleave', leave);
    const l: Live = { camera, controls, root, ground: stage.ground, model: null, goal: null, spin: false, dirty: true };
    live.current = l;
    controls.addEventListener('start', () => {
      canvas.dataset.active = '1';
      l.goal = null;
    });
    controls.addEventListener('change', () => (l.dirty = true));

    const resize = () => {
      const w = el.clientWidth;
      const h = Math.round(Math.min(w * 0.8, 420, Math.max(240, window.innerHeight * 0.5)));
      renderer.setSize(w, h);
      // Keep the part the same size in the picture when its shape changes (turning a phone round).
      if (l.model) camera.position.multiplyScalar(distance(l.model, camera.position, w / h) / distance(l.model, camera.position, camera.aspect));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      l.dirty = true;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // As in the build view: draw only while something moves, and not at all while scrolled out of sight.
    let raf = 0;
    let last = performance.now();
    let called = last;
    let drawn = 0;
    let onScreen = true;
    const pace = createPace(renderer);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const tick = (now: number) => {
      raf = onScreen ? requestAnimationFrame(tick) : 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // As in the build view, glides take the same time on slow and fast screens.
      const beat = Math.min(8, Math.max(0, now - called) * 0.06);
      called = now;
      const share = (perBeat: number) => 1 - (1 - perBeat) ** beat;
      controls.dampingFactor = share(0.08);
      let moving = l.dirty;
      l.dirty = false;
      if (l.goal) {
        moving = true;
        camera.position.lerp(l.goal, share(0.14));
        if (camera.position.distanceTo(l.goal) < 2) l.goal = null;
      }
      const m = l.model;
      if (m && l.spin && m.rotors.length) {
        for (const r of m.rotors) r.rotation.z += dt * 18 * (r.userData.dir ?? 1);
        moving = true;
      }
      if (m && hasMovingLights(m) && !calm.matches && (moving || now - drawn > 66)) {
        driftLights(m, now);
        moving = true;
      }
      const turning = controls.update(beat / 60) || !!l.goal;
      if (pace.step(now, turning) || turning) moving = true;
      if (!moving) return;
      const up = camera.position.y / camera.position.length();
      // The floor would hide a part from below.
      floor.visible = up > 0 && up <= 0.85 && !m?.floats;
      renderer.render(root, camera);
      drawn = now;
    };
    raf = requestAnimationFrame(tick);
    const io =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(([e]) => {
            onScreen = !!e?.isIntersecting;
            if (onScreen && !raf) {
              last = performance.now();
              l.dirty = true;
              raf = requestAnimationFrame(tick);
            }
          });
    io?.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      ro.disconnect();
      el.removeEventListener('wheel', wheel, { capture: true });
      canvas.removeEventListener('pointerleave', leave);
      controls.dispose();
      l.model?.dispose();
      backdrop.dispose();
      stage.dispose();
      live.current = null;
    };
  }, []);

  // Fans with a maker's model, and Noctua's coolers with those fans, show drawn shapes until it has loaded, and boards
  // plain colours until their photo has.
  const [cadReady, setCadReady] = useState(0);
  useEffect(() => {
    const slug = coolerCadFan(part.slug) ?? part.slug;
    const fan = needsCadLoad(slug);
    if (!fan && !needsBoardPhoto(part)) return;
    let alive = true;
    (fan ? loadCadModel(slug) : loadBoardPhoto(part)).then((g) => g && alive && setCadReady((n) => n + 1));
    return () => {
      alive = false;
    };
  }, [part]);

  useEffect(() => {
    const l = live.current;
    if (!l) return;
    const built = buildPartModel(part);
    if (!built) return;
    const m = batchModel(built);
    const first = !l.model;
    if (l.model) {
      l.root.remove(l.model.group);
      l.model.dispose();
    }
    const k = RADIUS / (Math.hypot(...m.size) / 2);
    m.group.scale.setScalar(k);
    if (m.cables) m.group.add(m.cables);
    l.root.add(m.group);
    l.ground([m.size[0] * k, m.size[1] * k, m.size[2] * k], 0.6);
    // Cases are lit from inside, so the fans show through the glass; other parts softly from the front.
    const lamp = l.root.getObjectByName('inside') as THREE.PointLight;
    if (part.category === 'case') lamp.position.set(0, m.size[1] * k * 0.15, m.size[2] * k * 0.1);
    else lamp.position.set(0, 200, 700);
    lamp.intensity = part.category === 'case' ? 1.1 : 0.6;
    l.model = m;
    if (first) {
      const from = new THREE.Vector3(...m.from);
      l.camera.position.copy(from.setLength(distance(m, from, l.camera.aspect)));
    }
    setHasFans(m.rotors.length > 0);
    l.dirty = true;
  }, [part, cadReady]);

  useEffect(() => {
    if (!live.current) return;
    live.current.spin = spin;
    live.current.controls.autoRotate = turn;
    live.current.dirty = true;
  }, [spin, turn]);

  const go = (back: boolean) => {
    const l = live.current;
    if (!l?.model) return;
    setTurn(false);
    const [x, y, z] = l.model.from;
    // From the far side the camera has to go round the part, not through it, so step off to one side first.
    const goal = new THREE.Vector3(back ? -x : x, y, back ? -z : z);
    goal.setLength(distance(l.model, goal, l.camera.aspect));
    if (l.camera.position.angleTo(goal) > 2.6) l.camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.6);
    l.goal = goal;
  };

  if (failed) return <p className="hint">This browser can't show 3D graphics (WebGL is turned off or not supported).</p>;

  const fan = part.category === 'fan' ? (part.specs as unknown as FanSpecs) : null;
  return (
    <div className="pdet-3d">
      <div ref={host} className="stage three" role="img" aria-label={`3D model of the ${part.brand} ${part.name}. Drag to turn it.`} />
      <div className="row">
        <button onClick={() => go(false)}>Front</button>
        <button onClick={() => go(true)}>Back</button>
        <button className={turn ? 'on' : ''} aria-pressed={turn} onClick={() => setTurn((t) => !t)}>Turntable</button>
        {hasFans && <button className={spin ? 'on' : ''} aria-pressed={spin} onClick={() => setSpin((s) => !s)}>Spin fans</button>}
      </div>
      <p className="hint">
        Drag to turn it, pinch to zoom, or click it and scroll.
        {fan && fan.n > fansShown(fan) ? ` One fan of the ${fan.n} in the pack is shown.` : ''}
      </p>
    </div>
  );
}
