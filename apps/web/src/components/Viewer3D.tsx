import { useEffect, useRef, useState, type ReactNode } from 'react';
import { setCoverCandidate } from '../lib/coverPhoto';
import { AI_PHOTOS } from '../lib/features';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { api, ApiError, type AiStatus } from '../api';
import { earnAction } from '../lib/achievements';
import { createTurnCounter } from '../lib/fullTurn';
import { batchModel } from '../lib/batch3d';
import type { SceneInput } from '../lib/renderSvg';
import { buildPcModel, caseLook, describeBuild, type PcModel, type Scene3dOptions } from '../lib/scene3d';
import { cadFanForSize } from '../lib/cadList';
import { loadBoardPhoto, needsBoardPhoto } from '../lib/boardPhotos';
import { loadCadModel, needsCadLoad } from '../lib/cadModels';
import { coolerCadFan } from '../lib/coolerLookList';
import type { FanGlow } from '../lib/fanGlow';
import { createPace, createStage, driftLights, hasMovingLights, type Stage3d } from '../lib/stage3d';
import { studioReference, type PhotoLook } from '../lib/studioShot';

type View = 'three-quarter' | 'glass' | 'front' | 'back' | 'top' | 'other-side';
const VIEWS: { id: View; label: string; dir: [number, number, number] }[] = [
  { id: 'three-quarter', label: '3/4', dir: [0.62, 0.32, 0.72] },
  { id: 'glass', label: 'Glass side', dir: [0, 0.04, 1] },
  { id: 'front', label: 'Front', dir: [1, 0.06, 0] },
  { id: 'back', label: 'Back', dir: [-1, 0.06, 0] },
  { id: 'top', label: 'Top', dir: [0.001, 1, 0.12] },
  { id: 'other-side', label: 'Other side', dir: [0, 0.04, -1] },
];

interface Props {
  scene: SceneInput;
  /** Shown right under the view controls, above the AI photo (the fan editor). */
  below?: ReactNode;
  /** Fill the box it sits in, with the buttons over the picture (the builder), instead of a stage with everything under it. */
  fill?: boolean;
  /** Called when this browser can't show 3D, so the flat plan can be shown instead. */
  onFail?: () => void;
}

/** A 3D model of the build that can be turned to any angle, with an optional AI photo of the current view. */
export default function Viewer3D({ scene, below, fill = false, onFail }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const ctx = useRef<{
    renderer: THREE.WebGLRenderer;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    root: THREE.Scene;
    glow: FanGlow | null;
    ground: Stage3d['ground'];
    model: PcModel | null;
    goal: THREE.Vector3 | null;
    /** Where the camera looks while gliding to a view (the top view looks at the top of the case). */
    aim: THREE.Vector3 | null;
    spin: boolean;
    dist: number;
    /** Something changed since the last frame, so draw one. */
    dirty: boolean;
  } | null>(null);
  // Colour and side panel of the chosen case, picked from the ones it is sold with. Reset when the case changes.
  const [look, setLook] = useState<{ slug?: string; colour: number; side?: Scene3dOptions['side'] }>({ colour: 0 });
  const caseSlug = scene.case?.slug;
  const L = scene.case ? caseLook(scene.case) : null;
  // Fans on a bracket that needs the mesh side panel (Fractal North) show that panel until another is picked.
  const meshFans = !!scene.case?.specs.zones.some((z) => z.need === 'mesh' && scene.fans[z.id]?.slots.some((f) => f.on));
  const autoSide: Scene3dOptions['side'] = meshFans && L?.sd.includes('mesh') ? 'mesh' : undefined;
  // Until a colour is picked, show the one the case's picture shows, so the picture and the model agree.
  const picColour = L?.pic ?? 0;
  // A case sold without a glass side starts with its side panel off once there is something inside to see.
  const shut = !!L && !L.sd.includes('glass');
  const [panel, setPanel] = useState<{ slug?: string; off: boolean }>({ off: false });
  const panelOff = shut && (panel.slug === caseSlug ? panel.off : !!(scene.mobo || scene.gpu || scene.psu || scene.cool));
  const finish: Pick<Scene3dOptions, 'colour' | 'side' | 'panelOff'> = { ...(look.slug === caseSlug ? { colour: look.colour, side: look.side ?? autoSide } : { colour: picColour, side: autoSide }), panelOff };
  const shownSide = L && (finish.side && L.sd.includes(finish.side) ? finish.side : L.sd[0]);
  const [airflow, setAirflow] = useState(false);
  const [turn, setTurn] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [ai, setAi] = useState<{ busy: boolean; started?: number; error?: string; note?: string }>({ busy: false });
  const [photos, setPhotos] = useState<{ image: string; quality: AiQuality; at: number }[]>([]);
  const [shown, setShown] = useState(0);
  const [quality, setQuality] = useState<AiQuality>('fast');
  const [photoLook, setPhotoLook] = useState<PhotoLook>('studio-light');
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null);
  const [, tickClock] = useState(0);

  // Ask once whether AI photos are switched on, so the button can say so before anyone waits for it.
  useEffect(() => {
    if (!AI_PHOTOS) return;
    let live = true;
    api.aiRenderStatus().then((s) => live && setAiStatus(s), () => {});
    return () => {
      live = false;
    };
  }, []);
  // Count the seconds while a photo is being made.
  useEffect(() => {
    if (!ai.busy) return;
    const t = setInterval(() => tickClock((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, [ai.busy]);

  // Set up the renderer once.
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let stage: Stage3d;
    try {
      stage = createStage(el, { fanGlow: true });
    } catch {
      setFailed(true);
      onFail?.();
      return;
    }
    const { renderer, root } = stage;

    const camera = new THREE.PerspectiveCamera(32, 1, 10, 10000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 250;
    controls.maxDistance = 3500;
    controls.addEventListener('start', () => {
      if (ctx.current) ctx.current.goal = ctx.current.aim = null;
    });
    const turned = createTurnCounter(() => earnAction('turn'));
    controls.addEventListener('change', () => {
      const c = ctx.current;
      if (!c) return;
      c.dirty = true;
      // Gliding to a view and the turntable aren't the person turning it.
      turned.at(c.goal || controls.autoRotate || !c.model ? null : controls.getAzimuthalAngle());
    });
    ctx.current = { renderer, camera, controls, root, glow: stage.glow, ground: stage.ground, model: null, goal: null, aim: null, spin: false, dist: 1500, dirty: true };

    const pace = createPace(renderer);
    // Touch screens are phones and tablets: turning fans look the same at 30 pictures a second and use far less battery.
    const handheld = window.matchMedia('(pointer: coarse)');

    const resize = () => {
      const w = el.clientWidth;
      // Keep the whole stage on screen on wide but short screens (tablets, landscape phones).
      const h = fill ? el.clientHeight : Math.round(Math.min(w * 0.85, Math.max(260, window.innerHeight * 0.62)));
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (ctx.current) ctx.current.dirty = true;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    window.addEventListener('resize', resize);

    // Frames are drawn only while something moves (dragging, gliding to a view, turntable, spinning fans, rainbow
    // lighting) or after the build changes, and not at all while the view is scrolled off screen. A still model
    // then costs nothing, which keeps laptops and phones cool while people work on the parts list.
    let raf = 0;
    let last = performance.now();
    let called = last;
    let onScreen = true;
    let drawn = 0;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const tick = (now: number) => {
      raf = onScreen ? requestAnimationFrame(tick) : 0;
      const c = ctx.current!;
      // An empty stage isn't worth the time it takes from the first build.
      if (!c.model) return;
      // update() is true while the camera still moves (damping after a drag, or the turntable).
      // Glides take the same time on slow and fast screens: `beat` is the time since the last call in 60ths of a second.
      const beat = Math.min(8, Math.max(0, now - called) * 0.06);
      called = now;
      const share = (perBeat: number) => 1 - (1 - perBeat) ** beat;
      controls.dampingFactor = share(0.08);
      let turning = controls.update(beat / 60);
      if (!turning && !c.goal && !c.aim && !c.dirty && !pace.eased && handheld.matches && now - drawn < 30) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let moving = c.dirty;
      c.dirty = false;
      if (c.goal) {
        turning = true;
        // Glide towards the chosen view.
        camera.position.lerp(c.goal, share(0.12));
        if (camera.position.distanceTo(c.goal) < 2) c.goal = null;
      }
      if (c.aim) {
        turning = true;
        controls.target.lerp(c.aim, share(0.12));
        if (controls.target.distanceTo(c.aim) < 1) c.aim = null;
      }
      if (c.model) {
        if (c.spin) for (const r of c.model.rotors) r.rotation.z += dt * 18 * (r.userData.dir ?? 1);
        if (c.model.air) c.model.air.tick(reduceMotion.matches ? null : now);
        if ((c.spin && c.model.rotors.length) || (c.model.air && !reduceMotion.matches)) moving = true;
        // Rainbow lighting drifts slowly, so when nothing else moves 15 frames a second is plenty for it.
        if (hasMovingLights(c.model) && !reduceMotion.matches && (moving || now - drawn > 66)) {
          driftLights(c.model, now);
          c.glow?.drift(now);
          moving = true;
        }
      }
      // A device that can't keep up while the view turns gets a slightly softer picture until it stops.
      if (pace.step(now, turning)) moving = true;
      if (moving || turning) {
        renderer.render(root, camera);
        drawn = now;
      }
    };
    raf = requestAnimationFrame(tick);
    const io =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(([e]) => {
            onScreen = !!e?.isIntersecting;
            if (onScreen && !raf) {
              last = performance.now();
              if (ctx.current) ctx.current.dirty = true;
              raf = requestAnimationFrame(tick);
            }
          });
    io?.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      ro.disconnect();
      window.removeEventListener('resize', resize);
      controls.dispose();
      ctx.current?.model?.dispose();
      stage.dispose();
      ctx.current = null;
    };
  }, []);

  // The maker's 3D models and the motherboard's photo are fetched in the background, then the build is drawn again with
  // them, once for the lot. Each position shows its own choice, else the Case Fans pick or its 120/140 mm partner.
  const [extras, setExtras] = useState(0);
  const mobo = scene.mobo;
  const waiting = [
    ...Object.values(scene.fans ?? {}).map((z) => (z.model === 'none' ? null : (z.model ?? cadFanForSize(scene.fan?.slug, z.size)))),
    coolerCadFan(scene.cool?.slug),
  ]
    .filter((x): x is string => !!x && needsCadLoad(x))
    .sort()
    .join(',');
  const needsPhoto = needsBoardPhoto(mobo);
  // The first drawing gives them a moment to arrive, so on a quick connection the build isn't drawn twice.
  const [patient, setPatient] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setPatient(false), 900);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!waiting && !needsPhoto) return;
    let live = true;
    const all: Promise<unknown>[] = [...new Set(waiting.split(',').filter(Boolean))].map((slug) => loadCadModel(slug));
    if (needsPhoto) all.push(loadBoardPhoto(mobo));
    Promise.all(all).then((got) => {
      if (!live) return;
      setPatient(false);
      if (got.some(Boolean)) setExtras((n) => n + 1);
    });
    return () => {
      live = false;
    };
  }, [waiting, needsPhoto, mobo]);
  const hold = patient && (!!waiting || needsPhoto);

  // Rebuild the model when something that is drawn changes. Which fan is selected and whether fans turn are not, so
  // picking a fan to edit costs nothing.
  const { selected: _selected, spin: _spin, ...drawn } = scene;
  const drawnKey = useRef<{ parts: unknown[]; n: number }>({ parts: [], n: 0 });
  const parts = Object.values(drawn);
  if (parts.length !== drawnKey.current.parts.length || parts.some((x, i) => x !== drawnKey.current.parts[i])) drawnKey.current = { parts, n: drawnKey.current.n + 1 };
  useEffect(() => {
    const c = ctx.current;
    if (!c || hold) return;
    const m = batchModel(buildPcModel(scene, { ...finish, airflow }));
    m.group.userData.redraw = () => {
      if (ctx.current) ctx.current.dirty = true;
    };
    let gone = false;
    let used = false;
    const show = () => {
      if (gone || used || ctx.current !== c) return;
      used = true;
      const first = !c.model;
      if (c.model) {
        c.root.remove(c.model.group);
        c.model.dispose();
      }
      c.model = m;
      if (m.over) m.group.quaternion.setFromRotationMatrix(m.over);
      c.root.add(m.group);
      const [D, H, W] = m.size;
      c.ground(m.size);
      c.root.getObjectByName('inside')!.position.set(0, H * 0.15, W * 0.1);
      c.glow?.set(m.fanLights ?? [], m.pale);
      c.dist = Math.hypot(D, H, W) * 1.9;
      if (first) {
        c.controls.target.set(0, 0, 0);
        const v = VIEWS[0]!.dir;
        c.camera.position.set(v[0], v[1], v[2]).normalize().multiplyScalar(c.dist);
        setReady(true);
      }
      c.dirty = true;
    };
    // Let the browser prepare the materials on the side; the page, and the build on show, stay responsive meanwhile.
    const prepare = () => c.renderer.compileAsync(m.group, c.camera, c.root);
    (c.glow ? c.glow.ready(m.fanLights ?? [], prepare) : prepare()).then(show, show);
    return () => {
      gone = true;
      if (!used) m.dispose();
    };
  }, [drawnKey.current.n, finish.colour, finish.side, airflow, extras, hold]);

  useEffect(() => {
    if (!ctx.current) return;
    ctx.current.spin = scene.spin;
    ctx.current.dirty = true;
  }, [scene.spin]);
  useEffect(() => {
    if (!ctx.current) return;
    ctx.current.controls.autoRotate = turn;
    ctx.current.controls.autoRotateSpeed = 2;
  }, [turn]);

  const go = (v: (typeof VIEWS)[number]) => {
    const c = ctx.current;
    if (!c) return;
    setTurn(false);
    // Seen from above, the top of the case is nearest, so look at it to keep the case in the middle of the picture.
    c.aim = new THREE.Vector3(0, v.id === 'top' && c.model ? c.model.size[1] * 0.4 : 0, 0);
    c.goal = new THREE.Vector3(...v.dir).normalize().multiplyScalar(v.id === 'top' ? c.dist * 0.8 : c.dist).add(c.aim);
  };

  const savePicture = () => {
    const c = ctx.current;
    if (!c) return;
    c.renderer.render(c.root, c.camera);
    const a = document.createElement('a');
    a.href = c.renderer.domElement.toDataURL('image/png');
    a.download = 'my-pc-build.png';
    a.click();
  };

  /**
   * Send a small copy of the current view to the AI image model, which redraws it as a photo. Guides such as the
   * airflow is hidden for the copy so the model doesn't draw them as parts.
   */
  const aiPhoto = async (another = false) => {
    const c = ctx.current;
    if (!c || !scene.case || ai.busy) return;
    setAi({ busy: true, started: Date.now() });
    try {
      let cv: HTMLCanvasElement;
      if (photoLook !== 'view' && c.model) {
        const lit = Object.values(scene.fans ?? {}).flatMap((z) => z.slots).filter((f) => f.on && f.rgb !== 'none');
        const one = lit.length && lit.every((f) => f.rgb === 'static' && f.glow === lit[0]!.glow) ? lit[0]!.glow : undefined;
        cv = studioReference(c.renderer, c.root, c.model.group, photoLook, one ? { colour: one, strips: c.model.rainbow } : undefined);
      } else {
        const guides: THREE.Object3D[] = [];
        c.model?.group.traverse((o) => {
          if (o.userData.guide && o.visible) guides.push(o);
        });
        guides.forEach((o) => (o.visible = false));
        c.renderer.render(c.root, c.camera);
        const src = c.renderer.domElement;
        // The model takes reference images under 512 × 512.
        const k = 504 / Math.max(src.width, src.height);
        cv = document.createElement('canvas');
        cv.width = Math.round(src.width * k);
        cv.height = Math.round(src.height * k);
        const g = cv.getContext('2d')!;
        g.imageSmoothingQuality = 'high';
        g.drawImage(src, 0, 0, cv.width, cv.height);
        guides.forEach((o) => (o.visible = true));
      }
      // Draw the normal view again over the copy just taken.
      c.dirty = true;
      const seed = another ? Math.floor(Math.random() * 2_000_000_000) : undefined;
      const res = await api.aiRender(cv.toDataURL('image/jpeg', 0.92), describeBuild(scene, finish), cv.width / cv.height, quality, seed, photoLook);
      setPhotos((p) => [{ image: res.image, quality: res.quality, at: Date.now() }, ...p].slice(0, 6));
      setShown(0);
      setAiStatus((s) => (s ? { ...s, left: res.left, resetsAt: res.resetsAt } : s));
      setAi({
        busy: false,
        note: res.downgraded ? "Today's best-detail photos are used up, so this one was made at standard detail." : undefined,
      });
    } catch (e) {
      const code = e instanceof ApiError ? e.message : '';
      if (code === 'ai_daily_limit') setAiStatus((s) => (s ? { ...s, left: { fast: 0, best: 0 } } : s));
      setAi({ busy: false, error: aiMessage(code, aiStatus?.resetsAt) });
    }
  };

  const left = aiStatus?.ready ? aiStatus.left : null;
  const photo = photos[shown];
  // Offer the photo on show as the build's gallery cover.
  useEffect(() => setCoverCandidate(photo?.image ?? null), [photo?.image]);

  if (failed) return <p className="hint">This browser can't show 3D graphics (WebGL is turned off or not supported). The flat view still works.</p>;

  const buttons = (
    <>
      <div className={fill ? 'group' : 'row views scroll'} style={fill ? undefined : { marginTop: 10 }}>
        {VIEWS.map((v) => (
          <button key={v.id} onClick={() => go(v)}>{v.label}</button>
        ))}
        <button className={turn ? 'on' : ''} aria-pressed={turn} onClick={() => setTurn((t) => !t)} title="Slowly turn the build">Turntable</button>
      </div>
      <div className={fill ? 'group' : 'row scroll'} style={fill ? undefined : { marginTop: 6 }}>
        {/* Each colour of a case is its own catalogue item; user-added cases may still list several colours. */}
        {L && L.col.length > 1 && L.col.map(([name, hex], i) => (
          <button key={name} className={(finish.colour ?? 0) === i ? 'on' : ''} title={`Show the ${name.toLowerCase()} version`} onClick={() => setLook({ slug: caseSlug, colour: i, side: finish.side })}>
            <span className="swatch" style={{ background: hex }} aria-hidden="true" />
            {name}
          </button>
        ))}
        {L && L.sd.length > 1 &&
          L.sd.map((sd) => (
            <button key={sd} className={shownSide === sd ? 'on' : ''} onClick={() => setLook({ slug: caseSlug, colour: finish.colour ?? 0, side: sd })}>
              {sd === 'glass' ? 'Glass side' : sd === 'mesh' ? 'Mesh side' : 'Solid side'}
            </button>
          ))}
        {shut && (
          <button className={panelOff ? '' : 'on'} aria-pressed={!panelOff} onClick={() => setPanel({ slug: caseSlug, off: !panelOff })} title="Put the side panel on or take it off">Side panel</button>
        )}
        <button className={airflow ? 'on' : ''} aria-pressed={airflow} onClick={() => setAirflow((a) => !a)}>Airflow</button>
        <button onClick={savePicture}>Save picture</button>
      </div>
    </>
  );
  const airKey = airflow && (
    <div className="air-key">
      <span>Room air</span>
      <i aria-hidden="true" />
      <span>Warmed by parts</span>
      <span className="hint">Shows which way the air goes with your fans, not how fast or how hot.</span>
    </div>
  );
  if (fill) {
    return (
      <>
        <div ref={host} className="stage three" role="img" aria-label="3D model of the build. Drag to turn it, scroll or pinch to zoom." title="Drag to turn, scroll or pinch to zoom">
          {!ready && <span className="three-wait">Loading 3D view…</span>}
        </div>
        {airKey}
        <div className="stage-tools">{buttons}</div>
      </>
    );
  }

  return (
    <div>
      <div ref={host} className="stage three" role="img" aria-label="3D model of the build. Drag to turn it, scroll or pinch to zoom.">
        {!ready && <span className="three-wait">Loading 3D view…</span>}
      </div>
      {buttons}
      {airKey}
      <p className="hint" style={{ margin: '8px 0 0' }}>
        Drag to turn the build, scroll or pinch to zoom. Built to scale from published sizes; parts makers don't publish (such as card height) use typical sizes.
      </p>
      {below}
      {!AI_PHOTOS ? null : aiStatus && !aiStatus.ready ? (
        <details className="ai-off">
          <summary>✨ AI photos are not set up yet</summary>
          <p className="hint">{aiMessage(aiStatus.problem ?? 'ai_not_configured')}</p>
        </details>
      ) : (
      <div className="ai-photo">
        <div className="hint ai-title">✨ AI photo of this build</div>
        <div className="seg" role="group" aria-label="Photo style" style={{ marginBottom: 6 }}>
          <button className={photoLook === 'studio-light' ? 'on' : ''} onClick={() => setPhotoLook('studio-light')} title="Product shot on a bright white studio backdrop, from the front corner">
            White studio
          </button>
          <button className={photoLook === 'studio-dark' ? 'on' : ''} onClick={() => setPhotoLook('studio-dark')} title="Product shot on a dark studio backdrop, from the front corner">
            Dark studio
          </button>
          <button className={photoLook === 'view' ? 'on' : ''} onClick={() => setPhotoLook('view')} title="Keep the angle you have turned the 3D view to">
            This angle
          </button>
        </div>
        <div className="seg">
          <button className={quality === 'fast' ? 'on' : ''} onClick={() => setQuality('fast')} title="FLUX.2 klein 4B: quick, about 85 free photos a day">
            Standard detail{left ? ` (${left.fast} left today)` : ''}
          </button>
          <button className={quality === 'best' ? 'on' : ''} onClick={() => setQuality('best')} title="FLUX.2 klein 9B: sharper materials and lighting, about 6 free photos a day">
            Best detail{left ? ` (${left.best} left today)` : ''}
          </button>
        </div>
        <button className="pri" style={{ marginTop: 8, width: '100%' }} disabled={ai.busy || !scene.case || aiStatus?.ready === false} onClick={() => aiPhoto(false)}>
          {ai.busy && <span className="spinner light" aria-hidden="true" />}
          {ai.busy
            ? `Making an AI photo… ${Math.round((Date.now() - (ai.started ?? Date.now())) / 1000)} s (usually 5–30 s)`
            : 'Make a realistic AI photo'}
        </button>
        {ai.error && <p className="chk bad" style={{ marginTop: 8 }}>{ai.error}</p>}
        {ai.note && <p className="hint" style={{ marginTop: 8 }}>{ai.note}</p>}
        {photo && (
          <figure style={{ margin: '10px 0 0' }}>
            <img src={photo.image} alt="AI-generated photo of the build from the current angle" style={{ width: '100%', borderRadius: 10 }} />
            <figcaption className="hint small">
              AI impression of the view above ({photo.quality === 'best' ? 'best' : 'standard'} detail). It can get small details wrong, so the 3D model is the one to trust for fit.{' '}
              <a href={photo.image} download={`my-pc-build-ai-${photo.at}.${photo.image.startsWith('data:image/png') ? 'png' : 'jpg'}`}>Download</a>
              {' · '}
              <button className="link" disabled={ai.busy} onClick={() => aiPhoto(true)}>Make another version</button>
            </figcaption>
            {photos.length > 1 && (
              <div className="row" style={{ marginTop: 6, gap: 6, flexWrap: 'wrap' }} aria-label="Earlier AI photos">
                {photos.map((p, i) => (
                  <button key={p.at} className={i === shown ? 'on' : ''} onClick={() => setShown(i)} style={{ padding: 2 }} title={`AI photo ${photos.length - i}`}>
                    <img src={p.image} alt={`AI photo ${photos.length - i}`} style={{ width: 64, height: 54, objectFit: 'cover', borderRadius: 6, display: 'block' }} />
                  </button>
                ))}
              </div>
            )}
          </figure>
        )}
      </div>
      )}
    </div>
  );
}

type AiQuality = 'fast' | 'best';

/** The local time the free allowance comes back, e.g. "11:00 am". */
const resetTime = (iso?: string) => {
  const d = iso ? new Date(iso) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : 'midnight UTC';
};

/** A plain-English message for each AI photo error the server can send. */
export function aiMessage(code: string, resetsAt?: string): string {
  if (/rate limit|too many/i.test(code)) code = 'ai_busy';
  switch (code) {
    case 'ai_not_configured':
      return 'AI photos are not switched on for this site yet. The site owner needs to add a free Cloudflare key (CF_ACCOUNT_ID and CF_AI_TOKEN on Render, see docs/AI_RENDER.md).';
    case 'ai_bad_account_id':
      return "AI photos are set up, but the Cloudflare account ID on Render doesn't look right. It should be 32 letters and numbers (CF_ACCOUNT_ID).";
    case 'ai_bad_token':
      return "AI photos are set up, but the Cloudflare API token on Render looks incomplete (CF_AI_TOKEN). Copy the whole token again.";
    case 'ai_key_rejected':
      return 'Cloudflare turned down the API token. The site owner should make a new token from the "Workers AI" template and put it in CF_AI_TOKEN on Render.';
    case 'ai_daily_limit':
      return `Today's free AI photos are used up. They come back at ${resetTime(resetsAt)}.`;
    case 'ai_busy':
      return 'Too many AI photos in a short time. Please wait a minute and try again.';
    case 'ai_timeout':
      return 'The AI took too long to answer. Please try again, or pick standard detail.';
    case 'ai_refused':
      return "The AI service wouldn't make this picture. Try another angle, or change the pump screen picture.";
    case 'image_too_big':
      return 'The view picture was too big for the AI. Please reload the page and try again.';
    default:
      return 'The AI photo could not be made just now. Please try again in a minute.';
  }
}
