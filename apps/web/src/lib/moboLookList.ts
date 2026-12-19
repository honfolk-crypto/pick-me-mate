/**
 * Motherboard lines the 3D view draws in their own look: I/O shroud, VRM heatsinks, M.2 shields, chipset cover, slot
 * armour, colours and lights, plus each board's own expansion slots (from the maker's spec page). Built from the
 * makers' product photos and spec pages (see docs/MOBO_LOOKS.md); the models are made in moboStyles.ts. Kept apart from
 * it so the parts picker can tell which boards have a look without loading three.js.
 */
import type { MoboSpecs, Part } from '@pcbuilder/shared';

export type MoboLookId =
  | 'msi-tomahawk'
  | 'msi-tomahawk-neon'
  | 'msi-tomahawk-rgb'
  | 'msi-mortar'
  | 'msi-mortar-neon'
  | 'msi-mortar-b550'
  | 'msi-pro'
  | 'msi-pro-basic'
  | 'msi-pro-silver'
  | 'msi-gaming-plus'
  | 'msi-gaming-plus-white'
  | 'msi-carbon'
  | 'msi-meg'
  | 'msi-godlike'
  | 'msi-edge'
  | 'rog-strix'
  | 'rog-strix-white'
  | 'rog-strix-itx'
  | 'rog-hero'
  | 'asus-tuf'
  | 'asus-tuf-b550'
  | 'asus-prime'
  | 'asus-prime-white'
  | 'aorus-elite'
  | 'aorus-master'
  | 'aorus-white'
  | 'aorus-itx'
  | 'gb-gaming-x'
  | 'gb-gaming-x-white'
  | 'gb-eagle'
  | 'gb-ds3h'
  | 'asrock-steel-legend'
  | 'asrock-pro-rs'
  | 'asrock-taichi'
  | 'asrock-basic';

/** Printed or machined pattern on the covers' faces. */
export type CoverPattern = 'stripes' | 'diag' | 'carbon' | 'camo' | 'chevron' | 'none';

export interface MoboLook {
  /** Circuit board colour (the catalogue's look.pcb wins when it says white). */
  pcb: string;
  /** Main colour of the heatsinks and covers, and how metallic they are (0 painted or plastic, 1 bare brushed metal). */
  hs: string;
  metal: number;
  /** Second colour: inset panels, the I/O shroud's face panel, fin tips. */
  hs2: string;
  /** Accent lines on the covers (TUF yellow, Tomahawk neon, MEG gold...). */
  accent?: string;
  pattern: CoverPattern;
  /**
   * The rear I/O: a tall shroud over the ports ('shroud', wrapping over the top VRM heatsink as one piece where `wrap`),
   * a low cover, or bare port stacks. h: height off the board (mm). light: where it lights up.
   */
  io: { k: 'shroud' | 'cover' | 'bare'; h: number; wrap?: 1; light?: 'strip' | 'panel' | 'logo' | 'screen' };
  /** VRM heatsinks: finned, a solid block, slats, or bare chokes; heights (mm) of the top block and the one by the socket. */
  vrm: { k: 'fins' | 'block' | 'slats' | 'bare'; h: number; side: number };
  /** Shield over the first M.2 drive (above the graphics slot): a plate, a thick finned block, or none. */
  m2: 'shield' | 'thick' | 'none';
  /** Lower half: one big plate over the drives and chipset, separate shields and a chipset sink, or a bare board. */
  lower: 'plate' | 'shields' | 'bare';
  /** The chipset cover lights up. */
  chipLight?: 1;
  /** Metal armour round the x16 slots: every one, the first only, or none. */
  armor: 'all' | 'first' | 'none';
  /** Slot plastic colour (expansion and memory slots). */
  slot: string;
  /** The line's name printed on the lower plate or chipset cover. */
  label?: string;
  /** A two-digit debug code display, and power/reset buttons, by the 24-pin plug (high-end boards). */
  qcode?: 1;
  buttons?: 1;
}

const BLACK_PCB = '#15171b';
const WHITE_PCB = '#e4e6e9';
const SLOT_BLACK = '#121317';
const SLOT_WHITE = '#e8e9eb';
const SLOT_GREY = '#8d929a';

export const MOBO_LOOKS: Record<MoboLookId, MoboLook> = {
  // MSI MAG Tomahawk (B650, X670E, Z790, B760): black brushed covers with grey panels, a tall I/O shroud joined to the
  // top VRM heatsink, finned VRM blocks, one big lower plate with TOMAHAWK on it, armoured first x16 slot.
  'msi-tomahawk': {
    pcb: BLACK_PCB, hs: '#25282d', metal: 0.55, hs2: '#4a4f58', pattern: 'stripes',
    io: { k: 'shroud', h: 36, wrap: 1 }, vrm: { k: 'fins', h: 26, side: 22 }, m2: 'shield', lower: 'plate',
    armor: 'first', slot: SLOT_BLACK, label: 'TOMAHAWK',
  },
  // MAG Tomahawk on X870, X870E, B850, Z890, B860: the same black and grey, with neon yellow-green MAG marks.
  'msi-tomahawk-neon': {
    pcb: BLACK_PCB, hs: '#222428', metal: 0.5, hs2: '#3e4249', accent: '#c6e33a', pattern: 'stripes',
    io: { k: 'shroud', h: 36, wrap: 1 }, vrm: { k: 'fins', h: 26, side: 22 }, m2: 'shield', lower: 'plate',
    armor: 'first', slot: SLOT_BLACK, label: 'TOMAHAWK',
  },
  // MAG B550 and X570S Tomahawk: grey-panelled shroud and VRM sinks, a big lower plate with its RGB strip by the chipset.
  'msi-tomahawk-rgb': {
    pcb: BLACK_PCB, hs: '#2a2d33', metal: 0.5, hs2: '#6a707a', pattern: 'stripes',
    io: { k: 'shroud', h: 34, wrap: 1 }, vrm: { k: 'fins', h: 24, side: 20 }, m2: 'shield', lower: 'plate', chipLight: 1,
    armor: 'first', slot: SLOT_BLACK, label: 'TOMAHAWK',
  },
  // MAG Mortar (micro-ATX Tomahawk): black covers, finned VRM, a long lower plate with MORTAR.
  'msi-mortar': {
    pcb: BLACK_PCB, hs: '#25282d', metal: 0.5, hs2: '#4a4f58', pattern: 'stripes',
    io: { k: 'shroud', h: 34, wrap: 1 }, vrm: { k: 'fins', h: 24, side: 20 }, m2: 'shield', lower: 'plate',
    armor: 'first', slot: SLOT_BLACK, label: 'MORTAR',
  },
  'msi-mortar-neon': {
    pcb: BLACK_PCB, hs: '#222428', metal: 0.5, hs2: '#3e4249', accent: '#c6e33a', pattern: 'stripes',
    io: { k: 'shroud', h: 34, wrap: 1 }, vrm: { k: 'fins', h: 24, side: 20 }, m2: 'shield', lower: 'plate',
    armor: 'first', slot: SLOT_BLACK, label: 'MORTAR',
  },
  // MAG B550M Mortar: silver I/O cover over black finned VRM sinks.
  'msi-mortar-b550': {
    pcb: BLACK_PCB, hs: '#26292e', metal: 0.5, hs2: '#c9ccd1', pattern: 'stripes',
    io: { k: 'shroud', h: 32 }, vrm: { k: 'fins', h: 22, side: 18 }, m2: 'shield', lower: 'shields',
    armor: 'first', slot: SLOT_BLACK, label: 'MORTAR',
  },
  // PRO (black): finned black sinks with angled cuts, a low I/O cover, separate M.2 shields and chipset sink.
  'msi-pro': {
    pcb: BLACK_PCB, hs: '#23262b', metal: 0.45, hs2: '#5c616b', pattern: 'diag',
    io: { k: 'cover', h: 28, wrap: 1 }, vrm: { k: 'fins', h: 22, side: 18 }, m2: 'shield', lower: 'shields',
    armor: 'first', slot: SLOT_BLACK, label: 'PRO SERIES',
  },
  // PRO budget boards (A620M-E, H610M-E, A520M-A PRO): one small VRM sink, bare ports, a small chipset sink.
  'msi-pro-basic': {
    pcb: BLACK_PCB, hs: '#2a2d33', metal: 0.5, hs2: '#4a4f58', pattern: 'none',
    io: { k: 'bare', h: 0 }, vrm: { k: 'block', h: 0, side: 14 }, m2: 'none', lower: 'bare',
    armor: 'none', slot: SLOT_BLACK,
  },
  // New PRO boards (B840, B850, B860, X870, Z890): big brushed silver aluminium I/O and VRM sinks, silver M.2 plates,
  // a silver chipset block with PRO SERIES.
  'msi-pro-silver': {
    pcb: BLACK_PCB, hs: '#c4c8ce', metal: 0.85, hs2: '#8f959e', pattern: 'stripes',
    io: { k: 'shroud', h: 32, wrap: 1 }, vrm: { k: 'block', h: 26, side: 22 }, m2: 'shield', lower: 'shields',
    armor: 'first', slot: SLOT_BLACK, label: 'PRO SERIES',
  },
  // B650 Gaming Plus: black and grey sinks with grey panels.
  'msi-gaming-plus': {
    pcb: BLACK_PCB, hs: '#33363c', metal: 0.5, hs2: '#7b818b', pattern: 'diag',
    io: { k: 'cover', h: 30, wrap: 1 }, vrm: { k: 'fins', h: 24, side: 20 }, m2: 'shield', lower: 'shields',
    armor: 'first', slot: SLOT_BLACK, label: 'GAMING PLUS',
  },
  // B850 and B760M Gaming Plus: white covers printed with a cyan dragon pattern.
  'msi-gaming-plus-white': {
    pcb: BLACK_PCB, hs: '#e8eaed', metal: 0.15, hs2: '#c9cdd3', accent: '#3fc9cf', pattern: 'diag',
    io: { k: 'cover', h: 30, wrap: 1 }, vrm: { k: 'block', h: 24, side: 20 }, m2: 'shield', lower: 'shields',
    armor: 'first', slot: SLOT_BLACK, label: 'GAMING',
  },
  // MPG Carbon: black, a tall shroud with the lit dragon, carbon-pattern lower plate, armoured slots, buttons.
  'msi-carbon': {
    pcb: BLACK_PCB, hs: '#1b1d21', metal: 0.4, hs2: '#3a3d43', pattern: 'carbon',
    io: { k: 'shroud', h: 38, wrap: 1, light: 'logo' }, vrm: { k: 'fins', h: 28, side: 24 }, m2: 'shield', lower: 'plate',
    armor: 'all', slot: SLOT_BLACK, label: 'CARBON', buttons: 1,
  },
  // MEG Ace: black with gold lines, lit dragon on the shroud, a lower plate with a gold triangle, debug code display.
  'msi-meg': {
    pcb: BLACK_PCB, hs: '#1a1b1f', metal: 0.45, hs2: '#34363b', accent: '#c9a45c', pattern: 'chevron',
    io: { k: 'shroud', h: 38, wrap: 1, light: 'logo' }, vrm: { k: 'fins', h: 28, side: 24 }, m2: 'shield', lower: 'plate',
    armor: 'all', slot: SLOT_BLACK, label: 'ACE', qcode: 1, buttons: 1,
  },
  // MEG Godlike (E-ATX): black and gold, the Dynamic Dashboard screen and lit dragon on the shroud.
  'msi-godlike': {
    pcb: BLACK_PCB, hs: '#18191d', metal: 0.45, hs2: '#2f3136', accent: '#c9a45c', pattern: 'chevron',
    io: { k: 'shroud', h: 40, wrap: 1, light: 'screen' }, vrm: { k: 'fins', h: 30, side: 26 }, m2: 'shield', lower: 'plate',
    armor: 'all', slot: SLOT_BLACK, label: 'GODLIKE', qcode: 1, buttons: 1,
  },
  // MPG Edge (Mini-ITX): white and silver covers over the left edge, a stacked M.2 heatsink.
  'msi-edge': {
    pcb: BLACK_PCB, hs: '#e6e8eb', metal: 0.3, hs2: '#b4b9c0', pattern: 'diag',
    io: { k: 'shroud', h: 36, wrap: 1 }, vrm: { k: 'block', h: 26, side: 22 }, m2: 'thick', lower: 'bare',
    armor: 'first', slot: SLOT_WHITE,
  },
  // ROG Strix (black): dark covers with dark silver panels, a tall shroud with the lit ROG eye, one big lower plate
  // with STRIX across it, armoured x16 slots.
  'rog-strix': {
    pcb: '#121317', hs: '#1c1e22', metal: 0.45, hs2: '#4d5159', pattern: 'diag',
    io: { k: 'shroud', h: 38, wrap: 1, light: 'panel' }, vrm: { k: 'fins', h: 28, side: 24 }, m2: 'shield', lower: 'plate',
    armor: 'all', slot: SLOT_BLACK, label: 'STRIX',
  },
  // ROG Strix white editions (-A, -G): white and silver covers, white slots, lit ROG panel on the shroud.
  'rog-strix-white': {
    pcb: BLACK_PCB, hs: '#e7e9ec', metal: 0.3, hs2: '#b9bec6', pattern: 'diag',
    io: { k: 'shroud', h: 38, wrap: 1, light: 'panel' }, vrm: { k: 'fins', h: 28, side: 24 }, m2: 'shield', lower: 'plate',
    armor: 'all', slot: SLOT_WHITE, label: 'STRIX',
  },
  // ROG Strix -I (Mini-ITX): black shroud down the left edge with a lit logo, a stacked M.2 heatsink over the chipset.
  'rog-strix-itx': {
    pcb: '#121317', hs: '#1c1e22', metal: 0.45, hs2: '#4d5159', pattern: 'diag',
    io: { k: 'shroud', h: 36, wrap: 1, light: 'logo' }, vrm: { k: 'fins', h: 26, side: 22 }, m2: 'thick', lower: 'bare',
    armor: 'first', slot: SLOT_BLACK, label: 'STRIX',
  },
  // ROG Crosshair and Maximus Hero: black, a big lit panel on the shroud, silver slashes on the lower plate, Q-Code.
  'rog-hero': {
    pcb: '#111215', hs: '#18191d', metal: 0.5, hs2: '#8d939c', pattern: 'chevron',
    io: { k: 'shroud', h: 40, wrap: 1, light: 'screen' }, vrm: { k: 'fins', h: 30, side: 26 }, m2: 'shield', lower: 'plate',
    armor: 'all', slot: SLOT_BLACK, label: 'HERO', qcode: 1, buttons: 1,
  },
  // TUF Gaming (B650, B850, X870, Z790, Z890, B860): dark grey military-style covers, TUF marks, separate shields.
  'asus-tuf': {
    pcb: '#141518', hs: '#2b2d31', metal: 0.45, hs2: '#4f5258', accent: '#b8a06a', pattern: 'chevron',
    io: { k: 'shroud', h: 34, wrap: 1 }, vrm: { k: 'fins', h: 26, side: 22 }, m2: 'shield', lower: 'shields',
    armor: 'first', slot: SLOT_BLACK, label: 'TUF GAMING',
  },
  // TUF Gaming B550: the same, with the older line's yellow stripes.
  'asus-tuf-b550': {
    pcb: '#141518', hs: '#26282c', metal: 0.4, hs2: '#45484e', accent: '#e0b21e', pattern: 'chevron',
    io: { k: 'shroud', h: 32, wrap: 1 }, vrm: { k: 'fins', h: 24, side: 20 }, m2: 'shield', lower: 'shields',
    armor: 'first', slot: SLOT_BLACK, label: 'TUF GAMING',
  },
  // Prime (B550M-A, B650M-A, B650-Plus): dark grey sinks with white and silver stripes printed over a patterned board.
  'asus-prime': {
    pcb: '#17191d', hs: '#33363b', metal: 0.5, hs2: '#c9ccd1', accent: '#d8dbe0', pattern: 'stripes',
    io: { k: 'cover', h: 26 }, vrm: { k: 'block', h: 20, side: 16 }, m2: 'shield', lower: 'shields',
    armor: 'none', slot: SLOT_BLACK,
  },
  // Prime white (B760M-A, B850M-A, B860, X870-P, Z890-P): white and silver sinks with grey diagonal lines.
  'asus-prime-white': {
    pcb: '#17191d', hs: '#e2e4e7', metal: 0.3, hs2: '#a9aeb6', accent: '#8a9099', pattern: 'diag',
    io: { k: 'cover', h: 30, wrap: 1 }, vrm: { k: 'block', h: 24, side: 20 }, m2: 'shield', lower: 'shields',
    armor: 'first', slot: SLOT_BLACK,
  },
  // AORUS Elite (B650, B850, X870, X870E, Z790, Z890, micro-ATX too): black, a tall shroud with a light strip,
  // grey fins, one big lower plate, armoured first slot.
  'aorus-elite': {
    pcb: '#141519', hs: '#1e2024', metal: 0.5, hs2: '#5a5f68', pattern: 'diag',
    io: { k: 'shroud', h: 36, wrap: 1, light: 'strip' }, vrm: { k: 'fins', h: 28, side: 24 }, m2: 'shield', lower: 'plate',
    armor: 'first', slot: SLOT_BLACK, label: 'AORUS',
  },
  // AORUS Pro and Master: black and mirror grey, lit shroud panel, big lower plate, Q-code on the Master.
  'aorus-master': {
    pcb: '#121316', hs: '#1b1d21', metal: 0.55, hs2: '#6b717b', pattern: 'chevron',
    io: { k: 'shroud', h: 38, wrap: 1, light: 'panel' }, vrm: { k: 'fins', h: 30, side: 26 }, m2: 'shield', lower: 'plate',
    armor: 'all', slot: SLOT_BLACK, label: 'AORUS', qcode: 1, buttons: 1,
  },
  // AORUS white (Z790 Pro X, B860 Elite ICE): white board and white covers, lit shroud.
  'aorus-white': {
    pcb: WHITE_PCB, hs: '#eceef1', metal: 0.25, hs2: '#c5c9cf', pattern: 'diag',
    io: { k: 'shroud', h: 36, wrap: 1, light: 'strip' }, vrm: { k: 'fins', h: 28, side: 24 }, m2: 'shield', lower: 'plate',
    armor: 'all', slot: SLOT_WHITE, label: 'AORUS',
  },
  // AORUS -I (Mini-ITX): black shroud on the left edge, stacked M.2 heatsink.
  'aorus-itx': {
    pcb: '#141519', hs: '#1e2024', metal: 0.5, hs2: '#5a5f68', pattern: 'diag',
    io: { k: 'shroud', h: 34, wrap: 1 }, vrm: { k: 'fins', h: 26, side: 22 }, m2: 'thick', lower: 'bare',
    armor: 'first', slot: SLOT_BLACK, label: 'AORUS',
  },
  // Gigabyte GAMING X: grey and silver covers with GAMING down the shroud, separate shields.
  'gb-gaming-x': {
    pcb: BLACK_PCB, hs: '#4a4e55', metal: 0.6, hs2: '#8a9099', pattern: 'stripes',
    io: { k: 'cover', h: 30, wrap: 1 }, vrm: { k: 'fins', h: 24, side: 20 }, m2: 'shield', lower: 'shields',
    armor: 'first', slot: SLOT_BLACK, label: 'GAMING',
  },
  'gb-gaming-x-white': {
    pcb: BLACK_PCB, hs: '#e4e6e9', metal: 0.3, hs2: '#b0b5bc', pattern: 'stripes',
    io: { k: 'cover', h: 30, wrap: 1 }, vrm: { k: 'fins', h: 24, side: 20 }, m2: 'shield', lower: 'shields',
    armor: 'first', slot: SLOT_BLACK, label: 'GAMING',
  },
  // Gigabyte EAGLE: silver-grey covers with dark panels and cyan lines.
  'gb-eagle': {
    pcb: BLACK_PCB, hs: '#8d939b', metal: 0.7, hs2: '#3a3e45', accent: '#3ec7e0', pattern: 'diag',
    io: { k: 'cover', h: 30, wrap: 1 }, vrm: { k: 'fins', h: 24, side: 20 }, m2: 'shield', lower: 'shields',
    armor: 'first', slot: SLOT_BLACK, label: 'EAGLE',
  },
  // Gigabyte DS3H: small grey sinks, the ports bare, a small chipset sink.
  'gb-ds3h': {
    pcb: BLACK_PCB, hs: '#6c727b', metal: 0.65, hs2: '#a2a8b0', pattern: 'stripes',
    io: { k: 'bare', h: 0 }, vrm: { k: 'fins', h: 18, side: 16 }, m2: 'none', lower: 'bare',
    armor: 'none', slot: SLOT_BLACK,
  },
  // ASRock Steel Legend: white and silver covers with a grey camo print, lit strip, white slot clips.
  'asrock-steel-legend': {
    pcb: BLACK_PCB, hs: '#d9dce0', metal: 0.45, hs2: '#8d939b', pattern: 'camo',
    io: { k: 'shroud', h: 34, wrap: 1, light: 'strip' }, vrm: { k: 'fins', h: 26, side: 22 }, m2: 'shield', lower: 'shields', chipLight: 1,
    armor: 'first', slot: SLOT_GREY, label: 'STEEL LEGEND',
  },
  // ASRock Pro RS, Pro-A and Pro4: black covers with silver stripes, separate shields.
  'asrock-pro-rs': {
    pcb: BLACK_PCB, hs: '#2c2f34', metal: 0.5, hs2: '#a5abb3', accent: '#a5abb3', pattern: 'stripes',
    io: { k: 'cover', h: 28, wrap: 1 }, vrm: { k: 'fins', h: 22, side: 18 }, m2: 'shield', lower: 'shields',
    armor: 'first', slot: SLOT_BLACK,
  },
  // ASRock Taichi: black with bronze gear marks, lit gear on the shroud, big lower plate, debug code.
  'asrock-taichi': {
    pcb: '#121316', hs: '#1b1c20', metal: 0.5, hs2: '#3b3d42', accent: '#b08d57', pattern: 'chevron',
    io: { k: 'shroud', h: 38, wrap: 1, light: 'logo' }, vrm: { k: 'fins', h: 30, side: 26 }, m2: 'shield', lower: 'plate',
    armor: 'all', slot: SLOT_BLACK, label: 'TAICHI', qcode: 1, buttons: 1,
  },
  // ASRock HDV and -X budget boards: one small VRM sink, bare ports, small chipset sink.
  'asrock-basic': {
    pcb: BLACK_PCB, hs: '#3a3d43', metal: 0.5, hs2: '#8d939b', pattern: 'none',
    io: { k: 'bare', h: 0 }, vrm: { k: 'block', h: 16, side: 14 }, m2: 'none', lower: 'bare',
    armor: 'none', slot: SLOT_BLACK,
  },
};

/** Which look each board gets, matched on brand and name (first match wins). */
const RULES: [RegExp, MoboLookId][] = [
  [/MSI .*Tomahawk/i, 'msi-tomahawk'],
  [/MSI MPG .*Carbon/i, 'msi-carbon'],
  [/MSI MEG .*Godlike/i, 'msi-godlike'],
  [/MSI MEG /i, 'msi-meg'],
  [/MSI MPG .*Edge/i, 'msi-edge'],
  [/MSI MAG B550M Mortar/i, 'msi-mortar-b550'],
  [/MSI MAG .*Mortar/i, 'msi-mortar'],
  [/MSI (PRO A620M-E|PRO H610M-E|A520M-A Pro)/i, 'msi-pro-basic'],
  [/MSI PRO (B840|B850|B860|X870|Z890)/i, 'msi-pro-silver'],
  [/MSI (PRO|B550-A Pro)/i, 'msi-pro'],
  [/MSI (B850 Gaming Plus|B760M Gaming Plus)/i, 'msi-gaming-plus-white'],
  [/MSI .*Gaming Plus/i, 'msi-gaming-plus'],
  [/ASUS ROG Strix .*-I Gaming/i, 'rog-strix-itx'],
  [/ASUS ROG (Crosshair|Maximus)/i, 'rog-hero'],
  [/ASUS ROG Strix .*-(A|G) Gaming/i, 'rog-strix-white'],
  [/ASUS ROG Strix/i, 'rog-strix'],
  [/ASUS TUF Gaming B550/i, 'asus-tuf-b550'],
  [/ASUS TUF/i, 'asus-tuf'],
  [/ASUS Prime (B550|B650)/i, 'asus-prime'],
  [/ASUS Prime/i, 'asus-prime-white'],
  [/Gigabyte .*Aorus Elite .*ICE|Gigabyte .*Aorus Pro X$/i, 'aorus-white'],
  [/Gigabyte B\d+I Aorus/i, 'aorus-itx'],
  [/Gigabyte .*Aorus (Master|Pro)/i, 'aorus-master'],
  [/Gigabyte .*Aorus/i, 'aorus-elite'],
  [/Gigabyte B860M Gaming X/i, 'gb-gaming-x-white'],
  [/Gigabyte .*Gaming X/i, 'gb-gaming-x'],
  [/Gigabyte .*Eagle/i, 'gb-eagle'],
  [/Gigabyte .*DS3H/i, 'gb-ds3h'],
  [/ASRock .*Steel Legend/i, 'asrock-steel-legend'],
  [/ASRock .*Taichi/i, 'asrock-taichi'],
  [/ASRock .*(HDV|-X WiFi)/i, 'asrock-basic'],
  [/ASRock .*(Pro RS|Pro-A|Pro4)/i, 'asrock-pro-rs'],
];

/** Tomahawk and Mortar boards from the X870 / B850 / Z890 / B860 generation carry the neon MAG marks. */
const NEON = /(X870|B850|Z890|B860)/;

interface BoardRef {
  brand: string;
  name: string;
}

export function moboLookFor(m: BoardRef | null | undefined): MoboLookId | null {
  if (!m) return null;
  const s = `${m.brand} ${m.name}`;
  const id = RULES.find(([re]) => re.test(s))?.[1] ?? null;
  if (id === 'msi-tomahawk') return /B550|X570S/.test(s) ? 'msi-tomahawk-rgb' : NEON.test(s) ? 'msi-tomahawk-neon' : id;
  if (id === 'msi-mortar' && NEON.test(s)) return 'msi-mortar-neon';
  return id;
}

/** A physical expansion slot: its size (how long the connector is). */
export type SlotSize = 16 | 4 | 1;

/**
 * Each board's expansion slots by physical size and its SATA ports, read from the maker's spec page. Spec pages list
 * the slots by where their lanes come from (CPU first, then chipset), not always top to bottom, so the positions are
 * worked out by slotPositions. Boards not listed (spec page not read yet) get their line's usual slots.
 */
const SPECS: Record<string, [string, number]> = {
  'msi-mag-b650-tomahawk-wifi': ['16,16,1', 6],
  'gigabyte-b650-aorus-elite-ax': ['16,16,16', 4],
  'asus-rog-strix-x870e-e-gaming-wifi': ['16,16,16', 4],
  'asrock-x870-steel-legend-wifi': ['16,16', 4],
  'asus-tuf-gaming-b650-plus-wifi': ['16,16,1,1', 4],
  'msi-meg-x870e-godlike': ['16,16,4', 4],
  'asus-tuf-gaming-b650m-plus-wifi': ['16,16', 4],
  'asus-rog-strix-b650e-i-gaming-wifi': ['16', 2],
  'msi-mag-b550-tomahawk': ['16,16,1,1', 6],
  'gigabyte-b760m-ds3h-ddr4': ['16,1,1', 4],
  'msi-pro-z790-a-wifi': ['16,16,16,1', 6],
  'msi-mag-z890-tomahawk-wifi': ['16,16,16', 4],
  'msi-mag-x870-tomahawk-wifi': ['16,16,16', 4],
  'asus-rog-strix-z890-i-gaming-wifi': ['16', 2],
  'msi-pro-b650m-a-wifi': ['16,1,16', 4],
  'msi-mag-b850-tomahawk-max-wifi': ['16,16,16', 4],
  'msi-b850-gaming-plus-wifi': ['16,16,16,16', 4],
  'msi-mpg-x870e-carbon-wifi': ['16,16,16', 4],
  'msi-pro-a620m-e': ['16,1', 4],
  'msi-mag-b650m-mortar-wifi': ['16,1,16', 6],
  'msi-pro-b840-p-wifi': ['16,16,16,16,16', 4],
  'msi-mpg-z890-carbon-wifi': ['16,16,16', 4],
  'msi-pro-z890-a-wifi': ['16,16,16', 4],
  'msi-mag-b860-tomahawk-wifi': ['16,1,16', 4],
  'msi-pro-b860m-a-wifi': ['16,16,16,16', 4],
  'msi-mpg-z890i-edge-ti-wifi': ['16', 2],
  'msi-mag-b760-tomahawk-wifi': ['16,16,1', 4],
  'msi-pro-b760m-a-wifi': ['16,1,16', 4],
  'msi-mag-z790-tomahawk-wifi': ['16,1,16', 7],
  'msi-pro-z790-p-wifi-ddr4': ['', 6],
  'msi-mag-b550m-mortar-wifi': ['16,16,1,1', 6],
  'msi-b550-a-pro': ['16,16,1,1', 6],
  'msi-mag-x570s-tomahawk-max-wifi': ['16,16,1,1', 6],
  'msi-a520m-a-pro': ['16,1', 4],
  'asus-rog-strix-b650-a-gaming-wifi': ['16,16,1,1', 4],
  'asus-rog-strix-x870-a-gaming-wifi': ['16,16', 2],
  'asus-tuf-gaming-x870-plus-wifi': ['16,16,16', 2],
  'asus-rog-crosshair-x870e-hero': ['16,16', 4],
  'asus-prime-x870-p-wifi': ['16,16,16,16', 2],
  'asus-rog-strix-b850-a-gaming-wifi': ['16,16', 2],
  'asus-tuf-gaming-b850-plus-wifi': ['16,16,16,1,1', 4],
  'asus-rog-strix-b850-i-gaming-wifi': ['16', 2],
  'asus-tuf-gaming-b850m-plus-wifi': ['16,1', 4],
  'asus-prime-b650m-a-wifi-ii': ['16,16,16', 4],
  'asus-prime-b650-plus': ['16,1,1', 4],
  'asus-rog-strix-z890-e-gaming-wifi': ['16,16', 4],
  'asus-rog-strix-z890-a-gaming-wifi': ['16,16', 4],
  'asus-tuf-gaming-z890-plus-wifi': ['16,16,4,1,1', 4],
  'asus-prime-z890-p-wifi': ['16,16,16,16', 4],
  'asus-rog-maximus-z890-hero': ['16,16,1', 4],
  'asus-tuf-gaming-b860-plus-wifi': ['16,16,1', 4],
  'asus-prime-b860m-a-wifi': ['16,16,1', 4],
  'asus-rog-strix-b860-i-gaming-wifi': ['16', 4],
  'asus-rog-strix-z790-e-gaming-wifi-ii': ['16,16,16', 4],
  'asus-tuf-gaming-z790-plus-wifi': ['16,16,4,1,1', 4],
  'asus-prime-b760m-a-wifi-d4': ['16,16,16', 4],
  'asus-rog-strix-b760-i-gaming-wifi': ['16', 4],
  'asus-tuf-gaming-b550-plus-wifi-ii': ['16,16,1,1,1', 6],
  'asus-rog-strix-b550-f-gaming-wifi-ii': ['16,16,1,1,1', 6],
  'asus-prime-b550m-a-wifi-ii': ['16,1,1', 4],
  'asus-rog-strix-b550-i-gaming': ['16', 4],
  'gigabyte-z890-aorus-elite-wifi7': ['16,16,16', 4],
  'gigabyte-z890-aorus-master': ['16,16,16', 4],
  'gigabyte-x870e-aorus-master': ['16,16,16', 4],
  'gigabyte-b860m-aorus-elite-wifi6e': ['16,16', 4],
  'gigabyte-z790-aorus-elite-ax': ['16,16,16', 6],
  'asrock-b650m-pro-rs-wifi': ['16,16', 4],
  'asrock-b850m-pro-rs-wifi': ['16,4', 4],
  'asrock-a620m-hdv-m-2': ['16,1,1', 4],
  'asrock-x870e-taichi': ['16,16', 6],
  'asrock-b650-steel-legend-wifi': ['16,16,1', 4],
  'asrock-z890-steel-legend-wifi': ['16,16,4', 4],
  'asrock-b860m-pro-rs-wifi': ['16,4', 4],
  'asrock-b760m-pro-rs': ['16,16', 4],
  'asrock-b550m-pro4': ['16,16,1', 6],
  'msi-pro-h610m-e-ddr4': ['16,1', 4],
  'msi-pro-b760m-a-ddr4-ii': ['16,1,16', 4],
  'msi-pro-b760-p-wifi-ddr4': ['16,16,16,16,16', 4],
  'asrock-b850m-pro-a-wifi': ['16,4', 4],
  'asrock-b850-steel-legend-wifi': ['16,16', 4],
  'msi-mag-b850m-mortar-wifi': ['16,4', 4],
  'msi-mag-b850m-mortar-max-wifi': ['16', 0],
  'msi-pro-x870-p-wifi': ['16,16,16,16', 4],
  'msi-mag-x870e-tomahawk-wifi': ['16,16,16', 4],
  'msi-mag-b860m-mortar-wifi': ['16,4', 4],
  'msi-pro-b860-p-wifi': ['16,16,16,16', 4],
  'msi-pro-z890-p-wifi': ['16,1,16,16', 4],
  'asrock-x870-pro-rs-wifi': ['16,16', 4],
  'asrock-b850-pro-rs-wifi': ['16,16', 4],
  'asrock-z890-pro-rs-wifi': ['16,1,4,4', 4],
  'gigabyte-b850-aorus-elite-wifi7': ['16,16,16', 4],
  'gigabyte-x870e-aorus-elite-wifi7': ['16,16,16', 4],
  'gigabyte-x870-eagle-wifi7': ['16,16,16', 4],
  'gigabyte-b850-gaming-x-wifi6e': ['16,16,16', 4],
  'gigabyte-b860-eagle-wifi6e': ['16,16,16', 4],
  'gigabyte-b860m-gaming-x-wifi6e': ['16,16', 4],
  'gigabyte-b650-gaming-x-ax-v2': ['16,16,16', 4],
  'gigabyte-b850m-ds3h': ['16,16', 4],
  'gigabyte-a620m-gaming-x': ['16,1', 4],
  'gigabyte-b650m-aorus-elite-ax': ['16,16', 4],
  'gigabyte-z890-eagle-wifi7': ['16,16,16', 4],
  'gigabyte-b760m-gaming-x-ax-ddr4': ['16,16', 4],
  'gigabyte-b760-gaming-x-ax-ddr4': ['16,16,16', 4],
  'asus-prime-b860-plus-wifi': ['16,16,16,16,16', 4],
  'asrock-b650m-hdv-m-2': ['16,16,1', 4],
  'asrock-b860m-x-wifi': ['16,1,4', 4],
  'msi-pro-b850m-a-wifi': ['16,1,16', 4],
  'msi-pro-b850m-p-wifi': ['16,16,16,16', 4],
};

/** Slots a board gets when its spec page hasn't been read: the usual for its size. */
const USUAL: Record<MoboSpecs['ff'], SlotSize[]> = { EATX: [16, 16, 16], ATX: [16, 16, 16], mATX: [16, 16], ITX: [16] };

export interface BoardSlots {
  /** Slot positions (1 = closest to the CPU, ATX positions 20.32 mm apart) and the size of the slot there. */
  slots: { pos: number; size: SlotSize }[];
  sata: number;
  /** True when the slots came from the maker's spec page rather than the line's usual layout. */
  checked: boolean;
}

/** Where x16 slots go on each board size, as offsets from the first (room left for a thick graphics card). */
const X16_AT: Record<'big' | 'mATX', number[][]> = {
  big: [[0], [0, 3], [0, 3, 6], [0, 2, 4, 6], [0, 2, 3, 4, 6]],
  mATX: [[0], [0, 2], [0, 2, 3], [0, 1, 2, 3]],
};

/**
 * The board's slots at their positions. The first x16 slot sits at the catalogue's `pcie` position (1 if not
 * checked), further x16 slots below it with room for a thick card, and x1 or x4 slots in the gaps, nearest first.
 * Positions are a best guess from the usual layouts; sizes and counts are the maker's.
 */
export function boardSlots(m: Part<MoboSpecs>): BoardSlots {
  const key = m.slug.replace(/^mobo-/, '');
  const spec = SPECS[key];
  const sizes: SlotSize[] = spec?.[0] ? (spec[0].split(',').map(Number) as SlotSize[]) : USUAL[m.specs.ff];
  const max = m.specs.ff === 'ITX' ? 1 : m.specs.ff === 'mATX' ? 4 : 7;
  const p0 = Math.min(max, m.specs.pcie ?? 1);
  const free = max - p0 + 1;
  const x16 = sizes.filter((s) => s === 16).length;
  const table = X16_AT[m.specs.ff === 'mATX' ? 'mATX' : 'big'];
  const at = (table[Math.min(x16, table.length) - 1] ?? [0]).filter((o) => o < free).map((o) => p0 + o);
  const slots: BoardSlots['slots'] = at.map((pos) => ({ pos, size: 16 as SlotSize }));
  const taken = new Set(at);
  // Short slots fill the gaps, nearest the first x16 slot first.
  const gaps = Array.from({ length: free }, (_, i) => p0 + i).filter((p) => !taken.has(p));
  for (const size of sizes.filter((s) => s !== 16)) {
    const pos = gaps.shift();
    if (pos === undefined) break;
    slots.push({ pos, size });
  }
  slots.sort((a, b) => a.pos - b.pos);
  return { slots, sata: spec?.[1] || 4, checked: !!spec?.[0] };
}
