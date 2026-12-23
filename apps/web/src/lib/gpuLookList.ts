/**
 * Graphics card lines the 3D view draws in their own look: fan rings and hub, where the lights are, the
 * backplate's blow-through cut-out and the power plugs on the top edge. Built from reviews' descriptions and the makers'
 * spec pages (see docs/GPU_LOOKS.md); the models are made in gpuStyles.ts,
 * and each line's shroud front in gpuShrouds.ts. Kept apart from it so the parts picker can
 * tell which cards have a look without loading three.js.
 *
 * Positions are fractions: x along the card from the bracket (0) to the far end (1), y across it from the slot edge
 * (0) to the top edge that faces the glass (1).
 */
import type { GpuSpecs, Part } from '@pcbuilder/shared';

export type GpuLookId =
  | 'fe'
  | 'asus-tuf'
  | 'asus-prime'
  | 'asus-dual'
  | 'asus-dual-silver'
  | 'rog-astral'
  | 'msi-gaming'
  | 'msi-ventus'
  | 'msi-shadow'
  | 'msi-suprim'
  | 'msi-vanguard'
  | 'sapphire-pulse'
  | 'sapphire-pulse-7'
  | 'sapphire-pure'
  | 'sapphire-nitro'
  | 'sapphire-nitro-7'
  | 'sapphire-nitro-79'
  | 'gb-windforce'
  | 'gb-eagle'
  | 'gb-gaming'
  | 'aorus'
  | 'aorus-elite'
  | 'zotac-solid'
  | 'zotac-twin'
  | 'pny'
  | 'pny-slim'
  | 'pny-argb'
  | 'xfx-swift'
  | 'xfx-quicksilver'
  | 'xfx-mercury'
  | 'asrock-steel-legend'
  | 'asrock-challenger'
  | 'asrock-taichi'
  | 'intel-le';

/** A light. `edge` and `logo` sit on the top edge, `hubs` lights the fans (or `only` one). Lights on the front are in gpuShrouds.ts. */
export type GpuLight =
  | { k: 'edge'; x0: number; x1: number }
  | { k: 'logo'; x0: number; x1: number }
  | { k: 'hubs'; only?: number }
  | { k: 'rings' }
  /** A small screen on the top edge (AORUS Master). */
  | { k: 'screen'; x0: number; x1: number };

export interface GpuLook {
  /** Fan blades joined at the tips by an outer ring. */
  ring: boolean;
  /** Blades per fan, where reviews give it; else 9. */
  blades?: number;
  /** Colour of the hub sticker, and of the ring round it (Pulse red, ZOTAC gold). */
  hub: string;
  hubRing?: string;
  lights: GpuLight[];
  /** Backplate colour, and lines printed on it. */
  bp: string;
  bpLines?: string;
  /** Blow-through cut-out in the backplate over the far end (fraction of the length). 0 for none. */
  cut: number;
  /** The top edge shows the fins between a few shroud wraps (most cards), or is closed. */
  open: boolean;
  /** Power plugs: where along the top edge, and whether hidden under a cover (Nitro+). Count comes from powerPlugs. */
  plug: { at: number; hidden?: 1; plugs?: PowerPlugs };
  /** A fourth fan on the backplate side, over the blow-through (ROG Astral). */
  backFan?: 1;
}

export type PowerPlugs = '16pin' | '1x8' | '2x8' | '3x8';

const DARK = '#1b1d22';

export const GPU_LOOKS: Record<GpuLookId, GpuLook> = {
  // NVIDIA Founders Edition: cast dark grey frame, two fans with rings both on the front, fins showing through the back
  // behind each fan, white V lights and a backlit GeForce RTX on the top edge, 12V-2x6 set into the middle at an angle.
  fe: {
    ring: true,
    blades: 7,
    hub: '#202227',
    lights: [{ k: 'logo', x0: 0.2, x1: 0.42 }],
    bp: '#3a3d45',
    cut: 0,
    open: false,
    plug: { at: 0.5 },
  },
  // TUF Gaming (RTX 50, RX 9070): brushed black aluminium front with bare aluminium strips at the ends, thick rings
  // round each fan, backlit TUF logo and silver stripe at the far end of the top edge, grey striped backplate.
  'asus-tuf': {
    ring: true,
    blades: 11,
    hub: '#2a2d33',
    lights: [{ k: 'logo', x0: 0.8, x1: 0.95 }],
    bp: '#3c4048',
    bpLines: '#6b7079',
    cut: 0.3,
    open: true,
    plug: { at: 0.55 },
  },
  // Prime: flat plastic front with white accent lines, 11-blade fans joined by an outer ring, no lights.
  'asus-prime': {
    ring: true,
    blades: 11,
    hub: '#2a2d33',
    lights: [],
    bp: DARK,
    cut: 0.25,
    open: true,
    plug: { at: 0.55 },
  },
  // Dual: the two-fan Prime style, grey trim, no lights.
  'asus-dual': {
    ring: true,
    blades: 9,
    hub: '#2a2d33',
    lights: [],
    bp: DARK,
    cut: 0.25,
    open: true,
    plug: { at: 0.55 },
  },
  // Dual RTX 5060 / 5060 Ti / 5070: gloss black with silver panels round the lower half of the fans, no lights.
  'asus-dual-silver': {
    ring: true,
    blades: 11,
    hub: '#2a2d33',
    lights: [],
    bp: DARK,
    cut: 0.25,
    open: true,
    plug: { at: 0.55 },
  },
  // ROG Astral: four fans (three on the front with chrome rings, one on the back over the blow-through), a soft light
  // bar along the top edge above the ROG logo.
  'rog-astral': {
    ring: true,
    blades: 7,
    hub: '#33353b',
    lights: [{ k: 'edge', x0: 0.3, x1: 0.95 }],
    bp: '#20232a',
    cut: 0.3,
    open: false,
    plug: { at: 0.55 },
    backFan: 1,
  },
  // Gaming Trio / Gaming: metallic grey base with black accents and dark see-through sides that show lit fins; a lit
  // silver logo and stripes towards the far end of the top edge; dragon over the blow-through.
  'msi-gaming': {
    ring: true,
    blades: 7,
    hub: '#25272c',
    lights: [{ k: 'edge', x0: 0.1, x1: 0.62 }, { k: 'logo', x0: 0.64, x1: 0.8 }],
    bp: '#2a2c31',
    cut: 0.26,
    open: false,
    plug: { at: 0.62 },
  },
  // Ventus: silver front over a black body, no lights.
  'msi-ventus': {
    ring: true,
    blades: 7,
    hub: '#2a2d33',
    lights: [],
    bp: DARK,
    cut: 0.25,
    open: true,
    plug: { at: 0.58 },
  },
  // Shadow: the all-black, unlit MSI card, one plate per fan.
  'msi-shadow': {
    ring: true,
    blades: 9,
    hub: '#2a2d33',
    lights: [],
    bp: DARK,
    cut: 0.25,
    open: true,
    plug: { at: 0.58 },
  },
  // Suprim: silver metal with grey highlights, RGB near the fans, lit Suprim text and corner logo.
  'msi-suprim': {
    ring: true,
    blades: 7,
    hub: '#b9bcc1',
    lights: [{ k: 'edge', x0: 0.15, x1: 0.75 }, { k: 'logo', x0: 0.78, x1: 0.95 }],
    bp: '#a2a6ad',
    cut: 0.26,
    open: false,
    plug: { at: 0.6 },
  },
  // Vanguard: black with three dark aluminium panels, recessed lights the full length above and below the middle
  // strip, a lit crystal logo over the third fan; brushed silver backplate.
  'msi-vanguard': {
    ring: true,
    blades: 7,
    hub: '#25272c',
    lights: [
      { k: 'logo', x0: 0.7, x1: 0.92 },
    ],
    bp: '#b0b4ba',
    cut: 0.26,
    open: true,
    plug: { at: 0.6 },
  },
  // Pulse: black plastic with red accent lines, 7-blade fans with an outer ring, hub with a red ring, raised grey
  // section in the middle of the top edge, no lights; 8-pin plugs on the top edge.
  'sapphire-pulse': {
    ring: true,
    blades: 7,
    hub: '#b9bdc3',
    hubRing: '#1b1c1f',
    lights: [],
    bp: DARK,
    bpLines: '#c8102e',
    cut: 0.3,
    open: true,
    plug: { at: 0.62 },
  },
  // Pulse RX 7000: grey rails round a black panel with red marks, dark hubs with a red ring.
  'sapphire-pulse-7': {
    ring: true,
    blades: 9,
    hub: '#1d1b1c',
    hubRing: '#1b1c1f',
    lights: [],
    bp: DARK,
    bpLines: '#c8102e',
    cut: 0.25,
    open: true,
    plug: { at: 0.62 },
  },
  // Pure: the Pulse cooler in white with grey trim and a white backplate.
  'sapphire-pure': {
    ring: true,
    blades: 7,
    hub: '#c9ccd2',
    hubRing: '#c3c6cc',
    lights: [{ k: 'edge', x0: 0.37, x1: 0.55 }],
    bp: '#e3e5e9',
    cut: 0.3,
    open: true,
    plug: { at: 0.62 },
  },
  // Nitro+ RX 9000: warm grey perforated metal, an RGB zone along the top edge, a metal backplate cover that hides the power plug.
  'sapphire-nitro': {
    ring: true,
    blades: 7,
    hub: '#9ea3ab',
    lights: [{ k: 'edge', x0: 0.08, x1: 0.92 }],
    bp: '#33363d',
    cut: 0.22,
    open: false,
    plug: { at: 0.85, hidden: 1 },
  },
  // Nitro+ RX 7700 XT / 7800 XT: dark grey metal with silver ends, lights along the top edge.
  'sapphire-nitro-7': {
    ring: true,
    blades: 11,
    hub: '#b9bdc3',
    lights: [{ k: 'edge', x0: 0.06, x1: 0.56 }],
    bp: '#33363d',
    cut: 0.22,
    open: false,
    plug: { at: 0.72 },
  },
  // Nitro+ RX 7900: the same card in silver, lit along both long edges.
  'sapphire-nitro-79': {
    ring: true,
    blades: 11,
    hub: '#b9bdc3',
    lights: [{ k: 'edge', x0: 0.06, x1: 0.56 }],
    bp: '#33363d',
    cut: 0.22,
    open: false,
    plug: { at: 0.72 },
  },
  // WINDFORCE: black plastic with grey accents, no lights.
  'gb-windforce': {
    ring: false,
    blades: 9,
    hub: '#2a2d33',
    lights: [],
    bp: DARK,
    cut: 0.25,
    open: true,
    plug: { at: 0.6 },
  },
  // EAGLE SFF: raised textured areas and a subtle LED strip along the top edge.
  'gb-eagle': {
    ring: false,
    blades: 9,
    hub: '#2a2d33',
    lights: [{ k: 'edge', x0: 0.4, x1: 0.9 }],
    bp: DARK,
    cut: 0.25,
    open: true,
    plug: { at: 0.6 },
  },
  // GAMING (OC): black with grey accents; an ARGB strip behind a sliding see-through logo near the far end of the top
  // edge; 8-pin plugs set into the card.
  'gb-gaming': {
    ring: false,
    blades: 9,
    hub: '#2a2d33',
    lights: [{ k: 'edge', x0: 0.62, x1: 0.94 }],
    bp: '#26292f',
    cut: 0.25,
    open: true,
    plug: { at: 0.5 },
  },
  // AORUS: black with silver trim, lit rings round the fans; the Master adds a small screen on the top edge.
  aorus: {
    ring: false,
    blades: 9,
    hub: '#2a2d33',
    lights: [{ k: 'rings' }, { k: 'edge', x0: 0.7, x1: 0.94 }],
    bp: '#26292f',
    cut: 0.25,
    open: false,
    plug: { at: 0.55 },
  },
  // AORUS Elite: dark grey with slanted slots under the fans, lit rings.
  'aorus-elite': {
    ring: false,
    blades: 9,
    hub: '#2a2d33',
    lights: [{ k: 'rings' }, { k: 'edge', x0: 0.7, x1: 0.94 }],
    bp: '#26292f',
    cut: 0.25,
    open: false,
    plug: { at: 0.55 },
  },
  // SOLID: gunmetal shroud with slits, BladeLink fans (blades joined by an outer ring) with reflective gold centres and
  // gold accents, RGB only in the ZOTAC GAMING logo on the top edge; 12VHPWR in the middle of the card.
  'zotac-solid': {
    ring: true,
    blades: 11,
    hub: '#b59c7d',
    lights: [{ k: 'logo', x0: 0.7, x1: 0.9 }],
    bp: '#2c2f35',
    cut: 0.25,
    open: true,
    plug: { at: 0.5 },
  },
  // Twin Edge (and AMP): two BladeLink fans, grey trim, no lights; white on the White Editions.
  'zotac-twin': {
    ring: true,
    blades: 11,
    hub: '#3a3d44',
    lights: [],
    bp: DARK,
    cut: 0.25,
    open: true,
    plug: { at: 0.5 },
  },
  // PNY (OC) Triple / Dual / Slim / Single: black with grey bars, no lights.
  pny: {
    ring: false,
    blades: 9,
    hub: '#2a2d33',
    lights: [],
    bp: DARK,
    cut: 0.22,
    open: true,
    plug: { at: 0.55 },
  },
  // PNY Slim: a smooth two-fan slab in two greys, no lights.
  'pny-slim': {
    ring: false,
    blades: 9,
    hub: '#2a2d33',
    lights: [],
    bp: DARK,
    cut: 0.22,
    open: true,
    plug: { at: 0.55 },
  },
  // PNY ARGB EPIC-X: light bars along the front and the top edge.
  'pny-argb': {
    ring: false,
    blades: 9,
    hub: '#2a2d33',
    lights: [
      { k: 'edge', x0: 0.1, x1: 0.9 },
    ],
    bp: DARK,
    cut: 0.22,
    open: true,
    plug: { at: 0.55 },
  },
  // Swift: mostly black soft-touch plastic, a lit XFX logo at the end of the top edge; white on the White Edition.
  'xfx-swift': {
    ring: false,
    blades: 13,
    hub: '#2a2d33',
    lights: [{ k: 'logo', x0: 0.84, x1: 0.96 }],
    bp: DARK,
    cut: 0.3,
    open: true,
    plug: { at: 0.6 },
  },
  // Quicksilver: black, its front falling away in long slanted facets.
  'xfx-quicksilver': {
    ring: false,
    blades: 13,
    hub: '#2a2d33',
    lights: [],
    bp: DARK,
    cut: 0.3,
    open: true,
    plug: { at: 0.6 },
  },
  // Mercury with RGB: a light along the whole top edge, flaring at both ends.
  'xfx-mercury': {
    ring: false,
    blades: 13,
    hub: '#2a2d33',
    lights: [],
    bp: DARK,
    cut: 0.3,
    open: false,
    plug: { at: 0.6 },
  },
  // Steel Legend: light grey and white split at an angle near the middle fan, see-through fans lit from the hub, a
  // backlit logo between the first two fans; white backplate with big cut-outs at the end; 8-pin plugs set in 20 mm.
  'asrock-steel-legend': {
    ring: true,
    hub: '#e8eaee',
    lights: [{ k: 'hubs' }],
    bp: '#e6e7ea',
    bpLines: '#a7abb2',
    cut: 0.25,
    open: true,
    plug: { at: 0.6 },
  },
  // Challenger: plain black with grey trim, no lights.
  'asrock-challenger': {
    ring: false,
    blades: 11,
    hub: '#2a2d33',
    lights: [],
    bp: DARK,
    cut: 0.25,
    open: true,
    plug: { at: 0.6 },
  },
  // Taichi: black with metallic trim and an RGB bar along the top edge.
  'asrock-taichi': {
    ring: true,
    blades: 11,
    hub: '#2a2d33',
    lights: [{ k: 'hubs', only: 1 }, { k: 'edge', x0: 0.15, x1: 0.9 }],
    bp: '#2a2c31',
    cut: 0.25,
    open: false,
    plug: { at: 0.6 },
  },
  // Arc Limited Edition: all matte black, a white-lit Arc logo, blow-through cut-out.
  'intel-le': {
    ring: false,
    blades: 11,
    hub: '#55585e',
    lights: [{ k: 'logo', x0: 0.42, x1: 0.62 }],
    bp: '#1d1f24',
    cut: 0.3,
    open: false,
    plug: { at: 0.75 },
  },
};

/** Line rules on "brand name", first match wins. */
const RULES: [RegExp, GpuLookId][] = [
  [/Founders Edition/i, 'fe'],
  [/^ASUS .*TUF/i, 'asus-tuf'],
  [/^ASUS .*ROG Astral/i, 'rog-astral'],
  [/^ASUS .*Prime/i, 'asus-prime'],
  [/^ASUS .*Dual .*RTX 50[67]0/i, 'asus-dual-silver'],
  [/^ASUS .*Dual/i, 'asus-dual'],
  [/^MSI .*Suprim/i, 'msi-suprim'],
  [/^MSI .*Vanguard/i, 'msi-vanguard'],
  [/^MSI .*Ventus/i, 'msi-ventus'],
  [/^MSI .*Shadow/i, 'msi-shadow'],
  [/^MSI .*Gaming/i, 'msi-gaming'],
  [/^Sapphire .*Pulse.*RX 7/i, 'sapphire-pulse-7'],
  [/^Sapphire .*Pulse/i, 'sapphire-pulse'],
  [/^Sapphire .*Pure/i, 'sapphire-pure'],
  [/^Sapphire .*Nitro.*RX 79/i, 'sapphire-nitro-79'],
  [/^Sapphire .*Nitro.*RX 7/i, 'sapphire-nitro-7'],
  [/^Sapphire .*Nitro/i, 'sapphire-nitro'],
  [/^Gigabyte .*AORUS.*Elite/i, 'aorus-elite'],
  [/^Gigabyte .*AORUS/i, 'aorus'],
  [/^Gigabyte .*Windforce/i, 'gb-windforce'],
  [/^Gigabyte .*Eagle/i, 'gb-eagle'],
  [/^Gigabyte .*Gaming/i, 'gb-gaming'],
  [/^Gigabyte .*Low Profile/i, 'gb-windforce'],
  [/^ZOTAC .*Solid/i, 'zotac-solid'],
  [/^ZOTAC .*(Twin Edge|AMP)/i, 'zotac-twin'],
  [/^PNY .*ARGB/i, 'pny-argb'],
  [/^PNY .*Slim/i, 'pny-slim'],
  [/^PNY /i, 'pny'],
  [/^XFX .*Quicksilver/i, 'xfx-quicksilver'],
  [/^XFX .*Mercury/i, 'xfx-mercury'],
  [/^XFX .*Swift/i, 'xfx-swift'],
  [/^ASRock .*Steel Legend/i, 'asrock-steel-legend'],
  [/^ASRock .*Challenger/i, 'asrock-challenger'],
  [/^ASRock .*Taichi/i, 'asrock-taichi'],
  [/^Intel .*Limited Edition/i, 'intel-le'],
];

type CardRef = Pick<Part<GpuSpecs>, 'brand' | 'name'>;

/** The look for a card, or null when its line has none yet (it gets the plain card). */
export function gpuLookFor(g: CardRef | null | undefined): GpuLookId | null {
  if (!g) return null;
  const s = `${g.brand} ${g.name}`;
  return RULES.find(([re]) => re.test(s))?.[1] ?? null;
}

/**
 * The power plugs on the card's top edge. Cards checked in reviews say so in their look (Pulse: two 8-pin; Steel
 * Legend: two 8-pin; GAMING OC RX 9070 XT: three 8-pin); the rest follow the usual rule for their chip and power.
 */
export function powerPlugs(g: Part<GpuSpecs>, look: GpuLookId | null): PowerPlugs {
  const chip = g.specs.chip ?? g.name;
  const w = g.specs.tdp;
  if (look === 'fe' || look === 'sapphire-nitro' || look === 'asrock-taichi') return '16pin';
  if (/GeForce/i.test(chip)) return w >= 240 ? '16pin' : '1x8';
  if (/Arc/i.test(chip)) return '1x8';
  if (look === 'sapphire-pulse' || look === 'sapphire-pulse-7' || look === 'sapphire-pure' || look === 'asrock-steel-legend') return w <= 160 ? '1x8' : '2x8';
  if (look === 'gb-gaming' && w >= 300) return '3x8';
  return w <= 160 ? '1x8' : w < 320 ? '2x8' : '3x8';
}
