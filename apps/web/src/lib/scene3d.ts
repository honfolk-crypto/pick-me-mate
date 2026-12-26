/**
 * A 3D model of the build, made from the same catalogue measurements as the flat preview (renderSvg.ts).
 *
 * Case frame, in mm: x runs from the rear (0) to the front (D), y from the top (0) down to the bottom (H), and z from
 * the far side panel behind the motherboard tray (0) to the glass side panel (W). The model is centred on the origin
 * with three.js axes: +X towards the front, +Y up, +Z towards the glass.
 *
 * Sizes that makers don't publish (graphics card height, cooler fin depth, chamber widths) use typical values.
 */
import type { FanLight } from './fanGlow';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  boardSize,
  FAN_COLORS,
  SLOT1_MM,
  SLOT_PITCH_MM,
  PCIE_X16_MM,
  describeLcdContent,
  describeScreen,
  effectiveGpuKit,
  effectiveGpuMount,
  kitBack,
  hungPsuTop,
  zoneBlockedByCooler,
  rowBlocked,
  sfxTurned,
  zoneBlockedByGpu,
  zoneBlockedByPsu,
  effectiveTubeEnd,
  hasShroud,
  cardRear,
  caseFloor,
  caseSize,
  shroudTop,
  trayRadBack,
  trayDepth,
  PSU_UP_Y,
  radiatorRect,
  radTank,
  radFanOffset,
  radFans,
  pumpBlock,
  colourWord,
  screenMm,
  slotRect,
  strimerById,
  railSlack,
  type FanSlot,
  type CableId,
  type StrimerChoice,
  type PumpScreen,
  type FanZoneState,
  type SlotRect,
  type AirLook,
  type CaseLook,
  type FrontPart,
  type CaseSpecs,
  type CoolSpecs,
  type Part,
  type Zone,
} from '@pcbuilder/shared';
import type { SceneInput } from './renderSvg';
import { cardBehind, placeGpu, shroudEnd } from './gpuPlace';
import { paintScreen } from './pumpScreen';
import { fanGeometry, type FanGeometry } from './fanModel';
import { drawAirflow, planAirflow, type AirflowMesh, type FlowFan } from './airflow';
import { LOW_PROFILE_MM } from './coolerFlow';
import { braid, braidUv, buildRadiator } from './radiator';
import { FITTING_LEN, bendOf, faceOn, pairGap, routeTubes, settleTube, smoothPath, tubePair, sideVector, type PumpFace, type PumpSide } from './tubeRoute';
import { cadFanForSize } from './cadList';
import { cadModel, cadSize, noctuaFan } from './cadModels';
import { COOLER_LOOKS, coolerCadFan } from './coolerLookList';
import { measuredCooler } from './coolerMeasured';
import { LOOK_INFO, aioFanLookFor, caseFanLookFor, fanLookFor, lookDepth, type FanLookId } from './fanLookList';
import { hueStrip } from './fanKit';
import { BACK_LABEL } from './fanMeasured';
import { styledFan } from './fanStyles';
import { PUMP_LOOK_INFO, measuredPumpFor, pumpColour, pumpFinish, pumpLookFor, aioWhite } from './pumpLookList';
import { screenCanvas, styledPump } from './pumpStyles';
import { measuredPump } from './pumpMeasured';
import { psuLookFor } from './psuLookList';
import { styledPsu, type PsuRegistry } from './psuStyles';
import { ramLookFor } from './ramLookList';
import { atxPlug, buildCable, gpuPlug, ribbonWidth, strimerPlug, type Cable, type CablePlug, type Exit } from './cables';
import { guideLight } from './strimerLight';
import { SEAT, STICK_T, styledRam } from './ramStyles';
import { GPU_LOOKS, gpuLookFor, powerPlugs } from './gpuLookList';
import { gpuBracket, styledGpu, blackBracket, ventsFor, type GpuRegistry } from './gpuStyles';
import { caseLookFor } from './caseLookList';
import type { CaseLayout } from './caseParts';
import { styledCase } from './caseStyles';
import { CaseKit, caseTurn, type CableHole, type CaseMats, type CaseRegistry, type Rect as FlatRect } from './caseKit';
import { backWall, panelWall, onTray, railSlots, rowAcross, type RailSlot } from './caseRails';
import { fanMount, insides, plainShroud, sheet, type FanRow, type PsuBay } from './caseInside';
import { STOCK_WORDS } from './screenArt';
import { boardSlots, moboLookFor } from './moboLookList';
import { boardHoles } from './boardHoles';
import { buildGpuKit } from './gpuKitModels';
import { CARD_SLOT_X, CARD_SLOT_Z, RISERS, caseRiser, riserCurve, riserPlug, riserRibbons, riserSocket, type RiserLook } from './riser';
import { boardPhoto, rearPhoto } from './boardPhotos';
import { boardPlace } from './boardPlace';
import { moboLayoutFor, type MoboLayout } from './moboLayout';
import { styledMobo, type MoboModel } from './moboStyles';
import { boardBoxes, tracedMobo } from './moboTraced';

/** Lian Li UNI FAN TL LCD: a round 1.6" 400 x 400 screen in the hub (maker spec). */
const FAN_LCD = { sh: 'round', in: 1.6, px: [400, 400] } as const satisfies { sh: 'round'; in: number; px: [number, number] };

export interface Scene3dOptions {
  /** Which of the case's colours to show (index into its look's col). */
  colour?: number;
  /** Which side panel to show, when the case is sold with more than one. */
  side?: CaseLook['sd'][number];
  /** The side panel is taken off, for a case whose only panel is solid (FLP02): nothing inside would show. */
  panelOff?: boolean;
  /** Draw the air moving through the case (airflow.ts). */
  airflow: boolean;
}

export type CablesDrawn = Partial<Record<CableId, 'plain' | 'strimer'>>;

/** Things the viewer animates every frame. */
export interface PcModel {
  group: THREE.Group;
  /** Fan rotors, spun about their local z axis. */
  rotors: THREE.Object3D[];
  /** Materials that cycle through the rainbow. */
  rainbow: THREE.MeshStandardMaterial[];
  /**
   * Rainbow gradient textures on styled fans (fanStyles.ts): userData.hue 'scroll' drifts along u, 'turn' rotates.
   */
  hueMaps?: THREE.Texture[];
  /** The moving air, when it is shown: call its tick() for every frame. */
  air?: AirflowMesh;
  /** Where the case's lit fans are and what colour, for the light they throw on the parts around them (fanGlow.ts). */
  fanLights?: FanLight[];
  /** The power cables drawn, and whether each shows its Strimer; one with no clear way is missing. */
  cables?: CablesDrawn;
  /** Whether the case is white or light-coloured. */
  pale?: boolean;
  /**
   * The build is worked out with the case turned (CaseSpecs.inv and stand): show the group turned by this.
   * Everything else here is already the way it is shown.
   */
  over?: THREE.Matrix4 | null;
  /** Overall size in mm: [depth, height, width]. */
  size: [number, number, number];
  dispose: () => void;
}

// ---------- shared textures ----------

let meshTex: THREE.Texture | null = null;
/** Perforated mesh for airflow panels: an alpha map of round holes. */
function perforation(): THREE.Texture {
  if (meshTex) return meshTex;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#000';
  for (const [x, y] of [[16, 16], [48, 16], [0, 48], [32, 48], [64, 48]]) {
    g.beginPath();
    g.arc(x!, y!, 13.5, 0, Math.PI * 2);
    g.fill();
  }
  meshTex = new THREE.CanvasTexture(c);
  meshTex.wrapS = meshTex.wrapT = THREE.RepeatWrapping;
  return meshTex;
}

const finTex: Record<'alu' | 'black' | 'white', THREE.Texture | null> = { alu: null, black: null, white: null };
/** Fine stripes for fins. */
function fins(kind: 'alu' | 'black' | 'white' = 'alu'): THREE.Texture {
  const cached = finTex[kind];
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 8;
  const g = c.getContext('2d')!;
  const [a, b] = kind === 'alu' ? ['#9aa1ad', '#596070'] : kind === 'white' ? ['#f2f3f5', '#c4c8cf'] : ['#2c3038', '#16181d'];
  for (let x = 0; x < 64; x += 4) {
    g.fillStyle = x % 8 ? a : b;
    g.fillRect(x, 0, 4, 8);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  finTex[kind] = t;
  return t;
}

let grainTex: THREE.Texture | null = null;
/** Wood grain: light streaks running along the slats, tinted by the material colour. */
function grain(): THREE.Texture {
  if (grainTex) return grainTex;
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 16, 128);
  for (let x = 0; x < 16; x++) {
    const v = 200 + Math.round(40 * Math.sin(x * 1.7) * Math.cos(x * 0.6));
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(x, 0, 1, 128);
  }
  grainTex = new THREE.CanvasTexture(c);
  grainTex.colorSpace = THREE.SRGBColorSpace;
  grainTex.wrapS = grainTex.wrapT = THREE.RepeatWrapping;
  return grainTex;
}

/** The look used for cases the catalogue has no look for (cases added from photos, older entries). */
export function caseLook(c: Part<CaseSpecs>): CaseLook {
  return (
    c.specs.look ?? {
      col: [
        ['Black', '#1a1d24'],
        ['White', '#e7e9ee'],
      ],
      fr: c.specs.lay === 'dual' ? 'glass' : 'mesh',
      sd: ['glass'],
      tp: 'mesh',
      ref: '',
    }
  );
}

/**
 * Clear tempered glass. A see-through material normally fades its reflections along with its colour, which leaves a grey
 * film and no shine; here only the tint is see-through and the studio's reflections stay at full strength.
 */
function caseGlass(): THREE.MeshPhysicalMaterial {
  const m = new THREE.MeshPhysicalMaterial({ color: '#0b0c0e', metalness: 0, roughness: 0.04, transparent: true, opacity: 0.1, envMapIntensity: 0.36, side: THREE.DoubleSide, depthWrite: false });
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <opaque_fragment>',
      `float shine = max(totalSpecular.r, max(totalSpecular.g, totalSpecular.b));
      float cover = clamp(diffuseColor.a + shine, 0.0, 0.85);
      outgoingLight = (totalDiffuse * diffuseColor.a + totalSpecular) / max(cover, 0.001);
      diffuseColor.a = cover;
      #include <opaque_fragment>`,
    );
  };
  m.customProgramCacheKey = () => 'case-glass';
  return m;
}

// ---------- builder ----------

/** Turned half round the case's long axis. */

export function buildPcModel(s: SceneInput, opt: Scene3dOptions): PcModel {
  const group = new THREE.Group();
  const rotors: THREE.Object3D[] = [];
  const rainbow: THREE.MeshStandardMaterial[] = [];
  const geos = new Set<THREE.BufferGeometry>();
  const mats = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const hueMaps = new Set<THREE.Texture>();
  const fanLights: FanLight[] = [];
  const cablesDrawn: CablesDrawn = {};
  /** The cooler's tubes in short pieces, for the cables to keep clear of. */
  const tubeBoxes: THREE.Box3[] = [];

  const mat = (p: THREE.MeshStandardMaterialParameters) => {
    const m = new THREE.MeshStandardMaterial(p);
    mats.add(m);
    return m;
  };
  const glow = (color: string, rgb: FanSlot['rgb']) => {
    const m = mat({ color: '#111', emissive: rgb === 'rainbow' ? '#ff2d95' : color, emissiveIntensity: 1.5, roughness: 0.4 });
    if (rgb === 'rainbow') rainbow.push(m);
    return m;
  };

  const cp = s.case;
  if (!cp) {
    return { group, rotors, rainbow, size: [400, 400, 200], dispose: () => {} };
  }
  const C = cp.specs;
  const { D, H, W } = C;
  /** The floor: the feet stand below it where the maker's height includes them. */
  const B = caseFloor(C);
  /** The rear panel's outer face, where something on it sticks out further in the published depth. */
  const rx = C.rx ?? 0;
  const itx = C.lay === 'itx';
  const dual = C.lay === 'dual';
  /** The motherboard tray. Dual-chamber cases keep the power supply and cables in a chamber behind it. */
  const trayZ = trayDepth(C);
  /** A chamber behind the tray where the graphics card stands on its end (H2 Flow) or lies along the case (A4-H2O). */
  const farCard = C.gm?.find((m) => m.far);
  const riserReg = { geo: <T extends THREE.BufferGeometry>(g: T) => (geos.add(g), g), mat: (q: THREE.MeshStandardMaterialParameters) => mat(q), tex: <T extends THREE.Texture>(x: T) => (textures.add(x), x) };
  /** The bracket kit a card facing the glass stands on, if one is used. */
  const kit = s.gpu ? effectiveGpuKit(cp, s.gpuMount, s.gpuKit) : null;
  /** Power supply under a shroud in the main chamber (rather than behind the tray). */
  const shrouded = hasShroud(C);
  const boardZ = trayZ + 8;
  const midZ = (trayZ + W) / 2;
  /**
   * Middle of a power supply on the floor, off the far side: centred in the main chamber, but kept inside the glass
   * where the tray sits far over (SUP 01), and clear of the board's plugs and covers in a case low enough for the board
   * to reach down beside it (Lancool 205 Mesh).
   */
  const psuMid = (ph: number, pw: number) => {
    const beside = C.psu.at !== 'top' && !!s.mobo && C.bd.y + boardSize(s.mobo)[1] > B - 9 - ph;
    return Math.min(beside ? Math.max(midZ, boardZ + 15 + pw / 2) : (C.psu.z ?? midZ), W - t - 4 - pw / 2);
  };

  /** Where one on its side behind the tray starts, off the far side panel: in the middle of its chamber, or where measured. */
  const psuBack = (ph: number) => (C.psu.at === 'side' && C.psu.x1 === undefined ? 10 : Math.max(3, C.psu.z !== undefined ? C.psu.z - ph / 2 : (trayZ - ph) / 2));

  /** Where one standing on its edge in front of the tray sits [back towards the tray, top, glass side, bottom] (H2 Flow). */
  const psuEdge = (ph: number, pw: number): FlatRect => {
    const z = C.psu.z ?? trayZ + 10 + ph;
    const y = C.psu.y ?? B - 9 - pw;
    return [z - ph, y, z, y + pw];
  };

  /** How far down its underside is: on the floor, or hanging under the roof (HYTE X50). */
  const psuFoot = (ph: number) => (C.psu.at === 'top' ? (C.psu.y ?? 9) + ph : C.psu.at === 'floor' && C.psu.y !== undefined ? C.psu.y + 86 : B - 9);

  /** A box given by its case-frame extents (mm). */
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, parent: THREE.Object3D = group) => {
    const g = new THREE.BoxGeometry(Math.max(0.5, x1 - x0), Math.max(0.5, y1 - y0), Math.max(0.5, z1 - z0));
    geos.add(g);
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set((x0 + x1) / 2 - D / 2, H / 2 - (y0 + y1) / 2, (z0 + z1) / 2 - W / 2);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  /** Case-frame point to model space. */
  const P = (x: number, y: number, z: number) => new THREE.Vector3(x - D / 2, H / 2 - y, z - W / 2);
  /** Labels everything added since the last call with the part it belongs to (userData.part), for the overlap tests. */
  let marked = 0;
  const mark = (part: string) => {
    for (let i = marked; i < group.children.length; i++) group.children[i]!.userData.part ??= part;
    marked = group.children.length;
  };

  // ----- case shell -----
  // Panels, colour and corners follow the case's own look (from the catalogue); cases without one get a generic look.
  const LK = caseLook(cp);
  const colour = LK.col[Math.min(LK.col.length - 1, Math.max(0, opt.colour ?? 0))]!;
  const sidePanel = opt.side && LK.sd.includes(opt.side) ? opt.side : LK.sd[0]!;
  const shellCol = colour[1];
  const white = new THREE.Color(shellCol).getHSL({ h: 0, s: 0, l: 0 }).l > 0.5;
  // Powder-coated steel: mostly matte, so the inside of a black case reads as black through the glass rather than
  // mirroring the room.
  const shell = mat({ color: shellCol, metalness: white ? 0.2 : 0.25, roughness: 0.62 });
  const inner = mat({ color: white ? '#d6d9df' : '#101217', metalness: 0.08, roughness: 0.85 });
  const perfTex = perforation().clone();
  textures.add(perfTex);
  perfTex.repeat.set(D / 9, W / 9);
  const perf = mat({ color: shellCol, metalness: 0.5, roughness: 0.5, alphaMap: perfTex, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide });
  /** A perforated material whose holes repeat every 9 mm over a panel of the given size. */
  const perfFor = (a: number, b: number) => {
    const m = perf.clone();
    mats.add(m);
    const tx = perfTex.clone();
    textures.add(tx);
    tx.repeat.set(a / 9, b / 9);
    m.alphaMap = tx;
    return m;
  };
  const glass = caseGlass();
  mats.add(glass);
  const wood = colour[2] ? mat({ color: colour[2], roughness: 0.75, metalness: 0, map: grain() }) : shell;
  const t = 3; // panel thickness
  const R = 6; // frame bar size
  /** A thin panel centred on a case-frame point, turned about the vertical axis by `ry` (radians). */
  const panel = (cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, ry: number, m: THREE.Material) => {
    const g = new THREE.BoxGeometry(sx, sy, sz);
    geos.add(g);
    const mesh = new THREE.Mesh(g, m);
    mesh.position.copy(P(cx, cy, cz));
    mesh.rotation.y = ry;
    mesh.castShadow = m !== glass;
    group.add(mesh);
    return mesh;
  };

  /** A case without a look of its own: its panels, colour and corners from the catalogue's general look. */
  /** How far the front glass corner is cut back. */
  const cut = LK.fr === 'glass' && LK.cn === 'angle' ? 45 : LK.fr === 'glass' && LK.cn === 'curve' ? 38 : 0;
  const corner = { cut, steps: LK.cn === 'curve' ? 4 : 1 };
  const plainCase = () => {
    // Where the front meets the glass side. 'pano' drops the corner pillar; 'angle' and 'curve' cut the corner back.
    const glassFront = LK.fr === 'glass';
    const pillar = !(glassFront && LK.cn);
    const frameTrim = LK.trim ? wood : shell;
    const band = LK.base ?? 0;

    type Rect = [number, number, number, number, number, number];
    /** Many small boxes (slats, ribs) as one mesh, so a vent of forty slats costs one draw. */
    const bars = (rects: Rect[], m: THREE.Material) => {
      if (!rects.length) return null;
      const parts = rects.map(([x0, x1, y0, y1, z0, z1]) => {
        const g = new THREE.BoxGeometry(Math.max(0.5, x1 - x0), Math.max(0.5, y1 - y0), Math.max(0.5, z1 - z0));
        g.translate((x0 + x1) / 2 - D / 2, H / 2 - (y0 + y1) / 2, (z0 + z1) / 2 - W / 2);
        return g;
      });
      const g = mergeGeometries(parts)!;
      for (const q of parts) q.dispose();
      geos.add(g);
      const mesh = new THREE.Mesh(g, m);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };
    const darkVent = mat({ color: '#121316', roughness: 0.85, metalness: 0.1 });

    /**
     * A retro front drawn from the details measured off the maker's front photo: a closed panel, then raised drive-bay
     * covers, a floppy drive, slatted vents, the I/O strip and a control panel on it. u runs from the glass-side edge.
     */
    const drawFace = (face: FrontPart[], fy1: number) => {
      const f0 = D + 2; // the face of the closed panel
      box(D - t, f0, R, fy1, R, W - R, shell);
      const zr = (u: number, w: number): [number, number] => [W - u - w, W - u];
      const tone = (dl: number) => {
        const c = new THREE.Color(shellCol);
        c.offsetHSL(0, 0, dl);
        return mat({ color: c, metalness: 0.15, roughness: 0.6 });
      };
      const face2 = tone(white ? -0.035 : 0.04);
      const grey = mat({ color: '#8e9297', metalness: 0.3, roughness: 0.5 });
      const red = mat({ color: '#c8231e', roughness: 0.5 });
      const ledRed = mat({ color: '#160303', emissive: '#ff2a1a', emissiveIntensity: 0.35 });
      const slats: Rect[] = [];
      const dark: Rect[] = [];
      for (const p of face) {
        const [z0, z1] = zr(p.u, p.w);
        const y0 = p.y;
        const y1 = p.y + p.h;
        if (p.k === 'plate') box(f0, f0 + 3, y0, y1, z0, z1, shell);
        else if (p.k === 'odd') {
          // An optical-drive face: a tray line across it and an eject button at the right.
          box(f0, f0 + 6, y0, y1, z0, z1, face2);
          dark.push([f0 + 6, f0 + 6.4, y0 + p.h * 0.45, y0 + p.h * 0.45 + 1.2, z0 + 6, z1 - 6]);
          box(f0 + 6, f0 + 7.5, y1 - 10, y1 - 5, z0 + 8, z0 + 26, face2);
        } else if (p.k === 'fdd' || p.k === 'bay') {
          // A floppy drive: a slot, with a push button (3.5") or a turn lever (5.25" bay cover).
          box(f0, f0 + 5, y0, y1, z0, z1, p.k === 'bay' ? face2 : shell);
          const sy = y0 + p.h * (p.k === 'bay' ? 0.42 : 0.5);
          dark.push([f0 + 5, f0 + 5.4, sy - 1.5, sy + 1.5, z1 - p.w * 0.1 - p.w * 0.62, z1 - p.w * 0.1]);
          if (p.k === 'bay') box(f0 + 5, f0 + 9, y0 + 3, y1 - 3, z0 + p.w * 0.17, z0 + p.w * 0.17 + 7, face2);
          else box(f0 + 5, f0 + 7, y1 - p.h * 0.38, y1 - p.h * 0.15, z0 + 8, z0 + 24, face2);
        } else if (p.k === 'slats') {
          dark.push([f0 - 0.6, f0 + 0.2, y0, y1, z0, z1]);
          if (p.d === 'v') {
            for (let z = z0 + 1.5; z + 3 <= z1 - 1; z += 7) slats.push([f0, f0 + 4, y0, y1, z, z + 3.6]);
            // Side rails and two cross bars, as on the FLP02's grille.
            slats.push([f0, f0 + 4, y0, y1, z0 - 1.5, z0], [f0, f0 + 4, y0, y1, z1, z1 + 1.5]);
            for (const at of [1 / 3, 2 / 3]) slats.push([f0, f0 + 4.5, y0 + p.h * at - 1.5, y0 + p.h * at + 1.5, z0, z1]);
          } else for (let y = y0 + 1.5; y + 3 <= y1 - 1; y += 7) slats.push([f0, f0 + 4, y, y + 3.6, z0, z1]);
          // A frame round the vent.
          slats.push([f0, f0 + 4, y0 - 1.5, y0, z0, z1], [f0, f0 + 4, y1, y1 + 1.5, z0, z1]);
        } else if (p.k === 'io') {
          // Power and reset buttons, the audio jack and the USB ports, top to bottom.
          box(f0, f0 + 6, y0, y1, z0, z1, shell);
          const zc = (z0 + z1) / 2;
          box(f0 + 6, f0 + 8, y0 + 6, y0 + 16, zc - 5, zc + 5, face2);
          box(f0 + 6, f0 + 7.5, y0 + 21, y0 + 27, zc - 3, zc + 3, face2);
          dark.push([f0 + 6, f0 + 6.5, y0 + 36, y0 + 41, zc - 2.5, zc + 2.5]);
          dark.push([f0 + 6, f0 + 6.5, y0 + p.h * 0.62, y0 + p.h * 0.62 + 9, zc - 2, zc + 2]);
          box(f0 + 6, f0 + 6.5, y0 + p.h * 0.78, y0 + p.h * 0.78 + 12, zc - 3, zc + 3, mat({ color: '#1f5fd6', roughness: 0.5 }));
        } else {
          // A grey control panel: red power switch, key lock, two round buttons and a red two-digit display.
          box(f0, f0 + 4, y0, y1, z0, z1, grey);
          const cy0 = y0 + p.h * 0.35;
          const cy1 = y0 + p.h * 0.75;
          box(f0 + 4, f0 + 7, cy0, cy1, z1 - 22, z1 - 10, red);
          for (const at of [0.33, 0.48, 0.61]) box(f0 + 4, f0 + 7, cy0 + 1, cy1 - 1, z1 - p.w * at - 6, z1 - p.w * at + 6, at === 0.33 ? darkVent : shell);
          box(f0 + 4, f0 + 5, cy0 - 3, cy1 + 3, z0 + 10, z0 + 36, ledRed);
        }
      }
      bars(dark, darkVent);
      bars(slats, shell);
    };

    // Frame edges. The bars along the glass side stop where a cut corner begins.
    for (const [y0, y1] of [[0, R], [H - R, H]] as const) {
      const top = y0 === 0;
      box(0, D, y0, y1, 0, R, top ? frameTrim : shell);
      box(0, D - cut, y0, y1, W - R, W, top ? frameTrim : shell);
    }
    for (const x of [0, D - R]) {
      const atFront = x > 0;
      box(x, x + R, R, H - R, 0, R, atFront ? frameTrim : shell);
      if (!atFront || pillar) box(x, x + R, R, H - R, W - R, W, atFront ? frameTrim : shell);
      for (const [y0, y1] of [[0, R], [H - R, H]] as const) box(x, x + R, y0, y1, R, W - R - cut, atFront ? frameTrim : shell);
    }
    // The tray stops short of a graphics card standing upright on the shroud at the front (SUP 01), which has the full
    // width of the case to itself.
    const upright = C.gm?.find((m) => m.kind === 'upright' && !m.far);
    // It also stops at a side bracket beside the board, which is set into it.
    const trayBracket = C.zones.filter((z) => z.tray && !z.on).map((z) => z.x - 4);
    const trayEnd = Math.min(upright?.x !== undefined && upright.y !== undefined && upright.y <= H - 96 ? upright.x - 6 : D - R, ...trayBracket);

    // Top panel
    const topM = LK.tp === 'glass' ? glass : LK.tp === 'solid' ? shell : perf;
    const top = cut ? new THREE.Group() : box(R, D - R, 0, t, R, W - R, topM);
    if (cut) {
      // Its corner follows the glass.
      const o = sheet(plainKit!, [R, R, D - R, W - R], corner);
      if (topM === perf) plainKit!.mesh('top', o, -0.5, { k: 'round', p: 9 / Math.SQRT2, open: 0.55 });
      else plainKit!.plate('top', o, -t, 0, topM);
      plainKit!.flush(top);
      group.add(top);
    }
    top.castShadow = LK.tp === 'solid';
    dustFilter(top);
    if (LK.tp === 'solid') {
      // Closed tops still breathe: a vent slot along each long edge.
      box(R + 20, D - R - 20, -0.5, t + 0.5, R + 4, R + 14, perfFor(D, 10));
      box(R + 20, D - R - 20, -0.5, t + 0.5, W - R - 14, W - R - 4, perfFor(D, 10));
    }
    // Front panel
    const fz0 = R;
    const fz1 = W - R - cut;
    const fy1 = H - R - band;
    if (band) box(D - t, D, fy1, H - R, R, W - R, shell);
    if (LK.face) {
      drawFace(LK.face, fy1);
    } else if (LK.fr === 'glass') {
      // The glass covers the main chamber; steel closes the space behind the tray, its cables and side fans.
      const gz0 = Math.max(fz0, trayZ - 2);
      const f = box(D - t, D, R, fy1, gz0, fz1 + (pillar ? 0 : R), glass);
      f.castShadow = false;
      if (gz0 > fz0) box(D - t, D, R, fy1, fz0, gz0, shell);
    } else if (LK.fr === 'solid') {
      // A closed panel standing a little proud, with intake slots down its edges when it has them.
      const g = LK.gap ? 12 : 0;
      box(D - t, D + 4, R, fy1, fz0 + g, fz1 - g, shell);
      if (g) {
        const dark = perfFor(g, H);
        dark.color.set('#0c0d10');
        box(D - t, D, R, fy1, fz0, fz0 + g, dark);
        box(D - t, D, R, fy1, fz1 - g, fz1, dark);
      }
    } else if (LK.fr === 'wood') {
      // Wooden slats in front of a dark mesh.
      const m = perfFor(W, H);
      m.color.set(white ? '#c8ccd3' : '#141619');
      box(D - t - 8, D - 8, R, fy1, fz0, fz1, m);
      const n = Math.max(5, Math.round((fz1 - fz0) / 19));
      const pitch = (fz1 - fz0) / n;
      for (let i = 0; i < n; i++) {
        const z0 = fz0 + i * pitch + 3;
        box(D - 8, D, R + 4, fy1 - 4, z0, z0 + pitch - 6, wood);
      }
    } else if (LK.fold) {
      // Two mesh facets meeting in a ridge 16 mm proud of the frame (Meshify).
      const half = (fz1 - fz0) / 2;
      const ridge = 16;
      const len = Math.hypot(half, ridge);
      const ang = Math.atan2(ridge, half);
      for (const sgn of [-1, 1]) {
        const cz = (fz0 + fz1) / 2 + (sgn * half) / 2;
        panel(D - t / 2 + ridge / 2, (R + fy1) / 2, cz, t, fy1 - R, len, -sgn * ang, perfFor(len, H));
      }
    } else {
      const f = box(D - t, D, R, fy1, fz0, fz1, perfFor(W, H));
      f.castShadow = false;
    }
    // Cut corners: one strip of glass at 45°, or a bend in four steps.
    if (cut) {
      const steps = LK.cn === 'curve' ? 4 : 1;
      for (let i = 0; i < steps; i++) {
        const a0 = (i / steps) * (Math.PI / 2);
        const a1 = ((i + 1) / steps) * (Math.PI / 2);
        // Arc centre sits `cut` in from both faces; a0 = 0 is the front face, π/2 the side face.
        const p0 = [D - cut + Math.cos(a0) * cut, W - cut + Math.sin(a0) * cut] as const;
        const p1 = [D - cut + Math.cos(a1) * cut, W - cut + Math.sin(a1) * cut] as const;
        const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
        const mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2] as const;
        const g = panel(mid[0], (R + fy1) / 2, mid[1], len, fy1 - R, t, -Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), glass);
        g.renderOrder = 2;
        if (steps === 1) {
          // Thin bars top and bottom of the angled strip.
          for (const y of [R / 2, H - R / 2]) panel(mid[0], y, mid[1], len, R, R, -Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), shell);
        }
      }
    }

    // Main side panel: glass, mesh or solid steel.
    const sx1 = D - (pillar ? R : 0) - cut;
    const sideM = sidePanel === 'glass' ? glass : sidePanel === 'mesh' ? perfFor(D, H) : shell;
    const sideBand = LK.sb ?? 0;
    const side = box(R, sx1, R, H - R - band - sideBand, W - t, W, sideM);
    side.castShadow = sidePanel === 'solid';
    side.visible = !opt.panelOff;
    side.renderOrder = 2;
    if (band) box(R, D - R, H - R - band, H - R, W - t, W, shell);
    if (sideBand) {
      // A closed band under the glass with a slatted vent at its rear end (Thermaltake Retro).
      const y0 = H - R - sideBand;
      box(R, sx1, y0, H - R, W - t, W, shell);
      const vx1 = R + Math.round((sx1 - R) * 0.42);
      box(R + 12, vx1, y0 + 12, H - R - 12, W - 0.5, W + 0.5, darkVent);
      const ribs: Rect[] = [];
      for (let x = R + 14; x + 3 <= vx1 - 2; x += 7) ribs.push([x, x + 3.5, y0 + 12, H - R - 12, W - 0.5, W + 1.5]);
      bars(ribs, shell);
    }
    if (LK.rib) {
      // Ribs down the front edges wrap round onto both side panels (FLP02).
      const ribs: Rect[] = [];
      for (let y = R + 6; y + 4 <= H - R - 6; y += 9) {
        ribs.push([D - 16, D - 2, y, y + 4.5, W - 0.5, W + 1.5], [D - 16, D - 2, y, y + 4.5, -1.5, 0.5]);
        if (LK.face) ribs.push([D + 2, D + 4.5, y, y + 4.5, W - 25, W - R], [D + 2, D + 4.5, y, y + 4.5, R, 25]);
      }
      bars(ribs, shell);
    }

    // Built-in lighting.
    if (LK.led === 'edges') {
      for (const z of [R + 1, W - R - cut - 3]) box(D - 1, D + 1.5, R + 10, H - R - 10, z, z + 2, glow('#ff2d95', 'rainbow'));
    } else if (LK.led === 'base') {
      box(R, D, H - R - 6, H - R - 2, W - 1, W + 1, glow('#ff2d95', 'rainbow'));
      box(D - 1, D + 1, H - R - 6, H - R - 2, R, W - R, glow('#ff2d95', 'rainbow'));
    }
    // Feet
    for (const x of [30, D - 60]) for (const z of [20, W - 50]) box(x, x + 30, H, H + 10, z, z + 30, mat({ color: '#0b0c10', roughness: 0.9 }));
    // Tray, back, far side and floor, with the openings and the power supply bay every case has.
    plainAt = { ...caseLayout(), trayEnd };
    insides(plainKit!, plainAt, {
      slots: C.ff.some((q) => q === 'ATX' || q === 'EATX') ? 7 : C.ff.includes('mATX') ? 5 : 2,
      zones: C.zones,
      rearMore: rearRest(),
      meshFar: LK.bk === 'mesh',
      bay: psuBay(),
      corner,
      floorFans: floorRows(),
    });
    plainKit!.flush();
    group.add(plainKit!.group);
  };

  const ownLook = caseLookFor(cp.slug);
  const reg: CaseRegistry = { geo: (g) => (geos.add(g), g), mat: (m) => (mats.add(m), m), tex: (x) => (textures.add(x), x) };
  const over = caseTurn(C);
  const real = caseSize(C);
  const shellSize = { ...real, trayZ, floor: over ? real.H - (C.ft ?? 0) : B, rx: C.stand ? 0 : rx, over, built: { D, H, W, rx } };
  /** For a case without a look of its own: its inside is drawn with the same tools (caseInside.ts). */
  const plainKit = ownLook ? null : new CaseKit(shellSize, caseMats(), reg);
  let plainAt = null as CaseLayout | null;
  let cableHoles: CableHole[] = [];
  if (ownLook) ownCase(ownLook);
  else plainCase();
  mark('case');

  // ----- PSU shroud and power supply -----
  const W_ = s.psu;
  const bl = C.psu.len;
  const vCard = itx && !!s.gpu && effectiveGpuMount(cp, s.gpuMount) === 'vertical';
  if (plainKit && plainAt?.shroud) {
    const cover = new THREE.Group();
    plainShroud(plainKit, plainAt, floorRows(), cover);
    group.add(cover);
  }
  if (plainKit) cableHoles = plainKit.cableHoles;
  mark('shroud');
  if (W_) {
    const atx = W_.specs.ff === 'ATX';
    const len = W_.specs.len;
    const px = itx || C.psu.at === 'front' || C.psu.x1 !== undefined ? (C.psu.x1 ?? D - 9) - len : 9 + rx;
    // Black powder-coated steel, as nearly every power supply is.
    const psuMat = mat({ color: '#1c1e23', metalness: 0.45, roughness: 0.55 });
    const psuReg: PsuRegistry = { geo: (g) => (geos.add(g), g), mat: (q) => mat(q), own: (m) => (mats.add(m), m), tex: (t) => (textures.add(t), t) };
    /** The unit (psuStyles.ts), its length running along `x` from the AC end and `y` pointing away from its fan, from corner `at`. */
    const placePsu = (x: [number, number, number], y: [number, number, number], at: THREE.Vector3, glassAtZ0 = false) => {
      const unit = styledPsu({ look: psuLookFor(W_), len, h: atx ? 86 : 64, w: atx ? 150 : 125, modular: W_.specs.mod !== 'None', watts: W_.specs.w, glassAtZ0 }, psuReg);
      const [vx, vy] = [new THREE.Vector3(...x), new THREE.Vector3(...y)];
      unit.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(vx, vy, new THREE.Vector3().crossVectors(vx, vy)));
      unit.position.copy(at);
      group.add(unit);
    };
    if (C.psu.at === 'front-up' && C.psu.dn) {
      // Hanging behind the front panel, its length running down: AC socket at the top, fan facing the back (A3-mATX).
      const ph = atx ? 86 : 64;
      const pw = atx ? 150 : 125;
      // Its bracket has several heights: it goes down far enough to clear fans, and a radiator, fitted under the roof.
      const roof = C.zones.find((z) => z.ax === 'h' && z.inw[1] > 0);
      const top = hungPsuTop(C, s.cool, s.radPos, !!roof && !!s.fans[roof.id]?.slots.some((f) => f.on));
      const [x1, y] = [C.psu.x1 ?? D - 9, Math.min(top, B - 12 - len)];
      const z0 = C.psu.z ?? (W - pw) / 2;
      // Turned with its fan to the far panel where something else needs the front; or its fan at the front panel; or at the back.
      if (sfxTurned(C, W_, s)) placePsu([0, -1, 0], [0, 0, 1], P(x1, y, z0));
      else if (C.psu.away) placePsu([0, -1, 0], [-1, 0, 0], P(x1, y, z0 + pw));
      else placePsu([0, -1, 0], [1, 0, 0], P(x1 - ph, y, z0));
    } else if (C.psu.at === 'front-up' && C.psu.x !== undefined) {
      // Flat against the tray beside the board, its fan facing the side panel (NR200P).
      const [y, z] = [C.psu.y ?? PSU_UP_Y, C.psu.z ?? trayZ + 2 + (atx ? 86 : 64)];
      if (C.psu.away) placePsu([0, -1, 0], [0, 0, 1], P(C.psu.x + (atx ? 150 : 125), y, C.psu.z ?? trayZ + 2));
      else if (C.psu.turn) placePsu([0, 1, 0], [0, 0, -1], P(C.psu.x + (atx ? 150 : 125), y + C.psu.len, z));
      else placePsu([0, -1, 0], [0, 0, -1], P(C.psu.x, y, z));
    } else if (C.psu.at === 'front-up') {
      // Standing against the front panel, above the graphics card, its length across the case.
      const ph = atx ? 86 : 64;
      const pw = atx ? 150 : 125;
      // In front of the tray, clear of a side fan bracket set into it.
      const l = Math.min(len, W - t - 4 - (trayZ + 2));
      // A vertical card in a small case runs the full length beside the glass (NR200P: up to 330 mm), so the power
      // supply sits back against the tray to let it pass; otherwise it stands against the glass side.
      const z0 = vCard ? trayZ + 2 : W - t - 4 - l;
      box(D - 9 - ph, D - 9, C.psu.y ?? PSU_UP_Y, (C.psu.y ?? PSU_UP_Y) + pw, z0, z0 + l, psuMat);
    } else if (C.psu.at === 'end') {
      // At the far end from the board's ports, its length running out from behind the tray (Tower 300).
      placePsu([0, 0, 1], [-1, 0, 0], P(C.psu.x1 ?? D - 9, C.psu.y ?? 60, C.psu.z ?? 10));
    } else if (C.psu.at === 'foot') {
      // On the real case's floor, its socket at the back and its fan down (CTE T500), or on its side, its fan to the far panel (C750).
      if (C.psu.x !== undefined) placePsu([0, 1, 0], [0, 0, 1], P(C.psu.x, C.psu.y ?? B - 9, C.psu.z ?? 8));
      else placePsu([0, 1, 0], [-1, 0, 0], P(C.psu.x1 ?? D - 9, C.psu.y ?? B - 9, C.psu.z ?? 10));
    } else if (C.psu.at === 'cross') {
      // Across the case, its fan down and its socket at the far side panel: on the floor (Flux Rear), or under the roof (A1 Prime).
      placePsu([0, 0, 1], [0, 1, 0], P(C.psu.x1 ?? D - 9, C.psu.y !== undefined ? C.psu.y + 86 : B - 9, C.psu.z ?? 8));
    } else if (C.psu.at === 'edge') {
      const [, y0, z1, y1] = psuEdge(atx ? 86 : 64, atx ? 150 : 125);
      if (C.psu.x1 !== undefined) placePsu([-1, 0, 0], [0, 0, -1], P(C.psu.x1, y0, z1));
      else placePsu([1, 0, 0], [0, 0, -1], P(2 + rx, y1, z1));
    } else if ((dual && !shrouded) || C.psu.at === 'side') {
      // On its side in the rear chamber.
      const th = atx ? 86 : 64;
      const z0 = psuBack(th);
      // Low down, or as high as the case holds it (H6 Flow).
      const y0 = C.psu.y ?? B - 9 - (atx ? 150 : 125);
      // Its fan breathes through the panel behind the tray; the AC end is at the wall it is screwed to.
      if (C.psu.x1 !== undefined || C.psu.at === 'front') placePsu([-1, 0, 0], [0, 0, 1], P(px + len, y0 + (atx ? 150 : 125), z0));
      else placePsu([1, 0, 0], [0, 0, 1], P(px, y0, z0));
    } else {
      const ph = atx ? 86 : 64;
      const pw = atx ? 150 : 125;
      const pz = psuMid(ph, pw);
      // Drawn as the real unit (psuStyles.ts): fan grille underneath, vent and AC socket on the end against the case
      // wall, cable sockets (or fixed cables) on the end facing into the case, label or lights on the glass side.
      const rear = !(itx || C.psu.at === 'front');
      placePsu([rear ? 1 : -1, 0, 0], [0, 1, 0], rear ? P(px, psuFoot(ph), pz - pw / 2) : P(px + len, psuFoot(ph), pz + pw / 2), !rear);
    }
  }
  void bl;
  mark('psu');


  /**
   * The dust filter under a perforated top: from above the roof reads as a panel with dark holes, with the fans only
   * faintly behind it, instead of a window into the case.
   */
  function dustFilter(top: THREE.Object3D, pale = false) {
    const m = new THREE.MeshBasicMaterial({ color: pale ? '#a4a7aa' : '#07080a', transparent: true, opacity: pale ? 0.6 : 0.8, side: THREE.DoubleSide });
    mats.add(m);
    const sheets: THREE.Mesh[] = [];
    top.traverse((o) => {
      const q = o as THREE.Mesh;
      const sheet = q.material as THREE.MeshStandardMaterial;
      // Lettering has an alpha map too, but no holes; it is the only one that writes no depth.
      if (q.isMesh && sheet.alphaMap && sheet.depthWrite) sheets.push(q);
    });
    for (const q of sheets) {
      const f = new THREE.Mesh(q.geometry, m);
      f.position.set(0, -0.5, 0);
      if (over) f.position.applyMatrix4(over.clone().invert());
      // Before the perforated sheet itself, so the sheet blends over it.
      f.renderOrder = -1;
      q.add(f);
    }
  }

  /** Where this build's parts sit, for the openings of the case round them. */
  function caseLayout(): CaseLayout {
    const { zones, bd } = C;
    const rz0 = zones.find((z) => z.ax === 'v' && z.inw[0] > 0);
    const rs = rz0 ? Math.max(...Object.keys(rz0.opts).map(Number)) : 0;
    // The fan drawn there now sets the height of the vent; its rail lets smaller fans sit anywhere in it.
    const fitted = rz0 ? (s.fans[rz0.id]?.size ?? rs) : 0;
    const psuW = (s.psu ? s.psu.specs.ff === 'ATX' : C.psu.t.includes('ATX')) ? [86, 150] : [64, 125];
    const [ph, pw] = psuW as [number, number];
    const pz = psuMid(ph, pw);
    const behind = (dual && !shrouded) || C.psu.at === 'side';
    const th0 = psuBack(ph);
    const cardAt = s.gpu && effectiveGpuMount(cp, s.gpuMount);
    const first = (s.mobo?.specs.pcie ?? 1) - 1;
    // The unit's threaded holes, from the corner by its fan: Intel's ATX12V design guide 2.2, figure 9, and SFX units' own.
    const psuHoles: [number, number][] = pw === 150 ? [[6, 6], [144, 6], [6, 70], [120, 80]] : [[6, 6], [119, 6], [6, 57.5], [119, 57.5]];
    const y0 = C.psu.y ?? B - 9 - pw;
    const edge = C.psu.at === 'edge' && C.psu.x1 === undefined ? psuEdge(ph, pw) : null;
    return {
      // Openings are placed from an ATX board's top edge; a Mini-ITX case gives its own board's.
      bd: bd,
      boardZ,
      boards: { takes: C.ff, set: s.mobo?.specs.ff ?? (['ATX', 'mATX', 'ITX'] as const).find((q) => C.ff.includes(q)) ?? 'ATX' },
      rear: rz0 ? { y: rz0.y + fitted / 2, z: Math.min(W - t - rs / 2 - 2, Math.max(trayZ + rs / 2 + 2, rz0.cz ?? midZ)), size: rs } : null,
      psu: edge ? [edge[0] + 3, edge[1] + 3, edge[2] - 3, edge[3] - 3] : C.psu.at && ((C.psu.at !== 'side' && C.psu.at !== 'top') || C.psu.x1 !== undefined) ? null : behind ? [th0 + 3, y0 + 3, th0 + ph - 3, y0 + pw - 3] : [pz - pw / 2 + 3, psuFoot(ph) - ph + 3, pz + pw / 2 - 3, psuFoot(ph) - 3],
      // Behind the tray it lies on its side, its fan to the far panel; under a shroud its fan faces down.
      psuScrews: { at: psuHoles.map(([u, v]): [number, number] => (edge ? [edge[2] - v, edge[3] - u] : behind ? [th0 + v, y0 + pw - u] : [pz + pw / 2 - u, psuFoot(ph) - v])), fitted: !!s.psu },
      // A card standing upright at the front leaves the slots at the back closed.
      taken: s.gpu && ((s.mobo && cardAt !== 'upright') || farCard) ? [farCard ? 0 : first, (farCard ? 0 : first) + Math.max(1, Math.ceil((placeGpu(cp!, s.gpu, s.cool, s.radPos, s.gpuMount, 0).th - 4) / SLOT_PITCH_MM)) - 1] : null,
      vertical: cardAt === 'vertical',
      kit: kit?.slots,
      board: s.mobo ? { top: bd.y, ports: moboLayoutFor(s.mobo)?.ports ?? [], shield: moboLayoutFor(s.mobo)?.shield ?? '#1b1c20', photo: rearPhoto(s.mobo) } : null,
      psuFrom: C.psu.at === 'floor' && C.psu.x1 !== undefined ? C.psu.x1 - (s.psu?.specs.len ?? C.psu.len) : undefined,
      trayEnd: Math.min(D - R, ...zones.filter((z) => z.tray && !z.on).map((z) => z.x - 4)),
      shroud: shrouded ? { x1: shroudEnd(C), y: shroudTop(C) } : null,
    };
  }

  function caseMats(): CaseMats {
    const std = (q: THREE.MeshStandardMaterialParameters) => mat(q);
    const tone = (dl: number) => new THREE.Color(shellCol).offsetHSL(0, -0.08, dl);
    return {
      shell,
      trim: std({ color: white ? tone(0).multiplyScalar(0.74) : tone(0.008), metalness: 0.1, roughness: 0.55 }),
      inner,
      dark: std({ color: '#0d0e11', metalness: 0.2, roughness: 0.7 }),
      rubber: std({ color: white ? '#3a3c41' : '#08090a', roughness: 0.95 }),
      glass,
      frit: std({ color: white ? shellCol : '#08090b', roughness: 0.35, metalness: 0.1 }),
      metal: std({ color: '#a9aeb6', metalness: 0.85, roughness: 0.3 }),
      brass: std({ name: 'standoff', color: '#c9a24a', metalness: 0.8, roughness: 0.35 }),
      logo: std({ color: white ? '#8b9098' : '#c4c8cf', metalness: 0.4, roughness: 0.4 }),
      lamp: std({ color: '#2f7de0', roughness: 0.5 }),
      accent: std({ color: '#ece81a', roughness: 0.5 }),
      wood,
    };
  }

  /** The power supply behind the tray: its place there, for the bay round it. A longer one than usual gets a longer bay. */
  function psuBay(): PsuBay | null {
    if (!((dual && !shrouded) || C.psu.at === 'side') || (C.psu.at === 'side' && C.psu.x1 !== undefined)) return null;
    const small = !!s.psu && s.psu.specs.ff !== 'ATX';
    const [ph, pw] = small ? [64, 125] : [86, 150];
    const z0 = psuBack(ph);
    const y0 = C.psu.y ?? B - 9 - pw;
    return { x0: rx + 7, x1: rx + 9 + Math.max(s.psu?.specs.len ?? 0, Math.min(C.psu.len, 160)), y0, y1: y0 + pw, front: z0 + ph };
  }

  /** Rear fans after the first [z0, y0, z1, y1]: the back's own vent covers that one. */
  function rearRest(): FlatRect[] {
    const z = C.zones.find((q) => q.ax === 'v' && q.inw[0] > 0);
    const zs = z && s.fans[z.id];
    if (!z || !zs || zs.slots.length < 2) return [];
    const c = rowAcross(C, z, zs.size, trayZ, t);
    const h = zs.size / 2 - 4;
    return zs.slots.slice(1).map((_, i) => {
      const g = slotRect(z, zs.size, i + 1, zs.slots.length, zs.shift);
      return [c - h, g.y + 4, c + h, g.y + zs.size - 4];
    });
  }

  /** Fan rows on the floor or the shroud, seen from above [x0, z0, x1, z1], for the vents under them. */
  function floorRows(): FlatRect[] {
    return C.zones.flatMap((z) => {
      const zs = s.fans[z.id];
      if (!zs || z.ax !== 'h' || z.inw[1] >= 0) return [];
      const c = rowAcross(C, z, zs.size, trayZ, t);
      const xs = zs.slots.map((_, i) => slotRect(z, zs.size, i, zs.slots.length, zs.shift).x);
      return [[Math.min(...xs) + 4, c - zs.size / 2 + 4, Math.max(...xs) + zs.size - 4, c + zs.size / 2 - 4] as FlatRect];
    });
  }

  /** A case drawn in its own look (caseStyles.ts), its openings lined up with this build's parts. */
  function ownCase(look: NonNullable<ReturnType<typeof caseLookFor>>) {
    // White paint a shade down, or the studio light burns out its vents, seams and corners.
    if (white) shell.color.multiplyScalar(0.8);
    const st = styledCase(
      look,
      shellSize,
      caseLayout(),
      { white, colour: colour[0], side: sidePanel, open: !!opt.panelOff, fans: (id) => !!s.fans[id]?.slots.some((q) => q.on), fansOn: (id) => s.fans[id]?.slots.filter((q) => q.on).length ?? 0, rad: s.cool?.type === 'AIO' ? s.radPos : null, card: s.gpu?.specs.l, cooler: s.cool?.type === 'Air' ? s.cool.specs.h : undefined, light: () => glow('#ff2d95', 'rainbow') },
      caseMats(),
      reg,
      // Where the fans there now have a place of their own, or the ones it comes with do, the bracket for the other sizes is out.
      railSlots(C, trayZ, (z) => (z.need === 'mesh' && sidePanel !== 'mesh') || (z.ax === 'v' && (!!z.own?.[s.fans[z.id]?.size ?? 0]?.x || (!s.fans[z.id]?.slots.some((q) => q.on) && C.stock.some(([id, , q]) => id === z.id && !!z.own?.[q]?.x)))), t).map((q): RailSlot => {
        const zs = s.fans[q.zone];
        return zs?.slots.some((f) => f.on) && Number(q.line.split(':')[1]) === zs.size ? q : { ...q, idle: 1 };
      }),
    );
    cableHoles = st.cableHoles;
    group.add(st.body, st.lid);
    dustFilter(st.lid, st.paleFilter);
    mark('case');
    if (st.shroud) group.add(st.shroud);
    mark('shroud');
  }

  // ----- motherboard and what sits on it -----
  const M = s.mobo;
  let sx = 0;
  let sy = 0;
  let gy = C.bd.y + (itx ? 100 : 92);
  const gx = cardRear(C);
  let b: SlotRect | null = null;
  let slotAt: THREE.Vector3 | null = null;
  /** Where the memory sits and how far it stands off the board, so a cooler's fins and fans can clear it. */
  let ramArea: { x0: number; x1: number; y0: number; y1: number; top: number } | null = null;
  /** Highest point (z off the board) of the board's heatsinks over a footprint (case mm), for a top-down cooler. */
  let boardTop = (_x0: number, _x1: number, _y0: number, _y1: number) => 0;
  // Its colours flow across the board, in step with the memory's and the graphics card's.
  const boardLight = mat({ color: '#0c0c0e', emissive: '#ffffff', emissiveMap: hueStrip(), emissiveIntensity: 1, roughness: 0.4 });
  if (s.mobo && (moboLayoutFor(s.mobo)?.covers.some((v) => v.light) ?? true)) hueMaps.add(hueStrip());
  if (M) {
    const [bw, bh] = boardSize(M);
    b = { x: C.bd.x, y: C.bd.y, w: bw, h: bh };
    // Slots sit at fixed ATX positions; the socket sits the measured (or typical) distance above the first x16 slot.
    const at = boardPlace(M);
    sx = b.x + at.sx;
    sy = b.y + at.sy;
    const slots = at.ram.length;
    const ramX = (i: number) => b!.x + at.ram[i]!;
    const [ram0, ram1] = [b.y + at.ramY[0], b.y + at.ramY[1]];
    // The board as measured from the maker's photo (moboTraced.ts), or in its line's look (moboStyles.ts), placed at
    // its top rear corner.
    const layout = moboLayoutFor(M);
    const reg = { geo: <T extends THREE.BufferGeometry>(g: T) => (geos.add(g), g), mat: (q: THREE.MeshStandardMaterialParameters) => mat(q), tex: <T extends THREE.Texture>(t: T) => (textures.add(t), t), light: () => boardLight };
    const bs = boardSlots(M);
    const screwHoles = boardHoles(M.specs.ff).filter(([x, y]) => x < bw - 4 && y < bh - 4);
    const board = layout
      ? tracedMobo({ layout, photo: boardPhoto(M), rear: rearPhoto(M), w: b.w, h: b.h, sk: M.specs.sk, ssd: !!s.stor?.specs.m, cpu: !!s.cpu, holes: screwHoles }, reg)
      : styledMobo(
          {
            look: moboLookFor(M),
            ff: M.specs.ff,
            w: b.w,
            h: b.h,
            socket: { x: at.sx, y: at.sy, sk: M.specs.sk },
            ram: { xs: at.ram, y0: at.ramY[0], y1: at.ramY[1] },
            slots: bs.slots.map((q) => ({ y: SLOT1_MM + (q.pos - 1) * SLOT_PITCH_MM, size: q.size })),
            m2: M.specs.m2 ?? 2,
            sata: bs.sata,
            pcbWhite: M.specs.look?.pcb === 'white',
            ssd: !!s.stor?.specs.m,
            cpu: !!s.cpu,
          },
          reg,
        );
    boardTop = (x0, x1, y0, y1) => board.heightAt(x0 - b!.x, x1 - b!.x, y0 - b!.y, y1 - b!.y);
    const bx = b.x;
    const by = b.y;
    for (const ch of [...board.group.children]) {
      ch.position.add(P(bx, by, boardZ));
      group.add(ch);
    }
    // Screwed to the case's standoffs (caseParts.ts); a board on its own has none.
    if (cp.slug !== 'bench') {
      const heads = screwHoles.map(([x, y]) => {
        const g = new THREE.CylinderGeometry(2.5, 3.1, 1.6, 14).rotateX(Math.PI / 2);
        const v = P(bx + x, by + y, boardZ + 0.8);
        return g.translate(v.x, v.y, v.z);
      });
      const screws = new THREE.Mesh(mergeGeometries(heads)!, mat({ color: '#a9aeb6', metalness: 0.85, roughness: 0.3 }));
      geos.add(screws.geometry);
      for (const g of heads) g.dispose();
      group.add(screws);
    }
    const slotCol = layout ? null : (board as MoboModel).look.slot;
    mark('board');
    // Memory: sticks 133 mm long.
    const Rm = s.ram;
    {
      const ht = Rm ? (Rm.specs.ht ?? (Rm.specs.rgb ? 44 : 34)) : 4;
      ramArea = { x0: Math.min(ramX(0), ramX(slots - 1)) - 1, x1: Math.max(ramX(0), ramX(slots - 1)) + 7, y0: ram0, y1: ram1, top: boardZ + ht };
    }
    // A measured board draws its own memory slots.
    if (slotCol) {
      const slotMat = mat({ color: slotCol, roughness: 0.6 });
      const latch = mat({ color: slotCol === '#121317' ? '#3a3f49' : '#d9dbde', roughness: 0.5 });
      for (let i = 0; i < slots; i++) {
        const x = ramX(i);
        box(x, x + 6, ram0, ram1, boardZ, boardZ + 4, slotMat);
        // Clips at each end of the slot.
        box(x, x + 6, ram0 - 5, ram0, boardZ, boardZ + 8, latch);
        if (ram1 + 5 < b.y + b.h) box(x, x + 6, ram1, ram1 + 5, boardZ, boardZ + 8, latch);
      }
    }
    if (Rm) {
      // Fill slots 2 and 4 first, as boards recommend for two sticks.
      const order = Rm.specs.k === 2 && slots >= 4 ? [1, 3] : Array.from({ length: Rm.specs.k }, (_, i) => i);
      // Each stick in its line's own look (ramStyles.ts), turned so it runs down the board and stands off it.
      const look = ramLookFor(Rm);
      const len = Math.min(133, ram1 - ram0);
      // Height off the board from the maker where known; typical sticks are 34 mm, or 44 mm with a light bar.
      const ht = Rm.specs.ht ?? (Rm.specs.rgb ? 44 : 34);
      // Frosted plastic lit from inside, the colours running along it and drifting like the styled fans' strips.
      const ramLight = Rm.specs.rgb ? mat({ color: '#2a2d33', emissive: '#ffffff', emissiveMap: hueStrip(), emissiveIntensity: 1, roughness: 0.4 }) : null;
      if (ramLight) hueMaps.add(hueStrip());
      const first = styledRam(
        { look, len, h: ht - SEAT, colour: Rm.specs.c, rgb: !!Rm.specs.rgb },
        { geo: (g) => (geos.add(g), g), mat: (q) => mat(q), light: () => ramLight! },
      );
      for (const i of order) {
        const x = ramX(i) - 0.5;
        const stick = first.clone();
        // Local x runs down the board, y off it, z across the slot row (mirrored, so the stick fills x to x + 7).
        stick.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0)));
        stick.position.copy(P(x + STICK_T, ram0, boardZ + 4));
        // Tells the sticks from the slots they sit in, for the part pages (partModel.ts).
        stick.userData.stick = true;
        group.add(stick);
      }
    }
    mark('ram');
    // The card plugs into the first x16 slot, below the socket, in small cases too (it used to be drawn at a fixed
    // height there, which put it through the CPU cooler).
    const slotY = b.y + SLOT1_MM + ((M.specs.pcie ?? 1) - 1) * SLOT_PITCH_MM;
    gy = Math.round(slotY - 6);
    slotAt = P(b.x + at.slotX + PCIE_X16_MM / 2, slotY, boardZ + 10);
  }
  mark('board');
  if (s.stor && !s.stor.specs.m) {
    // 2.5"/3.5" drive cage under the shroud, at the front.
    // With the power supply at the front (Lancool 207) the drives lie on the floor behind it.
    const steel = () => mat({ color: '#3a3f4a', metalness: 0.6, roughness: 0.4 });
    if (C.dr) {
      // An ATX power supply hangs in front of that place in a small case: the drive then stands under it.
      const [x0, x1, y0, y1, z0, z1] = C.dr;
      const dy = C.psu.sw && W_?.specs.ff === 'ATX' ? (C.psu.y ?? 0) + W_.specs.len + 3 - y0 : 0;
      box(x0, x1, y0 + dy, y1 + dy, z0, z1, steel());
    } else if (C.psu.x1 !== undefined) box(rx + 40, rx + 150, B - 30, B - 4, midZ - 50, midZ + 50, mat({ color: '#3a3f4a', metalness: 0.6, roughness: 0.4 }));
    else box(D - 150, D - 40, B - 80, B - 54, midZ - 50, midZ + 50, mat({ color: '#3a3f4a', metalness: 0.6, roughness: 0.4 }));
  }
  mark('drive');

  // ----- fans -----
  const fanGeo = new Map<string, FanGeometry>();
  const fanParts = (size: number, bare: boolean, depth = 25) => {
    const key = `${size}:${bare ? 1 : 0}:${depth}`;
    let f = fanGeo.get(key);
    if (f) return f;
    f = fanGeometry(size, depth, bare);
    for (const g of [f.frame, f.stator, f.blade, f.hub, f.ring]) geos.add(g);
    fanGeo.set(key, f);
    return f;
  };

  /**
   * Turn a fan (built facing +z, open blade side at -z, struts at +z, pushing air towards +z) to blow along `flow`.
   * A standard fan takes air in at the open blade side and lets it out past the struts. A reverse-blade fan is the
   * other way round: it is turned so the struts face upstream and the open blade side faces where the air goes, with
   * mirror-image blades spinning the same way, so it still blows along `flow`.
   */
  const orientFan = (g: THREE.Object3D, flow: THREE.Vector3, rev: boolean, rotor: THREE.Object3D | null | undefined) => {
    const f = flow.clone().normalize();
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), rev ? f.negate() : f);
    if (rev) {
      g.scale.x = -1;
      if (rotor) rotor.userData.dir = -1;
    }
  };
  /**
   * The maker's model to draw for a case fan position, once it has loaded (the viewer loads it and rebuilds): the one
   * chosen for that position, else the fans picked under Case Fans, or the same line's 120 or 140 mm fan when the
   * position is the other size (so 120 mm NF-A12x25 G2 fans also show as NF-A14x25 G2 in 140 mm positions).
   */
  const cadFor = (zs: FanZoneState): THREE.Group | null => {
    if (zs.model === 'none') return null;
    const slug = zs.model ?? cadFanForSize(s.fan?.slug, zs.size);
    return slug && cadSize(slug) === zs.size ? cadModel(slug) : null;
  };
  /**
   * A fan centred on a case-frame point, blowing along `flow` (model space). The open blade side faces where the air
   * comes from and the struts sit on the outlet side, as on a real fan; `rev` (reverse-blade fans) swaps the sides, see
   * orientFan. `bare` leaves out the square frame (fans in a graphics card shroud).
   */
  /** One canvas for every TL LCD fan's screen in this build (they show the same default screen). */
  let fanScreen: THREE.Texture | null | undefined;
  const fanScreenTex = () => {
    if (fanScreen !== undefined) return fanScreen;
    const cv = document.createElement('canvas');
    paintScreen(cv, FAN_LCD, null);
    fanScreen = new THREE.CanvasTexture(cv);
    fanScreen.colorSpace = THREE.SRGBColorSpace;
    textures.add(fanScreen);
    return fanScreen;
  };
  const addFan = (size: number, slot: FanSlot, x: number, y: number, z: number, flow: THREE.Vector3, o: { frameColor?: string; bladeColor?: string; bare?: boolean; cad?: THREE.Group | null; rev?: boolean; depth?: number; tall?: number; look?: FanLookId | null; row?: THREE.Vector3; phase?: number; seg?: { i: number; n: number } } = {}) => {
    /**
     * Puts the fan in place. `tall` (mm) draws it that tall away from the board (model z), for a cooler's round-frame
     * fan that stands shorter there than its size.
     */
    const place = (g: THREE.Object3D) => {
      let o2 = g;
      if (o.tall && o.tall < size) {
        o2 = new THREE.Group();
        o2.add(g);
        o2.scale.z = o.tall / size;
      }
      o2.position.copy(P(x, y, z));
      group.add(o2);
    };
    if (o.cad) {
      // Geometry and materials belong to the shared model cache, so they are not added to geos/mats for disposal.
      const g = o.cad.clone(true);
      const rotor = g.getObjectByName('rotor');
      if (rotor) {
        rotor.userData.dir = 1;
        rotors.push(rotor);
      }
      orientFan(g, flow, !!o.rev, rotor);
      place(g);
      return;
    }
    if (o.look) {
      // A popular fan drawn in its own look (fanStyles.ts). Its local x is turned to run along the row, so lights on
      // the joining edges line up from fan to fan.
      // Drawn at its real thickness (28 mm TL, Air Fusion, SL V2 120): see slotFan for where it sits.
      // A reverse fan is mirrored across its local x, so a one-piece frame's segments count from the other end.
      const zA = flow.clone().normalize();
      if (o.rev) zA.negate();
      const xA = (o.row ?? new THREE.Vector3(1, 0, 0)).clone();
      // Seen face-on through the glass, a fan stands with its name the right way up: that turns it end for end, so the
      // row's segments and its running gradient count from the other end too.
      const turned = zA.z < -0.99 && Math.abs(xA.x) > 0.99;
      if (turned) xA.negate();
      const seg = o.seg && !!o.rev !== turned ? { i: o.seg.n - 1 - o.seg.i, n: o.seg.n } : o.seg;
      const sf = styledFan(o.look, size, o.depth ?? lookDepth(o.look, size), slot, (turned ? -1 : 1) * (o.phase ?? 0), {
        geo: (g) => (geos.add(g), g),
        mat: (m) => (mats.add(m), m),
        screen: fanScreenTex,
      }, seg, !!o.rev);
      for (const t of sf.hueMaps) hueMaps.add(t);
      sf.rotor.userData.dir = 1;
      rotors.push(sf.rotor);
      xA.addScaledVector(zA, -xA.dot(zA));
      if (xA.lengthSq() < 1e-6) xA.set(0, 1, 0).addScaledVector(zA, -zA.y);
      xA.normalize();
      const yA = new THREE.Vector3().crossVectors(zA, xA);
      sf.group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xA, yA, zA));
      if (o.rev && !sf.ownReverse) {
        sf.group.scale.x = -1;
        sf.rotor.userData.dir = -1;
      }
      // In a row that runs up the case the fan lies on its side; its label is still put the right way up.
      const tag = sf.group.getObjectByName(BACK_LABEL);
      if (tag) {
        sf.group.updateMatrixWorld(true);
        const up = new THREE.Vector3(0, 1, 0).applyQuaternion(tag.parent!.getWorldQuaternion(new THREE.Quaternion()).invert());
        if (Math.hypot(up.x, up.y) > 0.5) tag.rotation.z = Math.atan2(up.y, up.x) - Math.PI / 2;
      }
      sf.group.traverse((m) => ((m as THREE.Mesh).isMesh && ((m as THREE.Mesh).castShadow = true)));
      place(sf.group);
      return;
    }
    const f = fanParts(size, !!o.bare, o.depth);
    // The Flux Pro Noctua Edition's own fans: Noctua's tan frames and brown blades.
    const noctua = slot.color === 'Beige' && caseLookFor(s.case?.slug ?? '') === 'flux-pro-noctua';
    const fc = o.frameColor ?? (noctua ? '#d9c7a7' : FAN_COLORS[slot.color]);
    const frameM = mat({ color: fc, roughness: 0.55, metalness: 0.1, side: THREE.DoubleSide });
    const lit = slot.rgb !== 'none';
    // Black blades are a shade lighter than the frame so their shape reads; RGB fans have milky see-through blades.
    const bladeM = lit
      ? mat({ color: slot.color === 'Black' ? '#30343d' : fc, emissive: slot.rgb === 'rainbow' ? '#000000' : slot.glow, emissiveIntensity: 0.55, roughness: 0.35, transparent: true, opacity: 0.82, side: THREE.DoubleSide })
      : mat({ color: o.bladeColor ?? (noctua ? '#5d4032' : slot.color === 'Black' ? '#262931' : fc), roughness: 0.5, metalness: 0.05, side: THREE.DoubleSide });
    // The AI photo's reference picture lights translucent blades in the fan's colour, as RGB fans look in photos.
    if (lit) bladeM.userData.glow = slot.rgb === 'rainbow' ? '#ff2d95' : slot.glow;
    const g = new THREE.Group();
    const fm = new THREE.Mesh(f.frame, frameM);
    fm.castShadow = true;
    g.add(fm, new THREE.Mesh(f.stator, frameM));
    const rotor = new THREE.Group();
    for (let i = 0; i < f.blades; i++) {
      const bm = new THREE.Mesh(f.blade, bladeM);
      bm.rotation.z = (i * Math.PI * 2) / f.blades;
      rotor.add(bm);
    }
    rotor.add(new THREE.Mesh(f.hub, lit ? glow(slot.glow, slot.rgb) : frameM));
    rotor.userData.dir = 1;
    rotors.push(rotor);
    g.add(rotor);
    if (lit) {
      const gm = glow(slot.glow, slot.rgb);
      for (const zz of [-f.depth / 2 + 3, f.depth / 2 - 3]) {
        const ring = new THREE.Mesh(f.ring, gm);
        ring.position.z = zz;
        g.add(ring);
      }
    }
    orientFan(g, flow, !!o.rev, rotor);
    place(g);
  };

  /** Every case fan that is on, for the airflow. */
  const flowFans: FlowFan[] = [];

  // The radiator, if any: it takes the spot against the case wall (or bracket) and its fans move to its inner side.
  const L = s.cool;
  const rp = s.radPos;
  const rz: Zone | null = L && L.type === 'AIO' && L.specs.r && rp && s.fans[rp] ? (C.zones.find((q) => q.id === rp) ?? null) : null;
  const radT = L?.specs.t ?? 27;
  const radCount = rz && L?.specs.r ? radFans(L.specs.r) : 0;
  /** A position that only exists with another side panel (the North's mesh-panel bracket) is left empty. */
  // A position the card's mount rules out (NR200P left side with a vertical card) is left empty too.
  const hidden = (z: Zone) => (z.need === 'mesh' && sidePanel !== 'mesh') || rowBlocked(z, s.fans) || zoneBlockedByGpu(cp, z, s.gpuMount) || zoneBlockedByCooler(cp, z, s.cool, s.ram) || zoneBlockedByPsu(z, W_);

  /**
   * What fan slot i of a position draws: the maker's model, a look of its own (and its share of a one-piece frame), and
   * its frame thickness (mm). The radiator's fans are the ones the AIO comes with, in their own look where we have it,
   * unless a fan model is picked for that position; otherwise the position's fan model, or the fans picked under Case
   * Fans, or the ones that came with the case. Thickness comes from the catalogue (the AIO's `ft`, the fan's `t`), else the look, else 25 mm.
   */
  const slotFan = (z: Zone, i: number): { cad: THREE.Group | null; look: FanLookId | null; seg?: { i: number; n: number }; d: number } => {
    const zs = s.fans[z.id]!;
    const withRad = z === rz && i < radCount;
    const aio = withRad && !zs.model ? aioFanLookFor(L?.slug, zs.size) : null;
    const own = withRad && !zs.model ? coolerCadFan(L?.slug) : null;
    const cad = aio ? null : own ? cadModel(own) : cadFor(zs);
    // The case's own fans, until others are picked. Lights turned on for a fan that has none make it another, plain fan.
    const came = withRad || zs.model || s.fan ? null : caseFanLookFor(cp.slug, C.stock, z.id, zs.size);
    const stock = came && LOOK_INFO[came].unlit && zs.slots[i]!.rgb !== 'none' ? null : came;
    let look = aio ?? (cad || zs.model === 'none' ? null : (stock ?? fanLookFor(zs.model ?? s.fan?.slug, zs.size)));
    // A one-piece frame (FOBR 360, Air Fusion 3, Thermaltake and Thermalright unibody AIO fans) only where the position
    // takes exactly its fans, all on and all on the radiator or all off it; elsewhere it can't be fitted, so a plain fan
    // is drawn. An AIO's own unibody covers its radiator's fans, the first ones of the row.
    const uni = look ? LOOK_INFO[look].uni : undefined;
    let seg: { i: number; n: number } | undefined;
    if (uni) {
      const n = aio ? radCount : zs.slots.length;
      const radAll = aio || z !== rz || radCount === 0 || radCount >= n;
      if (n !== uni || !zs.slots.slice(0, n).every((q) => q.on) || !radAll) look = null;
      else {
        // Its place along the row (model x, or case y going down), whichever end the zone counts from.
        const at = (k: number) => {
          const r = slotRect(z, zs.size, k, zs.slots.length, zs.shift);
          return alongX(z) ? r.x : r.y;
        };
        seg = { i: zs.slots.slice(0, n).filter((_, k) => at(k) < at(i)).length, n };
      }
    }
    const d = aio ? (L?.specs.ft ?? lookDepth(aio, zs.size)) : cad ? 25 : (s.thick?.[z.id] ?? (look && look !== 'case-argb' ? lookDepth(look, zs.size) : (z.own?.[zs.size]?.t ?? 25)));
    return { cad, look, seg, d };
  };
  /**
   * How far (mm) a fan thicker than its edge-on position's outline moves into the case, so its outer face stays where a
   * 25 mm fan's would be: against the wall, or 1 mm clear of the radiator.
   */
  const thickShift = (z: Zone, d: number, size: number) => (z.ax === 'v' ? Math.max(0, (d - (z.own?.[size]?.t ?? z.w ?? 25)) / 2) : z.ax === 'h' ? Math.max(0, (d - (z.h ?? 25)) / 2) : 0);

  /** Depth across the case (z, mm) of the centre of a fan in this zone, d mm thick. */
  const fanZ = (z: Zone, size: number, withRad: boolean, d = 25) => {
    const r = withRad ? radT + 1 : 0;
    // Behind the tray: against the far side panel, or in front of a radiator mounted there.
    if (z.back) return backWall(z, t) + r + d / 2;
    // Bracket beside the board, set just behind the tray plane (so a long graphics card clears it): fans face the
    // glass with any radiator behind them.
    // A fan thicker than the room behind the tray plane comes forward so it stays inside the case.
    if (z.on) return trayZ - onTray(z.on) + 0.5 + d / 2;
    if (z.tray && withRad && z.czRad !== undefined) return trayRadBack(z.czRad) + r + d / 2;
    if (z.tray && z.cz != null) return z.cz + 12.5 - d / 2;
    if (z.tray) return Math.max(trayZ - 2 - d / 2, t + 1 + (C.ft != null ? r : 0) + d / 2);
    // Brackets just inside a side panel.
    if (z.ax === 'fh' || z.ax === 'fv') return panelWall(z, W, t) - r - d / 2;
    // A bracket outside the back (SUP 01) isn't held in by the sides.
    if (z.x < 0) return z.cz ?? midZ;
    // Edge mounts (front, top, rear, bottom) sit across the main chamber.
    return rowAcross(C, withRad && z.czRad ? { ...z, cz: z.czRad } : z, size, trayZ, t);
  };
  /** How far fans across the front corner are turned from facing the glass towards facing the back (radians), with its sine and cosine. */
  const turnOf = (z: Zone) => {
    const a = ((z.turn?.a ?? 45) * Math.PI) / 180;
    return { a, sin: Math.sin(a), cos: Math.cos(a) };
  };
  /** Unit vector (model space) pointing into the case from this zone's mount. */
  const inwardOf = (z: Zone) => {
    // Turned across the front corner (H6 Flow): in towards the back and the glass.
    if (z.turn) return new THREE.Vector3(-turnOf(z).sin, 0, turnOf(z).cos);
    if (z.ax[0] !== 'f') return new THREE.Vector3(z.inw[0], -z.inw[1], 0);
    // Fans behind the tray, and tray brackets, draw from the far side; side-panel brackets from the panel.
    return new THREE.Vector3(0, 0, z.back || z.tray ? 1 : -1);
  };

  /** A box in case mm: [x0, x1, y0, y1, z0, z1]. */
  type Ext = [number, number, number, number, number, number];
  const shroudY = shroudTop(C);
  /**
   * How far (mm) a floor position's fans and radiator rise to sit on top of the power supply shroud, where the
   * position's outline dips a few mm into it (the shroud's height is typical, not measured, so the two can disagree).
   */
  const lift = (z: Zone) => {
    if (!shrouded || z.ax !== 'h' || z.inw[1] >= 0 || z.x >= shroudEnd(C)) return 0;
    const dip = z.y + (z.h ?? 25) - shroudY;
    return dip > 0 && dip <= 6 ? dip : 0;
  };
  /** Along x (top, bottom, flat side brackets) or along y (front, rear, upright side brackets). */
  const alongX = (z: Zone) => z.ax === 'h' || z.ax === 'fh';
  /** Where a fan of this zone sits (case mm), as drawn below, its row slid d mm along the rail. */
  const fanExt = (z: Zone, size: number, i: number, n: number, shift: number | undefined, d: number): Ext => {
    const g = { ...slotRect(z, size, i, n, shift) };
    if (alongX(z)) g.x += d;
    else g.y += d;
    g.y -= lift(z);
    const ft = slotFan(z, i).d;
    const ts = thickShift(z, ft, size);
    const [cx, cy, cz] = [g.x + g.w / 2 + Math.sign(z.inw[0]) * (z.ax === 'v' ? ts : 0), g.y + g.h / 2 + Math.sign(z.inw[1]) * (z.ax === 'h' ? ts : 0), fanZ(z, size, false, ft)];
    // Kept a little wider than the frame: the turned blades' boxes, as the fit tests measure the fan, reach about
    // 3.5 mm past it each way.
    const e = size / 2 + 4;
    // Screw rims, pads and light strips stand up to 0.6 mm proud of the frame.
    const f = ft / 2 + 0.6;
    if (z.ax === 'v') return [cx - f, cx + f, cy - e, cy + e, cz - e, cz + e];
    if (z.ax === 'h') return [cx - e, cx + e, cy - f, cy + f, cz - e, cz + e];
    return [cx - e, cx + e, cy - e, cy + e, cz - f, cz + f];
  };
  /** Overlap volume of two boxes, counting only overlaps over 0.5 mm every way (as the fit tests do). */
  const hit = (a: Ext, b: Ext) => {
    const d = [0, 2, 4].map((k) => Math.min(a[k + 1]!, b[k + 1]!) - Math.max(a[k]!, b[k]!));
    return d.every((v) => v > 0.5) ? d[0]! * d[1]! * d[2]! : 0;
  };
  /** Length (mm) of a position's rail: top and bottom as measured, others as long as the longest fan row it takes. */
  const railLen = (z: Zone) => (z.ax === 'h' && z.w ? z.w : Math.max(...Object.entries(z.opts).map(([k, n]) => Number(k) * n)));
  /**
   * The radiator's outline (case mm) in its zone, slid `slide` mm along its rail: the core under its fans, an end tank
   * past each end (from the maker's full length, or about 18 mm when that isn't known) where the case has room, and its depth across the case.
   */
  const radGeom = (z: Zone, slide: number) => {
    const fz = s.fans[z.id]!;
    const rr = { ...radiatorRect(z, L!.specs.r!, fz.size, fz.slots.length, fz.shift, radT) };
    // The thickest fan of the position: a radiator on a tray bracket sits behind all of them.
    const rfd = Math.max(...fz.slots.map((_, i) => slotFan(z, i).d));
    const long = rr.w > rr.h;
    if (long) rr.x += slide;
    else rr.y += slide;
    rr.y -= lift(z);
    const face = z.ax[0] === 'f';
    let z0: number;
    let z1: number;
    if (z.turn) {
      // Across the corner: drawn square to the case round the middle of its spot, then turned with it (turnCorner).
      rr.x = z.turn.x - (radT / 2 - 12.5) * turnOf(z).sin - rr.w / 2;
      const c = z.turn.z + (radT / 2 - 12.5) * turnOf(z).cos;
      [z0, z1] = [c - radT / 2, c + radT / 2];
    } else if (z.back) [z0, z1] = [backWall(z, t), backWall(z, t) + radT];
    else if (z.tray) {
      // Behind the fans. In a measured case too shallow behind the tray for both, they stand out into the main chamber.
      const front = z.cz != null ? z.cz + 12.5 : trayZ - 2;
      z0 = z.czRad !== undefined ? trayRadBack(z.czRad) : Math.max(t + 1, front - rfd - 1 - radT);
      z1 = C.ft != null ? z0 + radT : trayZ - 2 - rfd - 1;
    } else if (face) [z0, z1] = [panelWall(z, W, t) - radT, panelWall(z, W, t)];
    else {
      const cz = fanZ(z, fz.size, true);
      [z0, z1] = [cz - fz.size / 2 - 2, cz + fz.size / 2 + 2];
    }
    const [a0, a1] = long ? [rr.x, rr.x + rr.w] : [rr.y, rr.y + rr.h];
    const [lo, hi] = long ? [rx + R + 1, D - R - 1] : [R + 1, B - R - 1];
    const tk = radTank(L!);
    const t0: [number, number] = a0 - lo >= 8 ? [Math.max(lo, a0 - tk), a0] : [a0, a0 + tk];
    const t1: [number, number] = hi - a1 >= 8 ? [a1, Math.min(hi, a1 + tk)] : [a1 - tk, a1];
    // What it takes up, for checking what it runs into: the radiator with its end tanks, and its own fans on the inner
    // side (over the core only).
    const fanD = fanZ(z, fz.size, true, rfd);
    const [c0, c1] = [t0[1], t1[0]];
    let ext: Ext[];
    if (z.ax === 'v') {
      const [f0, f1] = z.radIn ? [z.x, z.x + rfd] : z.inw[0] < 0 ? [rr.x - rfd - 1, rr.x] : [rr.x + rr.w, rr.x + rr.w + rfd + 1];
      ext = [[rr.x, rr.x + rr.w, t0[0], t1[1], z0, z1], [f0, f1, c0, c1, z0, z1]];
    } else if (z.ax === 'h') {
      const [f0, f1] = z.inw[1] > 0 ? [rr.y + rr.h, rr.y + rr.h + rfd + 1] : [rr.y - rfd - 1, rr.y];
      ext = [[t0[0], t1[1], rr.y, rr.y + rr.h, z0, z1], [c0, c1, f0, f1, z0, z1]];
    } else {
      const fd: [number, number] = [fanD - rfd / 2, fanD + rfd / 2];
      ext = long
        ? [[t0[0], t1[1], rr.y, rr.y + rr.h, z0, z1], [c0, c1, rr.y, rr.y + rr.h, ...fd]]
        : [[rr.x, rr.x + rr.w, t0[0], t1[1], z0, z1], [rr.x, rr.x + rr.w, c0, c1, ...fd]];
    }
    if (z.turn) {
      // The box round the turned radiator and its fans.
      const { sin, cos } = turnOf(z);
      const half = (w: number, d: number) => [(w * cos + d * sin) / 2, (w * sin + d * cos) / 2] as const;
      const [cx, cz] = [rr.x + rr.w / 2, (z0 + z1) / 2];
      const n = (radT + rfd) / 2 + 1;
      const [fx, fz0] = [cx - n * sin, cz + n * cos];
      const [ex, ez] = half(rr.w, radT);
      const [gx, gz] = half(fz.size, rfd);
      ext = [[cx - ex, cx + ex, t0[0], t1[1], cz - ez, cz + ez], [fx - gx, fx + gx, c0, c1, fz0 - gz, fz0 + gz]];
    }
    return { rr, long, face, z0, z1, t0, t1, ext };
  };
  /**
   * Radiators and fans sit on slotted rails, and a builder slides them along until they clear each other: a front
   * radiator's end tank and the first top fan meet in the front-top corner, a bottom radiator's tank and the power
   * supply shroud. First the radiator slides (up to 30 mm either way, staying on its rail), then any fan row of another
   * position that still runs into it slides along its own rail, if the user hasn't placed that row. Each moves the
   * least that clears the most; nothing moves when nothing is in the way.
   */
  let radSlide = 0;
  const rowSlide: Record<string, number> = {};
  if (rz && L?.specs.r && !hidden(rz)) {
    const toCase = (b: THREE.Box3): Ext => [b.min.x + D / 2, b.max.x + D / 2, H / 2 - b.max.y, H / 2 - b.min.y, b.min.z + W / 2, b.max.z + W / 2];
    const parts: Ext[] = group.children
      .filter((o) => ['board', 'ram', 'psu', 'shroud'].includes(o.userData.part as string))
      .flatMap((o) => (o.updateMatrixWorld(), boardBoxes(o)).map(toCase));
    /** Fans of a position, its row slid d mm. Spare fans in the radiator's own row are left to the user. */
    const rowExts = (z: Zone, d: number) => {
      const zs = s.fans[z.id];
      if (!zs || hidden(z) || z === rz) return [];
      return zs.slots.flatMap((f, i) => (f.on ? [fanExt(z, zs.size, i, zs.slots.length, zs.shift, d)] : []));
    };
    const fanBoxes = C.zones.flatMap((z) => rowExts(z, 0));
    const cost = (ext: Ext[], against: Ext[]) => against.reduce((n, o) => n + ext.reduce((m, e) => m + hit(e, o), 0), 0);
    /** Least slide in [min, max] (mm) that leaves the lowest cost, trying 1 mm steps outwards from no slide. */
    const leastSlide = (min: number, max: number, c: (d: number) => number) => {
      let [best, at] = [c(0), 0];
      for (let d = 1; d <= 30 && best > 0; d++)
        for (const sl of [-d, d]) {
          if (sl < min - 0.01 || sl > max + 0.01) continue;
          const v = c(sl);
          if (v < best) [best, at] = [v, sl];
        }
      return at;
    };
    const r0 = alongX(rz) ? rz.x : rz.y;
    const caseEnd = alongX(rz) ? D - R - 1 : B - R - 1;
    const base = radGeom(rz, 0);
    const [a0, a1] = base.long ? [base.rr.x, base.rr.x + base.rr.w] : [base.rr.y, base.rr.y + base.rr.h];
    const [e0, e1] = base.long ? [base.ext[0]![0], base.ext[0]![1]] : [base.ext[0]![2], base.ext[0]![3]];
    // Stay on the rail, and inside the case.
    const min = Math.max(r0 - a0, R + 1 - e0);
    const max = Math.min(r0 + railLen(rz) - a1, caseEnd - e1);
    radSlide = leastSlide(Math.min(0, min), Math.max(0, max), (d) => cost(radGeom(rz, d).ext, [...parts, ...fanBoxes]));
    const rad = radGeom(rz, radSlide).ext;
    for (const z of C.zones) {
      const zs = s.fans[z.id];
      if (!zs || zs.shift !== undefined || !rowExts(z, 0).some((e) => rad.some((r) => hit(e, r)))) continue;
      const n = zs.slots.length;
      // Top and bottom rows start centred on their rail; the others start at its first end.
      const slack = z.ax === 'h' ? railSlack(z, zs.size, n) : Math.max(0, railLen(z) - zs.size * n);
      const [lo, hi] = z.ax === 'h' ? [-slack / 2, slack / 2] : [0, slack];
      rowSlide[z.id] = leastSlide(lo, hi, (d) => cost(rowExts(z, d), [...rad, ...parts]));
    }
  }

  /** Centre (case mm) of a position's fan i. */
  const fanSpot = (z: Zone, i: number) => {
    const zs = s.fans[z.id]!;
    const off = z === rz ? radFanOffset(z, radT) : { dx: 0, dy: 0 };
    const withRad = z === rz && i < radCount;
    const g = slotRect(z, zs.size, i, zs.slots.length, zs.shift);
    // Slid along the rail to clear the radiator (see radSlide), and up onto the shroud (see lift).
    const along = withRad ? radSlide : z === rz ? 0 : (rowSlide[z.id] ?? 0);
    const { d } = slotFan(z, i);
    const ts = thickShift(z, d, zs.size);
    const ahead = withRad ? radT + 1 : 0;
    const cx = z.turn ? z.turn.x - ahead * turnOf(z).sin : g.x + g.w / 2 + (withRad ? off.dx : 0) + (alongX(z) ? along : 0) + (z.ax === 'v' ? Math.sign(z.inw[0]) * ts : 0);
    const cy = g.y + g.h / 2 + (withRad ? off.dy : 0) + (alongX(z) ? 0 : along) - lift(z) + (z.ax === 'h' ? Math.sign(z.inw[1]) * ts : 0);
    const cz = z.turn ? z.turn.z + ahead * turnOf(z).cos : fanZ(z, zs.size, withRad, d);
    return { x: cx, y: cy, z: cz };
  };

  for (const z of C.zones) {
    const zs = s.fans[z.id];
    if (!zs || hidden(z)) continue;
    zs.slots.forEach((f, i) => {
      if (!f.on) return;
      const withRad = z === rz && i < radCount;
      const { cad, look, seg, d } = slotFan(z, i);
      const { x: cx, y: cy, z: cz } = fanSpot(z, i);
      const inward = inwardOf(z);
      // Air goes inward for intake, outward for exhaust.
      const flow = zs.dir === 'in' ? inward.clone() : inward.clone().negate();
      // Rows run along x in case mm (model x) or down y (model -y).
      const row = alongX(z) ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, -1, 0);
      // The AIO's own fans are standard-blade; the position's reverse setting is for the fans picked there.
      const rev = !!s.reverse?.[z.id] && !(withRad && !zs.model && aioFanLookFor(L?.slug, zs.size));
      if (f.rgb !== 'none' && !cad && !(look && LOOK_INFO[look].unlit)) fanLights.push({ row: z.id, at: P(cx, cy, cz), flow: flow.clone(), size: zs.size, depth: d, colour: f.rgb === 'rainbow' ? null : f.glow });
      addFan(zs.size, f, cx, cy, cz, flow, { cad, rev, look, row, phase: (seg?.i ?? i) / 3, seg, depth: d });
      group.children[group.children.length - 1]!.userData.zone = z.id;
      flowFans.push({ at: P(cx, cy, cz), dir: flow.clone(), size: zs.size, intake: zs.dir === 'in', rad: withRad ? radT + 2 : 0 });
    });
  }

  mark('fans');
  // What each row is screwed to, in cases without a look of their own.
  if (plainKit && plainAt) {
    for (const z of C.zones) {
      const zs = s.fans[z.id];
      if (!zs || hidden(z)) continue;
      const spots = zs.slots.map((f, i) => ({ ...fanSpot(z, i), on: f.on }));
      fanMount(plainKit, plainAt, { z, spots, size: zs.size, d: Math.max(...zs.slots.map((_, i) => slotFan(z, i).d)), rad: z === rz && L?.specs.r ? radGeom(z, radSlide).ext[0]! : null }, corner);
    }
    const mounts = new THREE.Group();
    plainKit.flush(mounts);
    group.add(mounts);
    mark('case');
  }

  // ----- radiator -----
  /** Where the radiator's core and end tanks are drawn, and where the tubes leave it. */
  let radTube: { at: THREE.Vector3; dir: THREE.Vector3; across: THREE.Vector3 } | null = null;
  if (rz && L?.specs.r && !hidden(rz)) {
    // The fins cover the fan row; the end tanks stick out past it at both ends, so the tubes leave clear of the fans.
    const { rr, long, z0, z1, t0, t1 } = radGeom(rz, radSlide);
    const drawnFrom = group.children.length;
    // White versions of an AIO have a white radiator (see aioWhite).
    const white = aioWhite(L);
    const [c0, c1] = [t0[1], t1[0]];
    // Its frame: u along the row, w towards its fans (the inner side), v whichever way is left.
    const alongRow = long ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, -1, 0);
    const toFans = rz.turn ? new THREE.Vector3(0, 0, 1) : inwardOf(rz);
    const middle = long ? P((c0 + c1) / 2, rr.y + rr.h / 2, (z0 + z1) / 2) : P(rr.x + rr.w / 2, (c0 + c1) / 2, (z0 + z1) / 2);
    const zs = s.fans[rz.id]!;
    const { radiator, screws } = buildRadiator(
      {
        core: c1 - c0,
        tanks: [t0[1] - t0[0], t1[1] - t1[0]],
        width: zs.size,
        thick: radT,
        white,
        brand: L.brand,
        fan: zs.size,
        fansAt: Array.from({ length: radCount }, (_, i) => (long ? rr.x : rr.y) + ((i + 0.5) * (long ? rr.w : rr.h)) / radCount - (c0 + c1) / 2),
        headsAt: 1 + slotFan(rz, 0).d,
      },
      { geo: (g) => (geos.add(g), g), mat },
    );
    const stand = new THREE.Matrix4().makeBasis(alongRow, new THREE.Vector3().crossVectors(toFans, alongRow), toFans).setPosition(middle);
    screws.userData.part = 'screws';
    for (const o of [radiator, screws]) {
      o.applyMatrix4(stand);
      group.add(o);
    }

    // Tubes leave the end tank the user picked (or the recommended one), from the face towards the inside of the case.
    const end = effectiveTubeEnd(rz, s.radTubes);
    const atFar = end === 'bottom' || end === 'front';
    // On an upright or angled radiator, just outside the middle of the tank, so the tubes clear the frame of the fan next to it.
    const [ta, tb] = atFar ? t1 : t0;
    const along = (ta + tb) / 2 + (rz.ax === 'v' ? (atFar ? 1 : -1) * Math.min(3, Math.max(0, (tb - ta) / 2 - 4)) : rz.turn ? (atFar ? 1 : -1) * Math.max(0, (tb - ta) / 2 - 6) : 0);
    let px: number;
    let py: number;
    let pz: number;
    let dir: THREE.Vector3;
    if (rz.ax === 'v') {
      [px, py, pz] = [rz.inw[0] < 0 ? rr.x : rr.x + rr.w, along, (z0 + z1) / 2];
      dir = new THREE.Vector3(Math.sign(rz.inw[0]) || -1, 0, 0);
    } else if (rz.ax === 'h') {
      [px, py, pz] = [along, rz.inw[1] > 0 ? rr.y + rr.h : rr.y, (z0 + z1) / 2];
      dir = new THREE.Vector3(0, rz.inw[1] > 0 ? -1 : 1, 0);
    } else {
      const toward = rz.back || rz.tray ? 1 : -1;
      [px, py, pz] = long ? [along, rr.y + rr.h / 2, toward > 0 ? z1 : z0] : [rr.x + rr.w / 2, along, toward > 0 ? z1 : z0];
      dir = new THREE.Vector3(0, 0, toward);
    }
    // The two fittings sit side by side across the end tank: across the radiator's width, square to the way they point.
    const across = rz.ax === 'v' || rz.ax === 'h' ? new THREE.Vector3(0, 0, 1) : long ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    radTube = { at: P(px, py, pz), dir, across };
    if (rz.turn) {
      // Turn it about its own upright axis, to face the glass and the back like the fans on it.
      const up = new THREE.Vector3(0, 1, 0);
      const at = P(rr.x + rr.w / 2, 0, (z0 + z1) / 2).setY(0);
      const spin = (v: THREE.Vector3) => v.sub(at).applyAxisAngle(up, -turnOf(rz).a).add(at);
      for (const o of group.children.slice(drawnFrom)) (spin(o.position), o.rotateOnWorldAxis(up, -turnOf(rz).a));
      spin(radTube.at);
      for (const v of [dir, across]) v.applyAxisAngle(up, -turnOf(rz).a);
    }
  }

  mark('radiator');

  // ----- CPU cooler -----
  // Drawn from the cooler's look in the catalogue: one or two towers of fins (or a top-down cooler), its fans in the
  // maker's sizes and colours, the top cover and any display on it. Coolers without a look get a plain single tower.
  const measured = L ? COOLER_LOOKS[L.slug] : undefined;
  if (b && L && L.type === 'Air' && measured) {
    // Its frame: x up in the case, y off the board, z towards the front of the case.
    const at = (x: number, y: number, z: number) => P(sx + z, sy - x, boardZ + y);
    const turn = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)).setPosition(at(0, 0, 0));
    const top = C.zones.find((z) => z.ax === 'h' && z.inw[1] > 0);
    const topFans = !!top && !!s.fans[top.id]?.slots.some((f) => f.on);
    const hs = measuredCooler(measured[0], measured[1], {
      h: Math.min(L.specs.h ?? 155, W - boardZ - 8),
      ram: ramArea && s.ram ? { z: ramArea.x0 - sx, top: ramArea.top - boardZ } : null,
      rc: L.specs.rc,
      ramHt: s.ram?.specs.ht,
      roof: W - t - 4 - boardZ,
      above: top ? sy - top.y - (topFans ? 28 : 2) : undefined,
      floor: (x0, x1, z0, z1) => boardTop(sx + z0, sx + z1, sy - x1, sy - x0),
    }, { geo: (g) => (geos.add(g), g), mat: (m) => (mats.add(m), m) });
    for (const m of hs.meshes) {
      m.applyMatrix4(turn);
      group.add(m);
    }
    for (const h of hs.hueMaps) hueMaps.add(h);
    const white = measured[1] === 'white';
    const cad = coolerCadFan(L.slug);
    for (const f of hs.fans) {
      const [x, y, z] = f.at;
      const flow = f.down ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(-1, 0, 0);
      const o = { depth: f.d, tall: f.tall, row: f.down ? undefined : new THREE.Vector3(0, -1, 0) };
      const slot = { on: true, color: white ? 'White' : 'Black', rgb: f.look !== 'noctua' && !LOOK_INFO[f.look].unlit ? 'rainbow' : 'none', glow: '#ff2d95' } as FanSlot;
      if (f.look !== 'noctua') addFan(f.size, slot, sx + z, sy - x, boardZ + y, flow, { ...o, look: f.look });
      else {
        const own = cad ? noctuaFan(cad, f.size, f.d, { black: measured[1] === 'black', round: !!f.round }, (m) => (mats.add(m), m)) : null;
        const plain = measured[1] === 'black' ? {} : cad?.includes('redux') ? { frameColor: '#9a9fa5', bladeColor: '#4b5257' } : { frameColor: '#d9c7a7', bladeColor: '#7b4e3d' };
        addFan(f.size, slot, sx + z, sy - x, boardZ + y, flow, { ...o, cad: own, ...plain });
      }
    }
  } else if (b && L && L.type === 'Air') {
    const h = Math.min(L.specs.h ?? 155, W - boardZ - 8);
    const lk: AirLook = L.specs.air ?? { tw: h <= 70 ? 'down' : 1, fans: [h <= 70 ? 92 : 120], col: 'alu', fc: 'black' };
    const ftx = fins(lk.col === 'black' ? 'black' : lk.col === 'white' ? 'white' : 'alu').clone();
    textures.add(ftx);
    ftx.repeat.set(1, 12);
    ftx.rotation = Math.PI / 2;
    const finM = mat({ map: ftx, metalness: lk.col === 'white' ? 0.2 : 0.7, roughness: lk.col === 'white' ? 0.5 : 0.35 });
    const topM = mat({ color: lk.col === 'alu' ? '#c3c8d0' : lk.col === 'white' ? '#f1f2f4' : '#1d1f24', metalness: lk.col === 'alu' ? 0.85 : 0.4, roughness: 0.35 });
    // Nickel-plated heat pipes on painted coolers, bare copper on the rest.
    const cu = mat(lk.col === 'alu' || lk.col === 'alu-black' ? { color: '#c27a4a', metalness: 0.9, roughness: 0.3 } : { color: lk.col === 'white' ? '#e3e4e8' : '#3a3c42', metalness: 0.8, roughness: 0.3 });
    const fanLook = (): [FanSlot, { frameColor?: string; bladeColor?: string }] => {
      const plain = { on: true, color: 'Black', rgb: 'none', glow: '#000' } as FanSlot;
      if (lk.fc === 'noctua') return [plain, { frameColor: '#d9c7a7', bladeColor: '#7b4e3d' }];
      if (lk.fc === 'grey') return [plain, { frameColor: '#6d7178', bladeColor: '#7d828a' }];
      if (lk.fc === 'white') return [{ ...plain, color: 'White' }, {}];
      if (lk.fc === 'argb') return [{ ...plain, rgb: 'rainbow', glow: '#ff2d95' }, {}];
      return [plain, {}];
    };
    const [slot, fo] = fanLook();
    const big = Math.max(...lk.fans, 92);
    const wy = big + 8; // fin stack width across the board
    /** Lowest point (z) a piece over [x0, x1] may start at so it clears the memory. */
    const clear = (x0: number, x1: number, z: number) =>
      ramArea && x1 > ramArea.x0 && x0 < ramArea.x1 && sy + wy / 2 > ramArea.y0 && sy - wy / 2 < ramArea.y1 ? Math.max(z, ramArea.top + 2) : z;
    const pipe = (x: number, y: number, z0: number, z1: number) => {
      const pg = new THREE.CylinderGeometry(3, 3, z1 - z0, 12);
      geos.add(pg);
      const m = new THREE.Mesh(pg, cu);
      m.rotation.x = Math.PI / 2;
      m.position.copy(P(x, y, (z0 + z1) / 2));
      group.add(m);
    };
    const screen = (x0: number, x1: number) => {
      // The temperature display set into the top cover, facing up.
      const m = mat({ color: '#0b1020', emissive: '#29a3ff', emissiveIntensity: 0.9, roughness: 0.3 });
      box(x0, x1, sy - wy * 0.18, sy + wy * 0.18, boardZ + h, boardZ + h + 1, m);
    };
    // Copper base on the CPU.
    box(sx - 22, sx + 22, sy - 20, sy + 20, boardZ + 5, boardZ + 14, cu);
    if (lk.tw === 'down') {
      // Top-down: fins over the board, fan on top blowing down onto the board.
      const fan = lk.fans[0] ?? 92;
      const ft = h <= 70 ? 14 : 25;
      const half = (fan + 6) / 2;
      const z0 = Math.max(clear(sx - half, sx + half, boardZ + 14), boardZ + boardTop(sx - half, sx + half, sy - half, sy + half) + 1);
      const z1 = Math.max(z0 + 10, boardZ + h - ft);
      for (const dy of [-12, 0, 12]) pipe(sx - 6, sy + dy, boardZ + 10, z1 - 2);
      box(sx - half, sx + half, sy - half, sy + half, z0, z1, finM);
      addFan(fan, slot, sx, sy, z1 + ft / 2, new THREE.Vector3(0, 0, -1), { ...fo, depth: ft });
    } else {
      const dualT = lk.tw === 2;
      const td = dualT ? (big >= 140 ? 50 : 42) : big >= 140 ? 54 : big <= 92 ? 42 : 50;
      // Towers as [rear x, front x]: one centred over the socket, or two either side of a 25 mm fan.
      const towers: [number, number][] = dualT ? [[sx - 12.5 - td, sx - 12.5], [sx + 12.5, sx + 12.5 + td]] : [[sx - td / 2, sx + td / 2]];
      const top = boardZ + h;
      for (const [x0, x1] of towers) {
        const z0 = clear(x0, x1, boardZ + 40);
        for (const dy of [-wy * 0.3, -wy * 0.1, wy * 0.1, wy * 0.3]) pipe(x0 + (x1 - x0) * 0.35, sy + dy, boardZ + 14, top - 4);
        box(x0, x1, sy - wy / 2, sy + wy / 2, z0, top - 4, finM);
        box(x0, x1, sy - wy / 2, sy + wy / 2, top - 4, top, topM);
        if (lk.scr) screen(x0 + 6, x1 - 6);
      }
      // Fan positions: single tower front then back; dual tower middle then front.
      const front = towers[towers.length - 1]![1] + 12.5;
      const spots = dualT ? [sx, front] : [front, towers[0]![0] - 12.5];
      lk.fans.forEach((fan, i) => {
        const x = spots[i];
        if (x === undefined) return;
        const overRam = clear(x - 12.5, x + 12.5, boardZ) > boardZ;
        if (overRam && L.specs.rc && s.ram?.specs.ht) {
          // The maker gives the memory height the fan clears (rc) as well as the cooler's height: in its standard spot
          // the fan stands from rc to the top of the cooler (a round-frame fan is shorter there than its 140 mm
          // corners). Over taller memory it slides up just the difference, which is the height the checks use
          // (airCoolerHeight), so the drawing and the compatibility check agree.
          const up = Math.max(0, Math.ceil(s.ram.specs.ht - L.specs.rc));
          // Its frame is drawn 4 mm clear of the memory so the turning blades never look like they touch it.
          const f0 = boardZ + L.specs.rc + up + 4;
          const f1 = boardZ + h + up;
          addFan(fan, slot, x, sy, (f0 + f1) / 2, new THREE.Vector3(-1, 0, 0), { ...fo, tall: Math.min(fan, f1 - f0) });
          return;
        }
        // Fans sit level with the top of the fins, sliding up over tall memory as on the real coolers.
        // Kept inside the side panel where it can be, but never pushed down into the memory.
        const zc = Math.max(Math.min(top - 4 - fan / 2, W - t - 4 - fan / 2), clear(x - 12.5, x + 12.5, boardZ + 14) + 4 + fan / 2);
        addFan(fan, slot, x, sy, zc, new THREE.Vector3(-1, 0, 0), fo);
      });
    }
  }

  mark('cooler');

  // ----- graphics card -----
  const G = s.gpu;
  if (G) {
    const p = placeGpu(cp, G, L, rp, s.gpuMount, gy, kit);
    const over = G.specs.l > p.lim;
    const len = G.specs.l;
    const th = p.th;
    const whiteCard = colourWord(G.specs.c) === 'white';
    // The maker's fan count where checked, else a guess from the length. Founders Edition cards have one fan at each
    // end, blowing through the card; the rest spread theirs evenly.
    // A fan on the backplate side (ROG Astral's fourth) is drawn by the card's look, not along the front.
    const look = gpuLookFor(G);
    const n = Math.max(1, (G.specs.fans ?? (len >= 260 ? 3 : 2)) - (look && GPU_LOOKS[look].backFan ? 1 : 0));
    const fe = G.specs.fe === 1;
    const fs = Math.round(Math.min(fe ? 115 : 110, (fe ? len * 0.34 : (len - 8) / n - 8), p.cardH - 16));
    // Lighting only on cards that have it: an RGB bar, or a white-lit logo.
    // RGB is a rainbow spread along the card, drifting like the fans' and the memory's.
    if (G.specs.led === 'rgb') hueMaps.add(hueStrip());
    const lightM = G.specs.led === 'rgb' ? mat({ color: '#2a2d33', emissive: '#ffffff', emissiveMap: hueStrip(), emissiveIntensity: 1, roughness: 0.4 }) : G.specs.led === 'white' ? mat({ color: '#fff', emissive: '#ffffff', emissiveIntensity: 1.4 }) : null;
    const chip = G.specs.chip ?? G.name;
    const family = /GeForce/i.test(chip) ? 'GEFORCE RTX' : /Radeon/i.test(chip) ? 'RADEON' : /Arc/i.test(chip) ? 'INTEL ARC' : undefined;
    /** The chip's own number, as printed on some cards: '5070 Ti', 'B580'. ASUS's EVO is a card of its own. */
    const chipNo = chip.replace(/^.*?(?:RTX|RX|Arc)\s+/i, '').replace(/\s+\d+\s?GB.*$/i, '') + (/^ASUS .* EVO\b/i.test(`${G.brand} ${G.name}`) ? ' EVO' : '');
    const reg: GpuRegistry = {
      geo: (g) => (geos.add(g), g),
      mat: (q) => mat(q),
      tex: (t) => (textures.add(t), t),
      light: () => lightM ?? mat({ color: '#222' }),
    };
    /** The slot bracket, as many slots wide as the card needs, in the card's own frame. */
    const bracket = (cardH: number, thick: number) => gpuBracket({ z0: -2, z1: Math.min(thick + 2, thick > 56 ? 57 : 37), y0: 8, y1: cardH - 10, black: fe || blackBracket(look), vents: ventsFor(look) }, reg);
    // The card in its line's own look (gpuStyles.ts), built in its own frame and turned into place for the mount.
    const styled = (cardH: number, thick: number, size: number) => {
      const sg = styledGpu(
        { look, len, h: cardH, th: thick, colour: G.specs.c, white: whiteCard, fans: n, fanSize: size, fe, led: G.specs.led, plugs: powerPlugs(G, look), over, family, chip: chipNo },
        reg,
      );
      for (const r of sg.rotors) rotors.push(r);
      return sg.group;
    };
    /** Place a card group: its x, y, z axes along the given model-space directions, its origin at case point o. */
    const put = (g: THREE.Group, ax: THREE.Vector3, ay: THREE.Vector3, az: THREE.Vector3, o: THREE.Vector3) => {
      g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ax, ay, az));
      g.position.copy(o);
      group.add(g);
    };
    const X = new THREE.Vector3(1, 0, 0);
    const Y = new THREE.Vector3(0, 1, 0);
    const Z = new THREE.Vector3(0, 0, 1);
    if (p.mount === 'flat') {
      // Backplate on top, fans on the underside, the top edge (lights, power plugs) facing the glass.
      const ht = Math.min(p.cardH, W - boardZ - 12);
      const z0 = boardZ + 2;
      put(styled(ht, th, fs), X, Z, Y.clone().negate(), P(gx, p.y, z0));
      // PCIe bracket at the rear.
      put(bracket(ht, th), X, Z, Y.clone().negate(), P(gx - 4, p.y, z0));
    } else if (p.mount === 'vertical') {
      // Fans face the glass, about 20 mm behind it (8 mm in a small case, where the card fills the width); the
      // backplate faces the board and the top edge faces up.
      const [zb, zf] = uprightDepth(th);
      put(styled(p.h, zf - zb, Math.round(Math.min(fs, p.h - 20))), X, Y, Z, P(p.x, p.y + p.h, zb));
      put(bracket(p.h, zf - zb), X, Y, Z, P(p.x - 4, p.y + p.h, zb));
    } else if (farCard?.lie) {
      // Behind the tray, along the case: connector up, fans to the far side panel, ports at the back.
      const zb = farCard.z ?? trayZ - 5;
      put(styled(p.cardH, th, fs), X, Y.clone().negate(), Z.clone().negate(), P(p.x, p.y, zb));
      put(bracket(Math.min(p.cardH, 111), th), X, Y.clone().negate(), Z.clone().negate(), P(gx - 4, p.y, zb));
    } else if (farCard) {
      // Behind the tray, on its end: fans to the far side panel, connector to the back, ports down.
      const zb = farCard.z ?? trayZ - 14;
      put(styled(p.cardH, th, fs), Y, X, Z.clone().negate(), P(p.x, p.y + p.h, zb));
      // A bracket is 120 mm long however tall the card.
      put(bracket(Math.min(p.cardH, 111), th), Y, X, Z.clone().negate(), P(p.x, p.y + p.h + 3, zb));
    } else {
      // Standing on its end with fans facing the front panel, centred across the case, the top edge facing the glass.
      const ht = Math.min(p.cardH, W - 20);
      const z0 = Math.max(t + 4, (W - ht) / 2);
      put(styled(ht, th, fs), Y, Z, X, P(p.x, p.y + p.h, z0));
      put(bracket(ht, th), Y, Z, X, P(p.x, p.y + p.h + 3, z0));
      if (slotAt) uprightRiser(p, z0);
    }
  }

  mark('gpu');

  // ----- riser cable, and the bracket kit of a card facing the glass -----
  const ownRiser = caseRiser(cp.slug, white);
  const facing = effectiveGpuMount(cp, s.gpuMount) === 'vertical';
  if (facing && (ownRiser || (G && (slotAt || kit)))) facingRiser();
  mark('riser');

  /** From where to where a card facing the glass stands: its backplate and its fan side (mm from the far side). */
  function uprightDepth(th: number): [number, number] {
    // On a bracket kit it hangs from the case's slots.
    if (kit) {
      const zb = Math.max(boardZ + 12, Math.min(kitBack(C), W - t - 4 - th));
      return [zb, Math.min(W - t - 2, zb + th)];
    }
    const zf = W - t - (itx ? 8 : 20);
    return [Math.max(boardZ + 12, zf - th), zf];
  }

  /** The cable from the board's slot down to the slot under the card, and what holds the card. */
  function facingRiser() {
    // With no card in, the cable that comes with the case still hangs there, down to where a usual card would sit.
    const usual: NonNullable<SceneInput['gpu']> = { slug: '', category: 'gpu', name: '', brand: '', type: null, samplePriceCents: null, specs: { l: 300, h: 125, th: 50, tdp: 0, c: '' } };
    const p = placeGpu(cp!, G ?? usual, L, rp, s.gpuMount, gy, kit);
    const [zb, zf] = uprightDepth(p.th);
    const foot = p.y + p.h;
    if (kit) {
      // The board's front middle screw, which NZXT's strut is held by.
      const h = M ? boardHoles(M.specs.ff).find(([x, y]) => x > 200 && y > 100) : undefined;
      if (/phanteks|lian-li/.test(kit.model)) hueMaps.add(hueStrip());
      const g = buildGpuKit(
        { kit, len: p.w, th: zf - zb, h: p.h, hole: h ? [C.bd.x + h[0] - p.x, foot - C.bd.y - h[1]] : null, light: () => mat({ color: '#2a2d33', emissive: '#ffffff', emissiveMap: hueStrip(), emissiveIntensity: 1, roughness: 0.4 }) },
        riserReg,
      );
      g.position.copy(P(p.x, foot, zb));
      g.userData.kit = kit.id;
      group.add(g);
    }
    const socket = riserSocket(riserReg);
    const at = P(p.x + CARD_SLOT_X, foot, zb + CARD_SLOT_Z);
    socket.position.copy(at);
    group.add(socket);
    const from = slotAt ?? (ownRiser ? P(C.bd.x + 41.5 + PCIE_X16_MM / 2, C.bd.y + SLOT1_MM, boardZ + 10) : null);
    if (!from) return;
    const look = kit ? { phanteks: RISERS.phanteks, 'lian-li': RISERS.lianLi, 'cooler-master': RISERS.coolerMaster, nzxt: RISERS.three }[kit.model] : (ownRiser?.look ?? RISERS.lianLi);
    const cover = ownRiser?.cover;
    // The plug stands 15 mm off the board's slot, or reaches up into the case's own cover over it. Where the card is
    // close to the board, the cable turns down straight out of the plug.
    const gap = zb - (boardZ + 26);
    const plugEnd = cover ? trayZ + cover.z0 + 4 : boardZ + Math.max(17, Math.min(26, 26 + (gap - 26)));
    const plug = riserPlug(boardZ + 10.5, plugEnd, riserReg);
    plug.position.set(from.x, from.y, -W / 2);
    group.add(plug);
    const down = !!cover || gap < 26;
    const start = cover ? P(from.x + D / 2, cover.y - 1, trayZ + (cover.z0 + cover.z1) / 2) : down ? P(from.x + D / 2, H / 2 - from.y + 4, plugEnd - 4) : from.clone().setZ(plugEnd - W / 2);
    const end = at.clone().add(new THREE.Vector3(0, -2, -10));
    // Clear of whatever stands on the board, and of the card's back above its lower edge.
    const floorY = at.y - 6;
    const reach = [start.x - 40 + D / 2, start.x + 40 + D / 2] as const;
    const heights = new Map<number, number>();
    const tall = (y: number) => {
      const k = Math.round(y / 6);
      if (!heights.has(k)) heights.set(k, M ? boardTop(reach[0], reach[1], H / 2 - k * 6 - 3, H / 2 - k * 6 + 3) : 0);
      return heights.get(k)!;
    };
    const open = (y: number, z: number) => {
      const zc = z + W / 2;
      if (y < floorY || zc < trayZ + 3) return false;
      if (y > at.y + 6 && zc > zb - 4) return false;
      // The plug's own slot is under the cable at the start.
      return y > start.y - 8 || zc > boardZ + tall(y) + 3;
    };
    const curve = riserCurve({
      from: start,
      out: down ? new THREE.Vector3(0, -1, cover ? 0.25 : 0.5).normalize() : new THREE.Vector3(0, 0, 1),
      to: end,
      into: cover ? new THREE.Vector3(0, -0.9, 0.45).normalize() : new THREE.Vector3(0, 0, 1),
      length: kit?.cable ?? (cover ? start.distanceTo(end) * 1.08 : 200),
      open,
    });
    group.add(riserRibbons(curve, look, riserReg));
  }

  /** The cable to a card standing on its end at the front: down from the board's slot, through the tray, and out to the card. */
  function uprightRiser(p: ReturnType<typeof placeGpu>, z0: number) {
    const own = caseRiser(cp!.slug, white);
    const from = slotAt!;
    const parts: THREE.Object3D[] = [];
    const cover = own?.cover;
    const plugEnd = boardZ + 26;
    const plug = riserPlug(boardZ + 10.5, plugEnd, riserReg);
    plug.position.set(from.x, from.y, -W / 2);
    parts.push(plug);
    const look = own?.look ?? RISERS.lianLi;
    // Into the opening under the board: the SUP 01's is measured, others have theirs just below the board.
    const into = cover ? 374 : Math.min(B - 24, C.bd.y + (M ? boardSize(M)[1] : 305) + 14);
    const start = P(from.x + D / 2, H / 2 - from.y + (cover ? 6 : 0), cover ? plugEnd - 4 : plugEnd);
    const end = P(from.x + D / 2, into, trayZ - 3);
    const run = riserCurve({ from: start, out: new THREE.Vector3(0, cover ? -0.35 : 0, 1).normalize(), to: end, into: new THREE.Vector3(0, -0.25, -1).normalize(), length: start.distanceTo(end) * 1.3, open: (y, z) => z + W / 2 < W - t - 8 && (H / 2 - y > into - 16 || z + W / 2 > boardZ + 18) });
    parts.push(riserRibbons(run, look, riserReg));
    // The card's slot, its board on the tray's side, and the end of the cable coming to it from behind the tray.
    const turned = new THREE.Group();
    turned.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)));
    turned.position.copy(P(p.x + CARD_SLOT_Z, p.y + p.h - CARD_SLOT_X, z0));
    turned.add(riserSocket(riserReg));
    const tail = new THREE.CubicBezierCurve3(new THREE.Vector3(0, -2, -10), new THREE.Vector3(0, -2, -26), new THREE.Vector3(0, -8, -34), new THREE.Vector3(0, -8, -60));
    turned.add(riserRibbons(tail, look, riserReg));
    parts.push(turned);
    for (const o of parts) (o.userData.part = 'riser'), group.add(o);
  }

  // ----- AIO pump and tubes -----
  // The block is drawn at the size and shape the maker gives (a 64 mm round cap where not checked). Pumps with a screen
  // show it on the face towards the glass, with what the user picked; the rest are drawn from the makers' pictures
  // (pumpMeasured.ts).
  if (b && L && L.type === 'AIO') {
    const pb = pumpBlock(L);
    const z0 = boardZ + 6;
    const z1 = z0 + pb.h;
    const lcd = L.specs.lcd;
    /** What the screen shows, as a texture painted at `at`'s pixel size, repainted when the user's picture loads. */
    const look = lcd ? pumpLookFor(L.slug) : null;
    const screenTexture = (at: PumpScreen) => {
      const cv = document.createElement('canvas');
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      // A pump turned in the case has its picture turned to read upright, as owners set it.
      if (over) {
        const up = new THREE.Vector3(0, 1, 0).applyMatrix4(over.clone().invert());
        tex.center.set(0.5, 0.5);
        tex.rotation = Math.atan2(-up.x, up.y);
      }
      textures.add(tex);
      const paint = (img?: HTMLImageElement) => {
        paintScreen(cv, at, s.lcd, img, look);
        tex.needsUpdate = true;
      };
      paint();
      if (s.lcd?.show === 'image' && s.lcd.image) {
        const img = new Image();
        img.onload = () => {
          paint(img);
          // The viewer draws only when something changes, so ask it for a frame now the picture is in.
          (group.userData.redraw as (() => void) | undefined)?.();
        };
        img.src = s.lcd.image;
      }
      return tex;
    };
    // Popular screen AIOs have their own pump head (pumpStyles.ts): block, screen shape and bezel, lights, colour.
    let tubeAt = P(sx, sy, z0 + pb.h * 0.6);
    // How far the block's faces are from there along x and y: the tube fittings stand out of them.
    let tubeFace: PumpFace = pb.sh === 'round' ? [pb.w / 2, pb.w / 2] : [pb.w / 2, pb.d / 2];
    /** The sides its fittings can stand on, where that is not all of them. */
    let tubeSides: readonly PumpSide[] | undefined;
    let sleeve = '#121318';
    if (look && lcd) {
      const finish = pumpFinish(L.slug);
      const accent = pumpColour(L.slug)?.[2];
      const sp = styledPump(
        { look, finish, accent, pump: pb, lcd, screen: screenTexture(screenCanvas(look, lcd)) },
        { geo: (g) => (geos.add(g), g), mat: (m) => (mats.add(m), m), tex: (t) => (textures.add(t), t) },
      );
      sp.group.position.copy(P(sx, sy, z0));
      group.add(sp.group);
      for (const t of sp.hueMaps) hueMaps.add(t);
      tubeAt = sp.group.position.clone().add(sp.tube.at);
      tubeFace = sp.tube.face;
      tubeSides = sp.tube.sides;
      // Sleeves match the cooler on the white versions that ship with white sleeves.
      if (finish === 'white' && PUMP_LOOK_INFO[look].sleeve) sleeve = '#e4e6ea';
    } else if (!lcd) {
      // Pumps without a screen, built from the makers' pictures (pumpMeasured.ts); a simple block for any other.
      const design = measuredPumpFor(L.slug);
      const white = aioWhite(L);
      if (design) {
        const sp = measuredPump(design, pb, white, { geo: (g) => (geos.add(g), g), mat: (m) => (mats.add(m), m), tex: (t) => (textures.add(t), t) });
        sp.group.position.copy(P(sx, sy, z0));
        group.add(sp.group);
        for (const t of sp.hueMaps) hueMaps.add(t);
        tubeAt = sp.group.position.clone().add(sp.tube.at);
        tubeFace = sp.tube.face;
        tubeSides = sp.tube.sides;
        if (white) sleeve = '#e4e6ea';
      } else {
        const body = mat({ color: white ? '#eceef1' : '#1a1d24', metalness: white ? 0.2 : 0.5, roughness: 0.4 });
        const g = pb.sh === 'round' ? new THREE.CylinderGeometry(pb.w / 2, pb.w / 2, pb.h, 64).rotateX(Math.PI / 2) : new THREE.BoxGeometry(pb.w, pb.d, pb.h);
        geos.add(g);
        const block = new THREE.Mesh(g, body);
        block.position.copy(P(sx, sy, (z0 + z1) / 2));
        block.castShadow = true;
        group.add(block);
      }
    } else {
      const white = aioWhite(L);
      if (white) sleeve = '#e4e6ea';
      const body = mat({ color: white ? '#eceef1' : '#1a1d24', metalness: white ? 0.2 : 0.5, roughness: 0.4 });
      if (pb.sh === 'round') {
        const pg = new THREE.CylinderGeometry(pb.w / 2, pb.w / 2, pb.h, 64);
        geos.add(pg);
        const pump = new THREE.Mesh(pg, body);
        pump.rotation.x = Math.PI / 2;
        pump.position.copy(P(sx, sy, (z0 + z1) / 2));
        pump.castShadow = true;
        group.add(pump);
      } else {
        box(sx - pb.w / 2, sx + pb.w / 2, sy - pb.d / 2, sy + pb.d / 2, z0, z1, body);
      }
      {
        const [lw, lh] = screenMm(lcd);
        // A thin glass bezel round the screen, then the screen itself just above it.
        const bez = mat({ color: '#07080b', metalness: 0.2, roughness: 0.15 });
        const bg = pb.sh === 'round' || lcd.sh === 'round' ? new THREE.CircleGeometry(Math.min(pb.w / 2, Math.max(lw, lh) / 2 + 3), 64) : new THREE.PlaneGeometry(Math.min(pb.w, lw + 6), Math.min(pb.d, lh + 6));
        geos.add(bg);
        const bm = new THREE.Mesh(bg, bez);
        bm.position.copy(P(sx, sy, z1 + 0.3));
        group.add(bm);
        // Screens give off their own light, so they are not shaded or tone-mapped.
        const sm = new THREE.MeshBasicMaterial({ map: screenTexture(lcd), toneMapped: false });
        mats.add(sm);
        const sg = lcd.sh === 'round' ? new THREE.CircleGeometry(lw / 2, 64) : new THREE.PlaneGeometry(lw, lh);
        geos.add(sg);
        const screen = new THREE.Mesh(sg, sm);
        screen.position.copy(P(sx, sy, z1 + 0.6));
        group.add(screen);
      }
    }
    mark('pump');
    // The head's sides further up, for boards where nothing gets out at the height of its own fittings.
    // Many heads are narrower there than at their widest, so the sides are felt for on the pump as drawn.
    const higher = (by: number): { at: THREE.Vector3; face: PumpFace } | null => {
      const at = tubeAt.clone().setZ(tubeAt.z + by);
      if (at.z > P(0, 0, z0 + pb.h * 0.75).z) return null;
      const head = group.children.filter((o) => o.userData.part === 'pump');
      for (const o of head) o.updateMatrixWorld(true);
      const reach = (way: THREE.Vector3) => {
        const most = Math.max(pb.w, pb.d ?? pb.w) + 5;
        const hits = [-8, 0, 8].flatMap((o) =>
          new THREE.Raycaster(at.clone().addScaledVector(way, most).add(new THREE.Vector3(way.y, way.x, 0).multiplyScalar(o)), way.clone().negate(), 0, most).intersectObjects(head, true).slice(0, 1).map((q) => most - q.distance),
        );
        return hits.length ? Math.max(...hits) : faceOn(tubeFace, way);
      };
      return { at, face: [reach(sideVector('front')), reach(sideVector('top')), reach(sideVector('back')), reach(sideVector('bottom'))] };
    };
    if (radTube) addTubes(radTube.at, radTube.dir, tubeAt, tubeFace, radTube.across, sleeve, tubeSides, higher);
  }
  mark('tubes');

  // ----- power cables -----
  // They show once a power supply is picked, black or, with a white one, white.
  if (s.psu && s.mobo) powerCables(s.mobo, /white|snow|\bice\b/i.test(s.psu.name));
  mark('cables');

  /** The cables into the board and the graphics card (cables.ts), each to a hole in the tray beside the board. */
  function powerCables(M: NonNullable<SceneInput['mobo']>, pale: boolean) {
    group.updateMatrixWorld(true);
    const obstacles: THREE.Box3[] = [...tubeBoxes];
    const boardBoxes = new Set<THREE.Box3>();
    const cardBoxes = new Set<THREE.Box3>();
    const shroudBoxes = new Set<THREE.Box3>();
    for (const o of group.children) {
      const part = o.userData.part as string;
      if (o.userData.guide || ['case', 'tubes', 'riser', undefined].includes(part)) continue;
      // Piece by piece: a cable passes over a board or a card's edge, inside the box round the whole of it.
      o.traverse((q) => {
        if (!(q as THREE.Mesh).isMesh) return;
        const b = new THREE.Box3().setFromObject(q);
        obstacles.push(b);
        if (part === 'board') boardBoxes.add(b);
        if (part === 'shroud') shroudBoxes.add(b);
        if (part === 'gpu') cardBoxes.add(b);
      });
    }
    // Cables pass through the card's chamber where that lies behind the tray.
    const behind = cardBehind(C);
    const space = { bounds: new THREE.Box3(P(rx + R + t, B - t, behind ? trayZ - 46 : trayZ - 1), P(D - R - t, R + t, W - t - 3)), obstacles };
    const [bw] = boardSize(M);
    const edge = C.bd.x + bw;
    // Fans slanted away from the tray (Light Base 500) leave a gap beside it, close to the board.
    const slanted = C.zones.some((z) => z.tray && z.turn);
    const end = Math.min(D - R, ...C.zones.filter((z) => z.tray && !z.on).map((z) => z.x + (z.turn ? 8 : -4)));
    const plug = (o: MoboLayout['boxes'][number]) => P(C.bd.x + o[0] + o[2] / 2, C.bd.y + o[1] + o[3] / 2, boardZ + o[4]);
    const [X, Y, Z] = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
    // Measured boards say where their sockets are: the 24-pin is the 52 mm long one, the processor's are 18 mm.
    const sockets = (moboLayoutFor(M)?.boxes ?? []).filter((q) => q[4] === 12.6);
    const main = sockets.find((q) => Math.max(q[2], q[3]) > 45);
    const cpu = sockets.filter((q) => Math.round(q[2]) === 18 && q[1] < 30);
    const at = (x: number, y: number) => P(x, y, behind && x > edge ? trayZ - 40 : trayZ + 0.5);
    /** Beside the board, from close to it outwards, in front of nothing that hangs on the tray. */
    /** The H2 Flow's tray is cut back beside the board for this cable [from the back, down]: the way left when a radiator stands in front. */
    const NOTCH: [number, number][] = [[180, 153], [182, 153], [184, 153]];
    const beside = (behind ? [19, 22, 26] : slanted ? [11] : [20, 28, 38, 14, 50, 10]).map((q) => edge + q).filter((x) => x < end - 11);
    const found: Cable[] = [];
    const names: string[] = [];
    const holes = (at: THREE.Vector3[]): Exit[] => at.map((q) => ({ at: q }));
    /** Lay a cable along the first way that is clear, and say whether there was one. `low`: how far behind the tray it may go. */
    const lay = (name: CableId, p: CablePlug, exits: Exit[], low = 0, even = false): boolean => {
      const reach = Math.max(11, ...p.shells.map((q) => Math.abs(q.at) + q.w / 2 + 2));
      // Heatsinks are boxed whole here, so one that wraps round a socket would seem to cover it: those don't count.
      const by = new THREE.Box3().setFromPoints([-1, 1].flatMap((a) => [-1, 1].map((b) => p.at.clone().addScaledVector(p.row, a * reach).addScaledVector(new THREE.Vector3().crossVectors(p.out, p.row), b * 4))));
      by.min.z = -Infinity;
      by.max.z = Infinity;
      const own = name === 'gpu' ? cardBoxes : boardBoxes;
      const c = buildCable(p, exits, name === 'cpu' ? { ...space, own, obstacles: obstacles.filter((o) => !boardBoxes.has(o) || !o.intersectsBox(by)) } : { ...space, own, bounds: low ? space.bounds.clone().expandByPoint(space.bounds.min.clone().setZ(space.bounds.min.z - low)) : space.bounds }, even);
      if (!c) return false;
      found.push(c);
      names.push(name);
      obstacles.push(...c.boxes);
      const choice = p.strip && s.strimers?.[name];
      cablesDrawn[name] = choice ? 'strimer' : (cablesDrawn[name] ?? 'plain');
      if (choice) light(c, choice, name);
      return true;
    };
    /** Lay a cable the first of these ways: the case's own openings come before a hole of our own. */
    const first = (name: CableId, tries: [CablePlug, Exit[]][], low = 0) => tries.some(([p, exits]) => exits.length > 0 && lay(name, p, exits, low));
    /** The Strimer picked for a cable. */
    const picked = (name: CableId, plug?: string) => {
      const q = strimerById(s.strimers?.[name]?.model);
      return q && (!plug || q.plug === plug) ? q : null;
    };
    // What the board leaves open of the case's own holes in the tray: beside it, above it and below it.
    const [, bh] = boardSize(M);
    const [boardTop, boardEnd] = [C.bd.y, C.bd.y + bh];
    const openings = (C.inv || behind ? [] : cableHoles)
      .filter((q) => !q.deep && !q.cover && q.y === undefined)
      .flatMap(({ r: [x0, v0, x1, v1] }): { side: 'beside' | 'above' | 'below'; r: [number, number, number, number] }[] => {
        if (v1 <= boardTop + 4 || v0 < boardTop - 10) return [{ side: 'above', r: [x0, v0, x1, Math.min(v1, boardTop - 1)] }];
        if (v0 >= boardEnd - 4 || v1 > boardEnd + 10) if (x0 < edge - 20) return [{ side: 'below', r: [x0, Math.max(v0, boardEnd + 1), x1, v1] }];
        return [{ side: 'beside', r: [Math.max(x0, edge + 1), v0, Math.min(x1, end - 2), v1] }];
      })
      .filter(({ r: [x0, v0, x1, v1] }) => Math.min(x1 - x0, v1 - v0) >= 8 && Math.max(x1 - x0, v1 - v0) >= 18);
    /** Ways into the case's own openings for a ribbon this wide with its row along x or y, those nearest `near` first. */
    const own = (sides: string[], near: [number, number], wide: number, reach: number, row: THREE.Vector3): Exit[] =>
      openings
        .filter((q) => sides.includes(q.side))
        .flatMap(({ r: [x0, v0, x1, v1] }) => {
          const flat = x1 - x0 > v1 - v0;
          const turns = flat !== Math.abs(row.x) > 0.7;
          const long = Math.max(x1 - x0, v1 - v0);
          if (long < wide * 0.55) return [];
          // Along the opening: in line with the plug if it reaches that far, else as near as it does, and a few places besides.
          const [a, b] = flat ? [x0, x1] : [v0, v1];
          const half = Math.min(wide / 2 + 2, long / 2);
          const line = flat ? near[0] : near[1];
          const spots = [Math.max(a + half, Math.min(b - half, line)), (a + b) / 2, a + half, b - half].filter((q, i, all) => all.findIndex((o) => Math.abs(o - q) < 6) === i);
          // Across it, in the middle, or in a wide one a cable's bend away from the plug.
          const [c, d] = flat ? [v0, v1] : [x0, x1];
          const from = flat ? near[1] : near[0];
          const across = d - c < 30 ? (c + d) / 2 : turns && d - c > wide + 4 ? Math.max(c + wide / 2 + 2, Math.min(d - wide / 2 - 2, from)) : Math.max(c + 12, Math.min(d - 12, from < (c + d) / 2 ? from + 40 : from - 40));
          // A ribbon that lies the other way goes in flat where the opening is wide enough, else it turns over on its way.
          const lies = turns && d - c > wide + 4;
          return spots.map((q) => {
            const [x, y] = flat ? [q, across] : [across, q];
            // One that has to squeeze the ribbon comes later.
            return { far: Math.hypot(x - near[0], y - near[1]) + (long < wide ? 60 : 0), exit: lies ? { at: at(x, y), real: true } : { at: at(x, y), along: flat ? X : Y, real: true, long } };
          });
        })
        .filter((q) => q.far < reach)
        .sort((a, b) => a.far - b.far)
        .map((q) => q.exit);
    /** In behind the cover over the holes beside the board, where the case has one, from its edge nearer the board. */
    const covered = (y: number, wide: number): Exit[] =>
      (C.inv || behind ? [] : cableHoles).flatMap(({ r: [x0, v0, , v1], cover }): Exit[] =>
        !cover || x0 < edge + 4 ? [] : [y, y - 20, y + 20, y + 45, y - 45].filter((q) => q > v0 + wide / 2 && q < v1 - wide / 2).map((q) => ({ at: P(x0, q, trayZ + Math.max(cover / 2, 5)), out: new THREE.Vector3(-1, 0, 0), along: Y, real: true })),
      );
    /** Beside the board where no hole is listed: a gap at the tray's own edge, or a raised cover the cables go in behind. Felt for on the case as drawn. */
    const felt = (y: number): Exit[] => {
      if (C.inv || behind) return [];
      const inFront = group.children.filter((o) => o.userData.part === 'case');
      const ray = new THREE.Raycaster();
      /** How far something stands off the tray here, over the width of the cable; null where that differs, -Infinity for a gap. */
      const off = (x: number): number | null => {
        const all = [-24, 0, 24].map((d) => {
          ray.set(P(x, y + d, trayZ + 45), new THREE.Vector3(0, 0, -1));
          ray.far = 58;
          const [hit] = ray.intersectObjects(inFront, true);
          return hit ? 45 - hit.distance : -Infinity;
        });
        return all.every((q) => q === all[0] || Math.abs(q - all[0]!) < 1) ? all[0]! : null;
      };
      const xs = Array.from({ length: 34 }, (_, i) => edge + 6 + i * 3).filter((x) => x < end);
      const tops = xs.map(off);
      // The first gap at least 9 mm wide: into the middle of a narrow one, close to the tray in a wide one.
      const from = tops.findIndex((q, i) => q === -Infinity && tops[i + 1] === -Infinity && tops[i + 2] === -Infinity);
      const past = tops.findIndex((q, i) => i > from && q !== -Infinity);
      const gap = from < 0 ? [] : [Math.min((xs[from]! + xs[(past < 0 ? tops.length : past) - 1]!) / 2, xs[from]! + 12)];
      const edges = xs.filter((_, i) => i > 0 && (tops[i] ?? 0) >= 8 && (tops[i] ?? 0) <= 40 && tops[i + 1] === tops[i] && tops[i - 1] !== null && Math.abs(tops[i - 1]!) < 3).slice(0, 1);
      return [
        ...gap.map((x): Exit => ({ at: at(x, y), along: Y, real: true })),
        ...edges.map((x): Exit => ({ at: P(x - 2, y, trayZ + Math.max(5, tops[xs.indexOf(x)]! / 2)), out: new THREE.Vector3(-1, 0, 0), along: Y, real: true })),
      ];
    };
    if (main) {
      const y = C.bd.y + main[1] + main[3] / 2;
      const p = atxPlug(plug(main), Z, Y, 24);
      const q = picked('board');
      const band = q && strimerPlug(p, q);
      // Through the case's own opening in the wall beside the board, where it has one; else a hole in the tray.
      const wall = cableHoles.filter((o) => o.deep && y > o.r[1] - 10 && y < o.r[3] + 10).flatMap(({ r, deep }) => [0, 15, -15, 30, -30].map((d): Exit => ({ at: P((r[0] + r[2]) / 2, Math.max(r[1] + 28, Math.min(r[3] - 28, y + d)), trayZ - deep!), along: Y, real: true })));
      const real = (wide: number) => (wall.length ? wall : [...own(['beside'], [edge, y], wide, 260, Y), ...covered(y, wide)]);
      const exits = holes(wall.length ? [] : [...beside.flatMap((x) => [0, 15, -15].map((d) => at(x, y + d))), ...(behind ? NOTCH.map(([x, y1]) => at(x, y1)) : [])]);
      const low = wall.length ? Math.max(...cableHoles.map((o) => o.deep ?? 0)) + 6 : 0;
      // The wide band wants a wider arch, so a hole a little further out.
      const wide = holes([38, 32, 44, 28, 50].map((d) => edge + d).filter((x) => !behind && !slanted && !wall.length && x < end - 11).map((x) => at(x, y)));
      if (main[3] > main[2] && !(band && (first('board', [[band, real(ribbonWidth(band))]], low) || first('board', [[band, felt(y)], [band, [...wide, ...exits]]], low)))) first('board', [[p, real(ribbonWidth(p))]], low) || first('board', [[p, felt(y)], [p, exits]], low);
    }
    const above = (x: number) => holes([14, 10, 20, 8].filter((up) => C.bd.y - up - 9 > R + t).map((up) => at(x, C.bd.y - up)));
    const up = (x: number, wide: number) => own(['above'], [x, boardTop], wide, 170, X);
    const xOf = (q: MoboLayout['boxes'][number]) => C.bd.x + q[0] + q[2] / 2;
    // A Strimer has both 8-pins on one band, so it covers two sockets standing side by side.
    const eps = picked('cpu');
    const pair = cpu.length ? cpu.filter((q) => Math.abs(xOf(q) - xOf(cpu[0]!)) < 30).slice(0, 2) : [];
    const joined = () => {
      const x = pair.reduce((n, q) => n + xOf(q), 0) / pair.length;
      const p = atxPlug(plug(pair[0]!).setX(x - D / 2), Z, X, 8);
      const band = strimerPlug({ ...p, shells: pair.map((q) => ({ ...p.shells[0]!, at: xOf(q) - x })) }, eps!);
      const higher = holes([32, 26, 38, 20].filter((up) => C.bd.y - up - 9 > R + t).map((up) => at(x, C.bd.y - up)));
      return first('cpu', [[band, up(x, ribbonWidth(band))], [band, [...higher, ...above(x)]]]);
    };
    const lit = !!eps && pair.length > 0 && joined();
    for (const q of cpu) if (!lit || !pair.includes(q)) {
      const p = atxPlug(plug(q), Z, X, 8);
      first('cpu', [[p, up(xOf(q), ribbonWidth(p))], [p, above(xOf(q))]]);
    }
    const card = group.children.find((o) => o.userData.plug);
    // Behind the tray it is fed from there, out of sight of the glass side.
    if (card && s.gpu && !farCard) {
      const { at: from, kind, end: sideways } = card.userData.plug as { at: THREE.Vector3; kind: string; end?: 1 };
      const turn = (v: THREE.Vector3) => v.transformDirection(card.matrixWorld);
      const top = H / 2 - card.localToWorld(from.clone()).y;
      const socket = card.localToWorld(from.clone());
      const p = gpuPlug(socket, turn(sideways ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)), turn(sideways ? new THREE.Vector3(0, -1, 0) : new THREE.Vector3(1, 0, 0)), kind);
      // Failing a way from below, just above the card; else further up or down the tray.
      const ys = [-30, -45, -62, 40, 70, 100, 130, -90].map((d) => top + d).filter((y) => y > C.bd.y + 10 && y < Math.min(B, shrouded ? shroudTop(C) : B) - 20);
      const ways = (w: CablePlug): [CablePlug, Exit[]][] => {
        const all = [...(w.strip ? straightDown(socket, w) : []), ...fromBelow(socket, w)];
        const near: [number, number] = [socket.x + D / 2, top];
        return [
          [w, [...all.filter((q) => q.real), ...own(['beside', 'below'], near, ribbonWidth(w), 330, w.row), ...covered(top + 60, ribbonWidth(w))]],
          [w, [...all.filter((q) => !q.real), ...holes(ys.flatMap((y) => beside.map((x) => at(x, y))))]],
        ];
      };
      const q = picked('gpu', kind);
      // An angled plug can be turned either way; down past the card is the usual one.
      const tries = q ? (q.angled ? [-1, 1].map((d) => strimerPlug(p, q, new THREE.Vector3().crossVectors(p.out, p.row).multiplyScalar(d))) : [strimerPlug(p, q)]) : [];
      tries.sort((a, b) => (a.leave?.y ?? 0) - (b.leave?.y ?? 0));
      // Every way a Strimer can turn into the case's own openings before any hole of ours.
      const set = tries.map(ways);
      const smooth = set.some(([[w, exits]]) => exits.length > 0 && lay('gpu', w, exits, 0, true));
      if (!smooth && !first('gpu', [...set.map((q) => q[0]!), ...set.map((q) => q[1]!)])) first('gpu', ways(p));
    }
    /** For a Strimer, the ways that keep its band even, most of them in line with its plug: down into the power supply's cover, or under the card to the tray below the board. */
    function straightDown(socket: THREE.Vector3, p: CablePlug): Exit[] {
      if (Math.abs(p.row.x) < 0.99) return [];
      const low = H / 2 - Math.min(...[...cardBoxes].map((q) => q.min.y));
      const [x, wide] = [socket.x + D / 2, ribbonWidth(p)];
      const top = shrouded ? shroudTop(C) : B;
      const cover = new Set(obstacles.filter((q) => shroudBoxes.has(q)));
      // Where the band starts down from.
      const z = socket.z + p.tall + W / 2;
      const down = !shrouded || top < low + 12 ? [] : [-30, -45, -15, 6, 0, 12, -60, -80].map((d) => z + d).filter((v) => v > trayZ + 14 && v < W - t - 13);
      const cut = down.flatMap((v) => cableHoles.filter(({ r: [x0, v0, x1, v1], y }) => y !== undefined && v1 - v0 >= 12 && v1 - v0 < 60 && x0 <= x - wide / 2 && x1 >= x + wide / 2 && Math.abs((v0 + v1) / 2 - v) < 8).map(({ r }) => (r[1] + r[3]) / 2));
      const into = (v: number, real: boolean): Exit => ({ at: P(x, top - 0.5, v), out: Y, along: X, into: cover, real });
      const free = C.bd.y + bh + 14;
      return [
        ...cut.map((v) => into(v, true)),
        ...down.map((v) => into(v, false)),
        // Last of these, close under the board, over fans on the floor.
        ...holes([...[30, 45, 60, 80, 105, 20].map((d) => Math.max(low + d, free)), Math.max(low + 20, free - 8.3)].filter((y) => y < top - 14).map((y) => at(x, y))),
        // Failing those, beside the board, far enough out for the whole width of the band.
        ...holes([4, 14].map((d) => edge + wide / 2 + d).filter((x1) => x1 + wide / 2 < end).flatMap((x1) => [30, 38, 46, 60, 75, 24].map((d) => low + d).filter((y) => y < top - 14).map((y) => at(x1, y)))),
      ];
    }
    /**
     * The ways up to the card from below it, as builders route it: the case's own openings in the tray or the power supply's
     * cover, nearest first; where none is clear, a hole beside or under the board.
     */
    function fromBelow(socket: THREE.Vector3, p: CablePlug): Exit[] {
      const low = H / 2 - Math.min(...[...cardBoxes].map((q) => q.min.y));
      const [sx0, bh] = [socket.x + D / 2, boardSize(M)[1]];
      const wide = ribbonWidth(p);
      const cover = new Set(obstacles.filter((q) => shroudBoxes.has(q)));
      const real = (C.inv || behind ? [] : cableHoles).filter((q) => !q.deep && !q.cover).flatMap(({ r: [x0, v0, x1, v1], y }): (Exit & { far: number })[] => {
        const [w, h] = [x1 - x0, v1 - v0];
        // Too small for the ribbon, or an opening in the cover for a fan.
        if (Math.min(w, h) < 12 || Math.max(w, h) < wide * 0.8 || (y !== undefined && Math.min(w, h) > 60)) return [];
        const flat = w >= h;
        const [spare, mid] = [Math.max(0, (Math.max(w, h) - wide) / 2 - 2), [(x0 + x1) / 2, (v0 + v1) / 2] as const];
        return [0, -1, 1].flatMap((k) => {
          if (k && spare < 8) return [];
          const [u, v] = flat ? [mid[0] + k * spare, mid[1]] : [mid[0], mid[1] + k * spare];
          const far = Math.abs(u - sx0) + (y === undefined ? Math.abs(v - low) * 0.5 : Math.max(0, v - trayZ - 40));
          // The slots along the glass are for air or fans.
          if (y !== undefined) return y > low + 12 && v < (trayZ + W) / 2 ? [{ at: P(u, y - 0.5, v), out: Y, along: flat ? X : Z, real: true, into: cover, far }] : [];
          if (v < low + 12 || v > B - 14 || (u < edge + 6 && v < C.bd.y + bh + 4)) return [];
          return [{ at: P(u, v, trayZ + 0.5), along: flat ? X : Y, real: true, far }];
        });
      });
      const drawn = [30, 50, 75, 105, 20].map((d) => low + d).filter((y) => y < (shrouded ? shroudTop(C) : B) - 16).flatMap((y) => [...beside, ...(y > C.bd.y + bh + 14 ? [sx0, sx0 + 30, sx0 - 30] : [])].map((x) => at(x, y)));
      // Down through the power supply's cover, in front of the board or under it, close to the tray.
      const top = shrouded ? shroudTop(C) : 0;
      const down = shrouded && top > low + 12 ? [edge + 30, edge + 14, edge + 50, sx0, sx0 + 40, sx0 - 40, sx0 - 80].flatMap((x) => [trayZ + 20, trayZ + 40].map((z): Exit => ({ at: P(x, top - 0.5, z), out: Y, along: X, into: cover }))) : [];
      return [...real.sort((a, b) => a.far - b.far).slice(0, 18), ...holes(drawn), ...down].map((q) => ({ ...q, under: H / 2 - low - 16 }));
    }
    /** A Strimer's lights and clips, each in its own colours, and the light it throws on what is near. */
    function light(c: Cable, l: StrimerChoice, name: CableId) {
      const add = (g: THREE.BufferGeometry, m: THREE.Material, shadow: boolean) => {
        geos.add(g);
        const mesh = new THREE.Mesh(g, m);
        mesh.castShadow = mesh.receiveShadow = shadow;
        mesh.userData.strimer = name;
        group.add(mesh);
      };
      if (l.rgb === 'none') add(c.lights!, mat({ color: '#eceff3', roughness: 0.35 }), true);
      else {
        const map = guideLight(l.rgb === 'rainbow');
        if (l.rgb === 'rainbow') hueMaps.add(map);
        const m = new THREE.MeshBasicMaterial({ map, color: l.rgb === 'rainbow' ? '#ffffff' : l.glow, toneMapped: false });
        mats.add(m);
        add(c.lights!, m, false);
        fanLights.push({ row: `strimer ${name}`, at: c.curve.getPoint(0.5), flow: new THREE.Vector3(0, 0, 1), size: 60, depth: 8, colour: l.rgb === 'rainbow' ? null : l.glow, band: true });
      }
      add(c.clips!, mat({ color: l.clip === 'White' ? '#eceef1' : '#17181c', roughness: 0.55 }), true);
    }
    if (!found.length) return;
    const sleeve = mat({ color: pale ? '#dfe1e5' : '#15161a', roughness: 0.82 });
    const shellM = mat({ color: pale ? '#cfd2d7' : '#0d0e11', roughness: 0.5 });
    const rubber = mat({ color: white ? '#3a3c41' : '#08090a', roughness: 0.95 });
    const dark = mat({ color: '#040405', roughness: 1 });
    const one = (k: 'wires' | 'plugs' | 'grommet' | 'hole' | 'combs', m: THREE.Material, from = found) => {
      const all = from.flatMap((c) => c[k] ?? []);
      if (!all.length) return;
      const g = mergeGeometries(all)!;
      for (const q of all) q.dispose();
      geos.add(g);
      const mesh = new THREE.Mesh(g, m);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.userData.cables = names;
      mesh.userData.ways = found.map((c) => c.curve);
      // Which go through one of the case's own openings.
      mesh.userData.real = found.map((c) => !c.grommet);
      group.add(mesh);
    };
    one('wires', sleeve, found.filter((c) => !c.lights));
    one('plugs', shellM, found.filter((c) => !c.lights));
    // A Strimer's own cable is white and its plugs black, whatever the power supply's colour.
    const strips = found.filter((c) => c.lights);
    one('wires', mat({ color: '#e6e8ec', roughness: 0.6 }), strips);
    one('plugs', mat({ color: '#0d0e11', roughness: 0.5 }), strips);
    one('combs', mat({ color: '#dfe5ec', roughness: 0.25 }), strips);
    // With the tray open round the board, cables go past its edges and need no holes.
    if (!behind) (one('grommet', rubber), one('hole', dark));
    else for (const c of found) (c.grommet?.dispose(), c.hole?.dispose());
  }

  /**
   * The two tubes, from the radiator's end tank to the pump. They leave the tank square to its face, find their way
   * through the open space of the case around the other parts (see tubeRoute.ts), and come into whichever side of the
   * pump has a clear way in, as a builder would lay them. Should no clear way exist, they take a simple bend.
   */
  function addTubes(a0: THREE.Vector3, d: THREE.Vector3, pumpAt: THREE.Vector3, face: PumpFace, across: THREE.Vector3, sleeve = '#121318', sides?: readonly PumpSide[], higher?: (by: number) => { at: THREE.Vector3; face: PumpFace } | null) {
    const tubeM = mat({ color: sleeve === '#121318' ? '#2c2e35' : sleeve, map: braid(), bumpMap: braid(), bumpScale: 1.5, roughness: 0.7 });
    const avoid = new Set(['gpu', 'ram', 'fans', 'radiator', 'psu', 'shroud', 'board', 'pump', 'drive', 'cooler']);
    const obstacles: THREE.Box3[] = [];
    for (const o of group.children) if (avoid.has(o.userData.part as string) && !o.userData.guide) obstacles.push(new THREE.Box3().setFromObject(o));
    // The open space of the main chamber: inside the panels, in front of the tray.
    const bounds = new THREE.Box3(P(rx + R + t, B - t, trayZ), P(D - R - t, R + t, W - t - 1));
    // Out of an upright one they run straight past the fans (25 mm) before turning up in front of them.
    // Out of a flat radiator the tubes hang most of the way down (or up) to the pump's height before turning.
    const startArm = d.y !== 0 ? Math.abs(a0.y - pumpAt.y) * 0.8 : d.x !== 0 ? 40 : undefined;
    // Nobody lays tubes across the front of the pump, over its screen or lights: the space ahead of it is kept free.
    const head = new THREE.Box3();
    for (const o of group.children) if (o.userData.part === 'pump') head.expandByObject(o);
    const view = head.clone().expandByVector(new THREE.Vector3(-6, -6, 0));
    [view.min.z, view.max.z] = [head.max.z + 1, bounds.max.z + 50];
    let ahead = [view];
    // Nor do they climb the side of the pump over the memory from fittings on another side: they sweep out clear of it.
    if (sides && !sides.includes('front')) {
      const memory = new THREE.Box3();
      for (const o of group.children) if (o.userData.part === 'ram') memory.expandByObject(o);
      if (!memory.isEmpty() && memory.min.x > head.max.x) ahead.push(new THREE.Box3(new THREE.Vector3(head.max.x, Math.max(memory.min.y, head.min.y), bounds.min.z), new THREE.Vector3(memory.max.x, memory.max.y, Math.max(memory.max.z, head.max.z - 20))));
    }
    const find = (elbow: boolean, pumpSides = sides) => routeTubes({ start: a0, startDir: d, pump: pumpAt, pumpFace: face, pumpSides, elbow, startArm, bounds, obstacles: [...obstacles, ...ahead] });
    // A small board can hem the pump in with heatsinks, memory and the card, so low fittings have no way out sideways, or a tight one.
    // Real ones are elbows that swivel, so there the tubes climb beside the head.
    const above = a0.y > pumpAt.y + 40;
    const search = (all: boolean) => {
      // Where the fittings have one place, or nothing else gets through, every way out of them is weighed up: straight, and turned up as elbows.
      if (sides || all) return [...find(false), ...find(true)];
      let routes = find(false);
      // Tubes from a tank above the pump go in at the top of it, not round underneath, wherever there is a way.
      const fromTop = (r: { port: THREE.Vector3 }) => r.port.y > 0.5;
      const over = above && !routes.some(fromTop) ? find(true, ['top']) : [];
      if (over.length) return over;
      if (!routes[0] || routes[0].room < 15) {
        const up = find(true);
        if (up[0] && (!routes[0] || up[0].room > routes[0].room)) routes = up;
      }
      return routes;
    };
    // The two fittings stand side by side on the block's face, level with each other (parallel to the board).
    const pairOf = (curve: THREE.Curve<THREE.Vector3>, port: THREE.Vector3, open?: number) => tubePair(curve, across, 9, new THREE.Vector3().crossVectors(port, new THREE.Vector3(0, 0, 1)).normalize(), bounds, open);
    // Of the pump's sides, the one the tubes lie easiest in: the least bend, without going a long way round for it.
    const effort = ({ curve: c, port }: { curve: THREE.Curve<THREE.Vector3>; port: THREE.Vector3 }) => bendOf(c) + c.getLength() * 2e-5 + (above && port.y < -0.5 ? 1 : 0) + (a0.x > pumpAt.x + 40 && port.x < -0.5 ? 0.5 : 0);
    /** How much more tube than the way needs is tried, most first. */
    const SLACK = [1.4, 1.25, 1.12];
    type Laid = { pair: THREE.Curve<THREE.Vector3>[]; side: THREE.Vector3; port: THREE.Vector3; gap: number };
    /** The best pair of tubes into the fittings as they stand now; with `all`, every way in is tried, and with `last`, a simple bend where nothing gets through. */
    const lay = (all = false, last = false): Laid | undefined => {
      const routes = search(all);
      // A loose loop also stays out of the space just round the front of the head, where it would hang across the screen seen from an angle.
      const round = view.clone().expandByVector(new THREE.Vector3(30, 45, 0));
      const crosses = (c: THREE.Curve<THREE.Vector3>) => c.getPoints(60).some((p) => round.containsPoint(p));
      type Way = { curve: THREE.Curve<THREE.Vector3>; side: THREE.Vector3; port: THREE.Vector3 };
      const settled = routes.flatMap((r) => {
        const way = settleTube(r);
        return way ? [{ r, way, effort: effort(way) }] : [];
      });
      // Of each, the loosest tube that lies clear of everything comes first: with only as much tube as the way needs, it would look stretched.
      const ways: (() => Way | null)[] = [
        ...settled.sort((p, q) => p.effort - q.effort).flatMap(({ r, way }) => [...SLACK.map((k) => () => { const w = settleTube(r, k); return w && !crosses(w.curve) ? w : null; }), () => way]),
        ...routes.map((r) => ({ curve: smoothPath(r.points, r.clear), side: r.pumpSide, port: r.port })).sort((p, q) => effort(p) - effort(q)).map((w) => () => w),
      ];
      if (!ways.length) {
        if (!last) return undefined;
        const dx = a0.x - pumpAt.x;
        const dy = a0.y - pumpAt.y;
        const side = sides ? sideVector(sides[0]!) : Math.abs(dx) >= Math.abs(dy) * 0.6 ? new THREE.Vector3(Math.sign(dx) || 1, 0, 0) : new THREE.Vector3(0, Math.sign(dy) || 1, 0);
        const e = pumpAt.clone().addScaledVector(side, faceOn(face, side) + FITTING_LEN);
        const arm = Math.max(30, Math.min(110, a0.distanceTo(pumpAt) * 0.4));
        ways.push(() => ({ curve: new THREE.CubicBezierCurve3(a0, a0.clone().addScaledVector(d, arm), e.clone().addScaledVector(side, arm), e), side, port: side }));
      }
      // The first where neither tube of the pair touches a part, or else the one that comes nearest to that.
      const others = [...obstacles, ...ahead.slice(0, 1)].filter((b) => !b.containsPoint(pumpAt));
      let best: Laid | undefined;
      for (const lie of ways) {
        if (best && best.gap >= 5) break;
        const way = lie();
        if (!way) continue;
        const { curve, side, port } = way;
        for (const open of [0.7, 0]) {
          if (best && best.gap >= 5) break;
          const pair = pairOf(curve, port, open);
          const gap = pairGap(pair, others);
          if (!best || gap > best.gap) best = { pair, side, port, gap };
        }
      }
      return best;
    };
    let best = lay();
    // On a small board the heatsinks can stand right against the fittings on every side: there they sit further up the head.
    let spot = { at: pumpAt, face };
    const own = spot;
    for (let by = 0; (best?.gap ?? -1) < 0 && by <= 48; by += 8) {
      const up = by ? higher?.(by) : own;
      if (!up) break;
      ({ at: pumpAt, face } = up);
      const next = lay(true);
      if (next && next.gap > (best?.gap ?? -Infinity)) [best, spot] = [next, up];
    }
    ({ at: pumpAt, face } = best ? spot : own);
    // Squeezed between a fan and the head, they may run along the very edge of its front.
    if (!best || best.gap < 0) {
      view.expandByVector(new THREE.Vector3(-12, -12, 0));
      const next = lay(true);
      if (next && next.gap > (best?.gap ?? -Infinity)) best = next;
    }
    if (!best) {
      ahead = [];
      best = lay(true, true);
    }
    const { pair, side, port } = best!;
    const elbow = side !== port && Math.abs(side.dot(port)) < 0.5;
    // Fittings in the cooler's colour: black, or white on the white versions with white sleeves.
    const white = sleeve !== '#121318';
    const fitM = mat(white ? { color: '#e9ebee', metalness: 0.2, roughness: 0.35 } : { color: '#191b21', metalness: 0.7, roughness: 0.3 });
    const nutM = mat(white ? { color: '#d4d7dc', metalness: 0.3, roughness: 0.3 } : { color: '#2a2d35', metalness: 0.85, roughness: 0.25 });
    for (const c of pair) {
      const tg = new THREE.TubeGeometry(c, Math.max(48, Math.ceil(c.getLength() / 6)), 6, 12, false);
      braidUv(tg, c.getLength());
      geos.add(tg);
      const tube = new THREE.Mesh(tg, tubeM);
      for (let i = 0; i <= 40; i++) tubeBoxes.push(new THREE.Box3().setFromCenterAndSize(c.getPoint(i / 40), new THREE.Vector3(14, 14, 14)));
      tube.castShadow = true;
      group.add(tube);
      // The fitting: a swivel base flush on the block's face, then a collar the tube is crimped into. Kept as part of
      // the tube so the tube and its fitting are one piece for the fit tests.
      const end = c.getPoint(1);
      const base = end.clone().addScaledVector(side, -FITTING_LEN);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), side);
      const piece = (r0: number, r1: number, from: number, to: number, m: THREE.Material, out = side) => {
        const g = new THREE.CylinderGeometry(r1, r0, to - from, 24);
        geos.add(g);
        const o = new THREE.Mesh(g, m);
        o.quaternion.copy(q);
        o.position.copy(base).addScaledVector(out, (from + to) / 2).sub(tube.position);
        o.castShadow = true;
        tube.add(o);
      };
      // Where on the block it stands.
      const foot = elbow ? base.clone().addScaledVector(port, faceOn(face, port) - base.clone().sub(pumpAt).dot(port)).setZ(pumpAt.z) : base.clone();
      tube.userData.foot = foot.toArray();
      if (elbow) {
        // Out of the block, round the corner and up: a ball where the two legs meet.
        const leg = end.clone().sub(foot).dot(port);
        base.copy(foot);
        q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), port);
        piece(8.5, 8.5, 0, 3, nutM, port);
        piece(7.4, 7.4, 3, leg, fitM, port);
        const ball = new THREE.SphereGeometry(7.6, 24, 16);
        geos.add(ball);
        const o = new THREE.Mesh(ball, fitM);
        o.position.copy(foot).addScaledVector(port, leg);
        o.castShadow = true;
        tube.add(o);
        base.copy(end).addScaledVector(side, -FITTING_LEN);
        q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), side);
        piece(7.4, 7.4, 0, FITTING_LEN - 5, fitM);
        piece(8, 8, FITTING_LEN - 5, FITTING_LEN - 2.5, nutM);
      } else {
        piece(8.5, 8.5, 0, 3.5, nutM);
        piece(7.6, 7.6, 3.5, FITTING_LEN - 2.5, fitM);
      }
      piece(7.6, 6.6, FITTING_LEN - 2.5, FITTING_LEN + 1.5, fitM);
      // The same at the radiator: a nut against the tank and the crimped collar the sleeve disappears into.
      base.copy(c.getPoint(0));
      q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
      piece(8.5, 8.5, 0, 3, nutM, d);
      piece(7.4, 7.4, 3, 13, fitM, d);
      piece(7.4, 6.6, 13, 15, fitM, d);
    }
  }

  // ----- airflow -----
  let air: AirflowMesh | undefined;
  if (opt.airflow) {
    group.updateMatrixWorld(true);
    const boxOf = (part: string) => {
      const u = new THREE.Box3();
      for (const o of group.children) if (o.userData.part === part) u.expandByObject(o, true);
      return u.isEmpty() ? null : u;
    };
    const cooler = L?.type === 'Air' && L.specs.air?.fans.length !== 0 ? boxOf('cooler') : null;
    const card = boxOf('gpu');
    const solids = group.children.filter((o) => ['board', 'gpu', 'cooler', 'pump', 'ram', 'psu', 'shroud', 'drive'].includes(o.userData.part as string)).flatMap((o) => boardBoxes(o)).filter((q) => !q.isEmpty());
    const cardFans = rotors.flatMap((r) => {
      let o: THREE.Object3D | null = r;
      while (o && o.userData.part !== 'gpu') o = o.parent;
      if (!o || !card) return [];
      const at = r.getWorldPosition(new THREE.Vector3());
      const size = new THREE.Box3().setFromObject(r).getSize(new THREE.Vector3());
      const axis = new THREE.Vector3(0, 0, 1).transformDirection(r.matrixWorld);
      // Its fans draw from the side they are nearest to, into the card.
      if (axis.dot(card.getCenter(new THREE.Vector3()).sub(at)) < 0) axis.negate();
      return [{ at, dir: axis, size: Math.max(size.x, size.y, size.z) }];
    });
    const down = !!cooler && (L!.specs.air?.tw === 'down' || (L!.specs.h ?? 150) <= LOW_PROFILE_MM);
    const mid = cooler?.getCenter(new THREE.Vector3());
    air = drawAirflow(
      planAirflow({
        outer: new THREE.Box3(P(0, H, 0), P(D, 0, W)),
        inner: new THREE.Box3(P(rx + t + 6, B - t - 6, trayZ + 6), P(D - t - 6, t + 6, W - t - 8)),
        fans: flowFans,
        cooler: cooler && mid ? (down ? { from: mid.clone().setZ(cooler.max.z + 14), to: mid.clone().setZ(cooler.min.z + 10), size: 90 } : { from: mid.clone().setX(cooler.max.x + 14), to: mid.clone().setX(cooler.min.x - 14), size: 110 }) : null,
        gpu: card && cardFans.length ? { box: card, fans: cardFans, out: Math.abs(cardFans[0]!.dir.y) > 0.7 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0) } : null,
        solids,
        up: over ? new THREE.Vector3(0, 1, 0).applyMatrix4(over.clone().invert()).round() : undefined,
        slots: P(rx + t, (b ? sy : H / 2) + 130, (trayZ + W) / 2),
      }),
    );
    // A guide, not a part: left out of pictures sent for an AI photo and of the fit checks.
    air.object.userData.guide = true;
    group.add(air.object);
  }

  return {
    group,
    rotors,
    rainbow,
    hueMaps: [...hueMaps],
    air,
    fanLights: over ? fanLights.map((l) => ({ ...l, at: l.at.clone().applyMatrix4(over), flow: l.flow.clone().applyMatrix4(over) })) : fanLights,
    over,
    cables: cablesDrawn,
    pale: white,
    size: [real.D, C.ft === undefined ? real.H + 10 : real.H, real.W],
    dispose: () => {
      air?.dispose();
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      textures.forEach((x) => x.dispose());
    },
  };
}

/** A short description of the build for an image model, written from the chosen parts and fans. */
export function describeBuild(s: SceneInput, opt: Pick<Scene3dOptions, 'colour' | 'side' | 'panelOff'> = {}): string {
  const c = s.case;
  const fs: string[] = [];
  if (c) {
    for (const z of c.specs.zones) {
      const zs = s.fans[z.id];
      const l = zs?.slots.filter((f) => f.on) ?? [];
      if (!zs || !l.length) continue;
      const styles = [
        ...new Set(l.map((f) => `${f.color.toLowerCase()}${f.rgb === 'none' ? ' unlit' : f.rgb === 'rainbow' ? ' rainbow RGB' : ` ${colourWord(f.glow)} glowing RGB`}`)),
      ].join('/');
      fs.push(`${l.length} ${z.label.replace(/ \(.*\)/, '').toLowerCase()} ${zs.size} mm ${styles} fan${l.length > 1 ? 's' : ''}`);
    }
  }
  const parts: string[] = [];
  if (s.mobo) parts.push(`${s.mobo.name} motherboard`);
  if (s.cool) {
    const lcd = s.cool.specs.lcd;
    const sl = pumpLookFor(s.cool.slug);
    const content = sl && (!s.lcd || s.lcd.show === 'stock') ? `showing ${STOCK_WORDS[sl]}` : describeLcdContent(s.lcd);
    const screen = lcd ? `, its pump facing the glass has ${describeScreen(lcd)} ${content}` : '';
    const col = aioWhite(s.cool) ? 'white ' : '';
    parts.push(s.cool.type === 'AIO' ? `${col}${s.cool.brand} ${s.cool.name} liquid cooler with a ${s.cool.specs.r} mm radiator${screen}` : `${s.cool.name} tower air cooler`);
  }
  if (s.ram) parts.push(`${s.ram.specs.k} sticks of ${s.ram.specs.rgb ? 'RGB ' : ''}memory`);
  if (s.gpu) {
    const m = effectiveGpuMount(c, s.gpuMount);
    const how = m === 'vertical' ? ', mounted vertically on a riser with its fans facing the glass' : m === 'upright' && c?.specs.gm?.some((q) => q.lie) ? (cardBehind(c.specs) ? ', in its own chamber behind the motherboard on a riser' : ', in its own chamber over the motherboard on a riser') : m === 'upright' && c?.specs.gm?.some((q) => q.far) ? ', standing on its end behind the motherboard on a riser' : m === 'upright' ? ', standing upright at the front of the case on a riser' : '';
    parts.push(`${s.gpu.name} graphics card${how}`);
  }
  const size = c
    ? ` (${c.specs.lay === 'itx' || c.specs.H < 380 ? 'compact small form factor case' : c.specs.H >= 500 ? 'full tower' : 'mid tower'}, ${Math.round(caseSize(c.specs).H)} mm tall, ${Math.round(caseSize(c.specs).W)} mm wide, ${Math.round(caseSize(c.specs).D)} mm deep)`
    : '';
  return `${c ? describeCase(c, opt) : 'black mid-tower PC case with a tempered glass side panel'}${size}. Parts: ${parts.join(', ') || 'none yet'}. Fans: ${fs.join('; ') || 'none'}.`;
}

/** The details of a retro front in words, e.g. "three 5.25 inch floppy bay covers, a control panel ...". */
function retroWords(face: FrontPart[]): string {
  const n = (k: FrontPart['k']) => face.filter((p) => p.k === k).length;
  const num = ['', 'a', 'two', 'three', 'four'];
  const out: string[] = [];
  if (n('bay')) out.push(`${num[n('bay')] ?? n('bay')} 5.25 inch floppy bay cover${n('bay') > 1 ? 's' : ''}`);
  if (n('odd')) out.push('an optical drive bay');
  if (n('fdd')) out.push('a 3.5 inch floppy drive');
  if (n('ctl')) out.push('a grey control panel with a red power switch, turbo button and red LED display');
  if (n('slats')) out.push(`slatted ${face.some((p) => p.k === 'slats' && p.d === 'v') ? 'vertical ' : ''}air vents`);
  return out.length > 1 ? `${out.slice(0, -1).join(', ')} and ${out[out.length - 1]}` : out[0] ?? 'drive bays';
}

const PANEL_WORDS: Record<string, string> = { mesh: 'perforated mesh', glass: 'tempered glass', solid: 'solid', wood: 'wooden slat' };

/** The case's colour and panels in words, e.g. "white Lian Li Lancool 216 PC case with a perforated mesh front ...". */
export function describeCase(c: Part<CaseSpecs>, opt: Pick<Scene3dOptions, 'colour' | 'side' | 'panelOff'> = {}): string {
  const L = caseLook(c);
  const col = L.col[Math.min(L.col.length - 1, Math.max(0, opt.colour ?? 0))]!;
  const side = opt.side && L.sd.includes(opt.side) ? opt.side : L.sd[0]!;
  const bits = [
    L.face ? `a retro front with ${retroWords(L.face)}` : `a ${PANEL_WORDS[L.fr]} front${L.fold ? ' folded into angled facets' : ''}${L.gap ? ' with intake slots down its edges' : ''}`,
    opt.panelOff ? 'its side panel off' : `a ${PANEL_WORDS[side]} side panel`,
    `a ${PANEL_WORDS[L.tp]} top`,
  ];
  if (L.rib) bits.push('ribbed front edges');
  if (L.cn === 'pano') bits.push('front and side glass meeting with no corner pillar');
  if (L.cn === 'angle') bits.push('a 45 degree angled glass strip at the front corner');
  if (L.cn === 'curve') bits.push('curved glass wrapping round the front corner');
  if (L.trim && col[2]) bits.push('wood trim round the front and top');
  if (L.led) bits.push(L.led === 'edges' ? 'RGB light strips down the front edges' : 'an RGB light strip along the base');
  return `${col[0].toLowerCase()} ${c.brand} ${c.name} PC case with ${bits.slice(0, -1).join(', ')} and ${bits[bits.length - 1]}`;
}
