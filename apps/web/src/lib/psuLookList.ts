/**
 * Power supply lines the 3D view draws in their own look. Most are measured side by side (psuMeasured.ts). A few get the
 * standard shape with something of their own: where the cable sockets are (end, glass-facing side, or the step of an
 * L-shaped case), see-through panels, lights and the casing colour (psuStyles.ts). Any other unit gets the plain
 * standard shape. Sources in docs/PSU_LOOKS.md.
 */
import type { Part, PsuSpecs } from '@pcbuilder/shared';

/** Units drawn side by side from measured pictures (psuMeasured.ts). */
export type MeasuredPsuId =
  | 'corsair-rme' | 'corsair-rmx' | 'corsair-sf' | 'corsair-cx'
  | 'msi-agl' | 'msi-a1000gl' | 'msi-gls' | 'msi-bn' | 'msi-mpg' | 'msi-meg'
  | 'tt-gfa3' | 'tt-bx1' | 'asus-tuf' | 'giga-ud' | 'deepcool-pn'
  | 'seasonic-focus' | 'seasonic-core' | 'seasonic-vertex'
  | 'cm-mwe-gold-v3' | 'cm-mwe-1050' | 'cm-v-sfx' | 'cm-bronze-v3'
  | 'bq-pp13' | 'bq-pp12' | 'nzxt-c' | 'nzxt-c750-core' | 'lianli-sp';
/** Units drawn as the standard shape with something of their own (psuStyles.ts). */
export type SimplePsuId = 'shift' | 'shift-crystal' | 'edge' | 'rog-aura' | 'white';
export type PsuLookId = SimplePsuId | MeasuredPsuId;

export interface PsuLook {
  /** Where the modular sockets are: the inner end (usual), the side facing the glass (SHIFT), or an L-shaped step (EDGE). */
  sockets: 'end' | 'side' | 'step';
  /** Clear panels showing the insides (SHIFT Crystal). */
  window?: 1;
  /** A light strip along the glass-facing side (ROG Strix Aura). */
  light?: 1;
  /** Casing colour, where not black. */
  colour?: string;
  /** Brushed aluminium casing. */
  alu?: 1;
}

export const PSU_LOOKS: Record<SimplePsuId, PsuLook> = {
  shift: { sockets: 'side' },
  'shift-crystal': { sockets: 'side', window: 1 },
  edge: { sockets: 'step' },
  'rog-aura': { sockets: 'end', light: 1, alu: 1, colour: '#3a3e45' },
  white: { sockets: 'end', colour: '#e8e9ec' },
};

const RULES: [RegExp, PsuLookId][] = [
  [/Corsair .*Shift Crystal/i, 'shift-crystal'],
  [/Corsair .*Shift/i, 'shift'],
  [/Lian Li Edge/i, 'edge'],
  [/ASUS ROG Strix .*Aura/i, 'rog-aura'],
  [/\bWhite\b/i, 'white'],
  [/Corsair RM\d+e$/, 'corsair-rme'],
  [/Corsair RM\d+x \(2024\)/, 'corsair-rmx'],
  [/Corsair SF\d+/, 'corsair-sf'],
  [/Corsair CX650$/, 'corsair-cx'],
  [/MSI MAG A(750|850)GL PCIE5/, 'msi-agl'],
  [/MSI MAG A1000GL PCIE5/, 'msi-a1000gl'],
  [/MSI MAG A1000GLS/, 'msi-gls'],
  [/MSI MAG A\d+BN PCIE5 III/, 'msi-bn'],
  [/MSI MPG A\d+G PCIE5/, 'msi-mpg'],
  [/MSI MEG Ai1300P/, 'msi-meg'],
  [/Thermaltake Toughpower GF A3/, 'tt-gfa3'],
  [/Thermaltake Smart BX1 \d+W$/, 'tt-bx1'],
  [/ASUS TUF Gaming 850W Gold$/, 'asus-tuf'],
  [/Gigabyte UD850GM PG5 V2/, 'giga-ud'],
  [/DeepCool PN850M/, 'deepcool-pn'],
  [/Seasonic Focus GX-/, 'seasonic-focus'],
  [/Seasonic Core GX-/, 'seasonic-core'],
  [/Seasonic Vertex GX-/, 'seasonic-vertex'],
  [/Cooler Master MWE Gold \d+ V3/, 'cm-mwe-gold-v3'],
  [/Cooler Master MWE Gold 1050 V2/, 'cm-mwe-1050'],
  [/Cooler Master V850 SFX/, 'cm-v-sfx'],
  [/Cooler Master MWE Bronze 650 V3/, 'cm-bronze-v3'],
  [/be quiet! Pure Power 13 M/, 'bq-pp13'],
  [/be quiet! Pure Power 12 850W/, 'bq-pp12'],
  [/NZXT C(850|1000|1200) Gold$/, 'nzxt-c'],
  [/NZXT C750 Gold Core/, 'nzxt-c750-core'],
  [/Lian Li SP\d+$/, 'lianli-sp'],
];

export function psuLookFor(p: Pick<Part<PsuSpecs>, 'brand' | 'name'> | null | undefined): PsuLookId | null {
  if (!p) return null;
  const s = `${p.brand} ${p.name}`;
  return RULES.find(([re]) => re.test(s))?.[1] ?? null;
}

export const isMeasured = (look: PsuLookId | null): look is MeasuredPsuId => !!look && !(look in PSU_LOOKS);
