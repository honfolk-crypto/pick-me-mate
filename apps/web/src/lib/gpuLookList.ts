/**
 * Graphics card lines the 3D view draws in their own look: fan rings and hub, where the lights are and the power plugs
 * on the top edge. Built from photos, reviews and the makers' spec pages (see docs/GPU_LOOKS.md); the models are made in
 * gpuStyles.ts, each line's shroud front in gpuShrouds.ts, its backplate and the names on its top edge in gpuBacks.ts. Kept apart from it so the parts picker can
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
  | 'sapphire-nitro-96'
  | 'sapphire-nitro-7'
  | 'sapphire-nitro-79'
  | 'gb-windforce'
  | 'gb-low'
  | 'gb-eagle'
  | 'gb-gaming'
  | 'aorus'
  | 'aorus-elite'
  | 'zotac-solid'
  | 'zotac-twin'
  | 'zotac-amp'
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

/** A light. `edge` is a bar on the top edge, `v` its place from the fan side and `tall` its height as shares of the thickness (lit names are in gpuBacks.ts), `hubs` lights the fans (or `only` one). Lights on the front are in gpuShrouds.ts. */
export type GpuLight =
  | { k: 'edge'; x0: number; x1: number; v?: number; tall?: number }
  | { k: 'hubs'; only?: number }
  /** Light round each fan opening, in this many arcs, lit over this share of the way round; `geforce` leaves the line's Radeon cards without. */
  | { k: 'rings'; arcs: number; fill?: number; geforce?: 1 }
  /** A small screen on the top edge (AORUS Master). */
  | { k: 'screen'; x0: number; x1: number };

export interface GpuLook {
  /** Fan blades joined at the tips by an outer ring. */
  ring: boolean;
  /** Colour of the hub sticker, and of the ring round it (Pulse red, ZOTAC gold). */
  hub: string;
  hubRing?: string;
  lights: GpuLight[];
  /** The top edge shows the fins between a few shroud wraps (most cards), or is closed. */
  open: boolean;
  /** Power plugs: where along the top edge, and whether hidden under a cover (Nitro+). Count comes from powerPlugs. `end`: facing the far end, its mouth at that place. `deep`: set this many mm in from the edge. */
  /** `two`: its place on the two fan cards. `dark`: black sockets on the white card too. */
  plug: { at: number; two?: number; geforce?: number; chips?: Record<string, number>; hidden?: 1; dark?: 1; plugs?: PowerPlugs; end?: 1; deep?: number };
  /** A fourth fan on the backplate side, over the blow-through (ROG Astral). */
  backFan?: 1;
}

export type PowerPlugs = '16pin' | '1x8' | '2x8' | '3x8';

export const GPU_LOOKS: Record<GpuLookId, GpuLook> = {
  // NVIDIA Founders Edition: cast dark grey frame, two fans with rings both on the front, fins showing through the back
  // behind each fan, white V lights and a backlit GeForce RTX on the top edge, 12V-2x6 set into the middle at an angle.
  fe: {
    ring: true,
    hub: '#202227',
    lights: [],
    open: false,
    plug: { at: 0.6 },
  },
  // TUF Gaming (RTX 50, RX 9070): brushed black aluminium front with bare aluminium strips at the ends, thick rings
  // round each fan, backlit TUF logo and silver stripe at the far end of the top edge, grey striped backplate.
  'asus-tuf': {
    ring: true,
    hub: '#2a2d33',
    lights: [],
    open: true,
    plug: { at: 0.59, chips: { '5070': 0.63, '9070': 0.56, '9070 XT': 0.56, '9060 XT': 0.555 } },
  },
  // Prime: flat plastic front with white accent lines, 11-blade fans joined by an outer ring, no lights.
  'asus-prime': {
    ring: true,
    hub: '#2a2d33',
    lights: [],
    open: true,
    plug: { at: 0.57, chips: { '5060 Ti': 0.53, '9060 XT': 0.54, '5070 Ti': 0.664, '5080': 0.664, '9070': 0.635, '9070 XT': 0.593, '9070 EVO': 0.625 } },
  },
  // Dual: the two-fan Prime style, grey trim, no lights.
  'asus-dual': {
    ring: true,
    hub: '#2a2d33',
    lights: [],
    open: true,
    plug: { at: 0.83 },
  },
  // Dual RTX 5060 / 5060 Ti / 5070: gloss black with silver panels round the lower half of the fans, no lights.
  'asus-dual-silver': {
    ring: true,
    hub: '#2a2d33',
    lights: [],
    open: true,
    plug: { at: 0.715 },
  },
  // ROG Astral: four fans (three on the front with chrome rings, one on the back over the blow-through), a soft light
  // bar along the whole top edge above the ROG logo.
  'rog-astral': {
    ring: true,
    hub: '#33353b',
    lights: [{ k: 'edge', x0: 0.04, x1: 0.96, v: 0.34, tall: 0.07 }],
    open: false,
    plug: { at: 0.65 },
    backFan: 1,
  },
  // Gaming Trio / Gaming: metallic grey base with black accents and dark see-through sides that show lit fins; a lit
  // silver logo and stripes towards the far end of the top edge; dragon over the blow-through.
  'msi-gaming': {
    ring: true,
    hub: '#25272c',
    lights: [],
    open: false,
    plug: { at: 0.5, two: 0.46 },
  },
  // Ventus: silver front over a black body, no lights.
  'msi-ventus': {
    ring: true,
    hub: '#2a2d33',
    lights: [],
    open: true,
    plug: { at: 0.49, two: 0.68 },
  },
  // Shadow: the all-black, unlit MSI card, one plate per fan.
  'msi-shadow': {
    ring: true,
    hub: '#2a2d33',
    lights: [],
    open: true,
    plug: { at: 0.49 },
  },
  // Suprim: silver metal with grey highlights, RGB near the fans, lit Suprim text and corner logo.
  'msi-suprim': {
    ring: true,
    hub: '#b9bcc1',
    lights: [],
    open: false,
    plug: { at: 0.42 },
  },
  // Vanguard: black with three dark aluminium panels, recessed lights the full length above and below the middle
  // strip, a lit crystal logo over the third fan; brushed silver backplate.
  'msi-vanguard': {
    ring: true,
    hub: '#25272c',
    lights: [],
    open: true,
    plug: { at: 0.42 },
  },
  // Pulse: black plastic with red accent lines, 7-blade fans with an outer ring, hub with a red ring, raised grey
  // section in the middle of the top edge, no lights; 8-pin plugs on the top edge.
  'sapphire-pulse': {
    ring: true,
    hub: '#b9bdc3',
    hubRing: '#1b1c1f',
    lights: [],
    open: true,
    plug: { at: 0.56 },
  },
  // Pulse RX 7000: grey rails round a black panel with red marks, dark hubs with a red ring.
  'sapphire-pulse-7': {
    ring: true,
    hub: '#1d1b1c',
    hubRing: '#1b1c1f',
    lights: [],
    open: true,
    plug: { at: 0.79 },
  },
  // Pure: the Pulse cooler in white with grey trim and a white backplate.
  'sapphire-pure': {
    ring: true,
    hub: '#c9ccd2',
    hubRing: '#c3c6cc',
    lights: [],
    open: true,
    plug: { dark: 1, at: 0.54 },
  },
  // Nitro+ RX 9000: warm grey perforated metal, an RGB zone along the top edge, a metal backplate cover that hides the power plug.
  'sapphire-nitro': {
    ring: true,
    hub: '#9ea3ab',
    lights: [{ k: 'edge', x0: 0.035, x1: 0.965, v: 0.3, tall: 0.17 }],
    open: false,
    plug: { at: 0.85, hidden: 1 },
  },
  // Nitro+ RX 9060 XT: the same, with its own backplate and one 8-pin plug showing under an arch in the grille.
  'sapphire-nitro-96': {
    ring: true,
    hub: '#9ea3ab',
    lights: [{ k: 'edge', x0: 0.035, x1: 0.965, v: 0.3, tall: 0.17 }],
    open: false,
    plug: { at: 0.468 },
  },
  // Nitro+ RX 7700 XT / 7800 XT: dark grey metal, one long light along the top edge.
  'sapphire-nitro-7': {
    ring: true,
    hub: '#b9bdc3',
    lights: [],
    open: false,
    plug: { at: 0.7 },
  },
  // Nitro+ RX 7900: the same card in light grey.
  'sapphire-nitro-79': {
    ring: true,
    hub: '#b9bdc3',
    lights: [],
    open: false,
    plug: { at: 0.72 },
  },
  // WINDFORCE: black plastic with grey accents, no lights.
  'gb-windforce': {
    ring: false,
    hub: '#2a2d33',
    lights: [],
    open: true,
    plug: { at: 0.59 },
  },
  // Low profile RTX 5060: three small fans in plain black, and no backplate, so the bare board shows. The plug faces the far end.
  'gb-low': {
    ring: false,
    hub: '#3a3b3e',
    lights: [],
    open: true,
    plug: { at: 0.933, end: 1 },
  },
  // EAGLE SFF: raised textured areas and a subtle LED strip along the top edge.
  'gb-eagle': {
    ring: false,
    hub: '#2a2d33',
    lights: [{ k: 'edge', x0: 0.45, x1: 0.64 }],
    open: true,
    plug: { at: 0.59 },
  },
  // GAMING (OC): black with grey accents; an ARGB strip behind a sliding see-through logo near the far end of the top
  // edge; 8-pin plugs set into the card.
  'gb-gaming': {
    ring: false,
    hub: '#2a2d33',
    lights: [{ k: 'rings', arcs: 9, fill: 0.3, geforce: 1 }],
    open: true,
    plug: { at: 0.63, geforce: 0.525 },
  },
  // AORUS: black with silver trim, lit rings round the fans; the Master adds a small screen on the top edge.
  aorus: {
    ring: false,
    hub: '#2a2d33',
    lights: [{ k: 'rings', arcs: 14 }, { k: 'screen', x0: 0.8, x1: 0.93 }, { k: 'edge', x0: 0.2, x1: 0.78, v: 0.1, tall: 0.025 }],
    open: false,
    plug: { at: 0.58 },
  },
  // AORUS Elite: dark grey with slanted slots under the fans, lit rings.
  'aorus-elite': {
    ring: false,
    hub: '#2a2d33',
    lights: [{ k: 'rings', arcs: 3 }],
    open: false,
    plug: { at: 0.55 },
  },
  // SOLID: gunmetal shroud with slits, BladeLink fans (blades joined by an outer ring) with reflective gold centres and
  // gold accents, RGB only in the ZOTAC GAMING logo on the top edge; 12VHPWR in the middle of the card.
  'zotac-solid': {
    ring: true,
    hub: '#b3a17e',
    lights: [],
    open: true,
    plug: { at: 0.53 },
  },
  // AMP: the SOLID's ribbed front on two fans, tan hubs and accents.
  'zotac-amp': {
    ring: true,
    hub: '#b99a78',
    lights: [],
    plug: { at: 0.57 },
    open: true,
  },
  // Twin Edge: the same card in greys, no lights; white on the White Editions.
  'zotac-twin': {
    ring: true,
    hub: '#3a3d44',
    lights: [],
    open: true,
    plug: { at: 0.57 },
  },
  // PNY (OC) Triple / Dual / Slim / Single: black with grey bars, no lights.
  pny: {
    ring: false,
    hub: '#2a2d33',
    lights: [],
    open: true,
    plug: { at: 0.455, two: 0.2, chips: { '5060': 0.29, '5070 Ti': 0.5, '5090': 0.545 } },
  },
  // PNY Slim: a smooth two-fan slab in two greys, no lights.
  'pny-slim': {
    ring: false,
    hub: '#2a2d33',
    lights: [],
    open: true,
    plug: { at: 0.525 },
  },
  // PNY ARGB EPIC-X: lit ribs and arcs round the outer fans, and a lit name on the top edge.
  'pny-argb': {
    ring: false,
    hub: '#2a2d33',
    lights: [],
    open: true,
    plug: { at: 0.14 },
  },
  // Swift: mostly black soft-touch plastic, a lit XFX logo at the end of the top edge; white on the White Edition.
  'xfx-swift': {
    ring: false,
    hub: '#2a2d33',
    lights: [],
    open: true,
    plug: { at: 0.56 },
  },
  // Quicksilver: black, its front falling away in long slanted facets.
  'xfx-quicksilver': {
    ring: false,
    hub: '#2a2d33',
    lights: [],
    open: true,
    plug: { at: 0.58 },
  },
  // Mercury with RGB: a light along the whole top edge, flaring at both ends.
  'xfx-mercury': {
    ring: false,
    hub: '#2a2d33',
    lights: [],
    open: false,
    plug: { at: 0.58 },
  },
  // Steel Legend: light grey and white split at an angle near the middle fan, see-through fans lit from the hub, a
  // backlit logo between the first two fans; white backplate with big cut-outs at the end; 8-pin plugs set in 20 mm.
  'asrock-steel-legend': {
    ring: true,
    hub: '#e8eaee',
    lights: [{ k: 'hubs' }],
    open: true,
    plug: { at: 0.61, dark: 1 },
  },
  // Challenger: plain black with grey trim, a light bar along the top edge's front at the bracket end.
  'asrock-challenger': {
    ring: false,
    hub: '#2a2d33',
    lights: [{ k: 'edge', x0: 0.047, x1: 0.4, v: 0.055, tall: 0.07 }],
    open: true,
    plug: { at: 0.57 },
  },
  // Taichi: black with metallic trim and an RGB bar along the top edge.
  'asrock-taichi': {
    ring: true,
    hub: '#2a2d33',
    lights: [{ k: 'hubs', only: 1 }],
    open: false,
    plug: { at: 0.627, deep: 24 },
  },
  // Arc Limited Edition: all matte black, a white-lit Arc logo, blow-through cut-out.
  'intel-le': {
    ring: false,
    hub: '#55585e',
    lights: [],
    open: false,
    plug: { at: 0.505 },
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
  [/^Sapphire .*Nitro.*RX 9060/i, 'sapphire-nitro-96'],
  [/^Sapphire .*Nitro/i, 'sapphire-nitro'],
  [/^Gigabyte .*AORUS.*Elite/i, 'aorus-elite'],
  [/^Gigabyte .*AORUS/i, 'aorus'],
  [/^Gigabyte .*Windforce/i, 'gb-windforce'],
  [/^Gigabyte .*Eagle/i, 'gb-eagle'],
  [/^Gigabyte .*Gaming/i, 'gb-gaming'],
  [/^Gigabyte .*Low Profile/i, 'gb-low'],
  [/^ZOTAC .*Solid/i, 'zotac-solid'],
  [/^ZOTAC .*AMP/i, 'zotac-amp'],
  [/^ZOTAC .*Twin Edge/i, 'zotac-twin'],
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
 * Legend: two 8-pin; GAMING OC, AORUS Elite, TUF and Prime RX 9070 XT: three 8-pin); the rest follow the usual rule for their chip and power.
 */
export function powerPlugs(g: Part<GpuSpecs>, look: GpuLookId | null): PowerPlugs {
  const chip = g.specs.chip ?? g.name;
  const w = g.specs.tdp;
  if (look === 'sapphire-nitro-96') return '1x8';
  if (look === 'fe' || look === 'sapphire-nitro' || look === 'asrock-taichi') return '16pin';
  if (/GeForce/i.test(chip)) return w >= 240 ? '16pin' : '1x8';
  if (/Arc/i.test(chip)) return '1x8';
  if (look === 'sapphire-pulse' || look === 'sapphire-pulse-7' || look === 'sapphire-pure' || look === 'asrock-steel-legend') return w <= 160 ? '1x8' : '2x8';
  if ((look === 'gb-gaming' || look === 'aorus-elite' || look === 'asus-tuf' || look === 'asus-prime') && w >= 300) return '3x8';
  return w <= 160 ? '1x8' : w < 320 ? '2x8' : '3x8';
}
