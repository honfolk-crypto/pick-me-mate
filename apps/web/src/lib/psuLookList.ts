/**
 * Power supply lines the 3D view draws in their own look. Nearly all are measured side by side (psuMeasured.ts). White
 * units with no measured pictures get the standard shape in white (psuStyles.ts). Any other unit gets the plain standard
 * shape. Sources in docs/PSU_LOOKS.md.
 */
import type { Part, PsuSpecs } from '@pcbuilder/shared';

/** Units drawn side by side from measured pictures (psuMeasured.ts). */
export type MeasuredPsuId =
  | 'corsair-rme' | 'corsair-rmx' | 'corsair-sf' | 'corsair-cx' | 'corsair-shift' | 'corsair-shift-crystal'
  | 'msi-agl' | 'msi-a1000gl' | 'msi-a1000gl-2' | 'msi-gls' | 'msi-bn' | 'msi-mpg' | 'msi-meg'
  | 'tt-gfa3' | 'tt-bx1' | 'asus-tuf' | 'rog-aura' | 'giga-ud' | 'deepcool-pn'
  | 'seasonic-focus' | 'seasonic-core' | 'seasonic-vertex'
  | 'cm-mwe-gold-v3' | 'cm-mwe-1050' | 'cm-v-sfx' | 'cm-bronze-v3'
  | 'bq-pp13' | 'bq-pp12' | 'nzxt-c' | 'nzxt-c750-core' | 'lianli-sp' | 'lianli-edge-gold' | 'lianli-edge-platinum' | 'sf-leadex';
/** Units drawn as the standard shape with something of their own (psuStyles.ts). */
export type SimplePsuId = 'white';
export type PsuLookId = SimplePsuId | MeasuredPsuId;

export interface PsuLook {
  /** Casing colour, where not black. */
  colour?: string;
}

export const PSU_LOOKS: Record<SimplePsuId, PsuLook> = {
  white: { colour: '#e8e9ec' },
};

const RULES: [RegExp, PsuLookId][] = [
  [/Corsair .*Shift Crystal/i, 'corsair-shift-crystal'],
  [/Corsair .*Shift/i, 'corsair-shift'],
  [/Lian Li Edge Platinum/i, 'lianli-edge-platinum'],
  [/Lian Li Edge/i, 'lianli-edge-gold'],
  [/ASUS ROG Strix .*Aura/i, 'rog-aura'],
  [/Super Flower Leadex III Gold 850W/, 'sf-leadex'],
  [/\bWhite\b/i, 'white'],
  [/Corsair RM\d+e$/, 'corsair-rme'],
  [/Corsair RM\d+x \(2024\)/, 'corsair-rmx'],
  [/Corsair SF\d+/, 'corsair-sf'],
  [/Corsair CX650$/, 'corsair-cx'],
  [/MSI MAG A(750|850)GL PCIE5/, 'msi-agl'],
  [/MSI MAG A1000GL PCIE5 II/, 'msi-a1000gl-2'],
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
