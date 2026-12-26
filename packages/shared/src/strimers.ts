import type { FanRgb } from './fans';

/**
 * Lit extension cables ("Strimers") for the power supply's cables: the motherboard's 24-pin, the processor's 8-pins and the
 * graphics card's. Each is an extension that the power supply's own cable plugs into, so any power supply takes them.
 * Sizes, light counts and plugs are from the maker's pages; see docs/STRIMERS.md.
 */
export type CableId = 'board' | 'cpu' | 'gpu';
export const CABLE_IDS: CableId[] = ['board', 'cpu', 'gpu'];

/** What a cable plugs into: the board's 24-pin, the processor's 8-pins, or the card's 16-pin or two or three 8-pins. */
export type StrimerPlug = '24pin' | 'cpu' | '16pin' | '2x8' | '3x8';
export const STRIMER_CABLE: Record<StrimerPlug, CableId> = { '24pin': 'board', cpu: 'cpu', '16pin': 'gpu', '2x8': 'gpu', '3x8': 'gpu' };

export interface StrimerPrice {
  cents: number;
  store: string;
  /** The day it was read off the store's page. */
  checked: string;
  url: string;
}

export interface Strimer {
  id: string;
  brand: string;
  series: 'wireless' | 'plus-v2';
  name: string;
  mpn: string;
  plug: StrimerPlug;
  /** How many light guides run side by side. */
  guides: 8 | 12;
  leds: number;
  /** Maker's size in mm: length from plug to plug, and width over the end clips. */
  len: number;
  w: number;
  /** Maker's thickness over the end clips (mm). */
  th: number;
  /** The end at the graphics card turns a corner in its plug, so the cable lies flat along the card. */
  angled?: true;
  makerUrl: string;
  /** Left out where no picture of this exact model was found. */
  image?: string;
  /** A named store's price, read by hand; left out when no store page could be read. */
  price?: StrimerPrice;
}

const WIRELESS = { brand: 'Lian Li', series: 'wireless', makerUrl: 'https://lian-li.com/product/strimer-wireless/' } as const;
const PLUS = { brand: 'Lian Li', series: 'plus-v2', makerUrl: 'https://lian-li.com/product/strimer-plus-v2/' } as const;
const ple = (dollars: number, path: string): StrimerPrice => ({ cents: dollars * 100, store: 'PLE', checked: '2026-12-26', url: `https://www.ple.com.au/products/${path}` });
const pic = (id: string) => `/parts/maker/strimer-${id}.webp`;

export const STRIMERS: Strimer[] = [
  { ...WIRELESS, id: 'wireless-24', name: 'Strimer Wireless 24-pin (controller included)', mpn: 'PW24-1W-T', plug: '24pin', guides: 12, leds: 132, len: 315, w: 60, th: 18.3, image: pic('wireless-24'), price: ple(116, '668858/lian-li-strimer-wireless-24-pin-atx-argb-led-extension-cable-w-rf-wireless-controller') },
  { ...PLUS, id: 'plus-v2-24', name: 'Strimer Plus V2 24-pin', mpn: 'PW24-PV2', plug: '24pin', guides: 12, leds: 120, len: 267, w: 56.6, th: 8, image: pic('plus-v2-24') },
  { ...WIRELESS, id: 'wireless-cpu', name: 'Strimer Wireless CPU 2×8-pin', mpn: 'PW8-1W-CPU', plug: 'cpu', guides: 8, leds: 88, len: 315, w: 42, th: 18.3, image: pic('wireless-cpu'), price: ple(75, '673103/lian-li-strimer-wireless-cpu-2x8-pin-eps-argb-led-extension-cable') },
  { ...WIRELESS, id: 'wireless-16-8', name: 'Strimer Wireless 12V-2x6', mpn: 'PW16-81W', plug: '16pin', guides: 8, leds: 116, len: 370, w: 50.6, th: 18.3, angled: true, image: pic('wireless-16-8'), price: ple(83, '668862/lian-li-strimer-wireless-12v-2x6-argb-led-extension-cable') },
  { ...WIRELESS, id: 'wireless-16-12', name: 'Strimer Wireless 12V-2x6 Wide', mpn: 'PW16-121W', plug: '16pin', guides: 12, leds: 174, len: 370, w: 58.5, th: 18.3, angled: true, image: pic('wireless-16-12'), price: ple(98, '668863/lian-li-strimer-wireless-12v-2x6-wide-argb-led-extension-cable') },
  { ...PLUS, id: 'plus-v2-16-8', name: 'Strimer Plus V2 16-8', mpn: 'PW16-8PV2', plug: '16pin', guides: 8, leds: 108, len: 381, w: 39.8, th: 8, image: pic('plus-v2-16-8') },
  { ...PLUS, id: 'plus-v2-16-12', name: 'Strimer Plus V2 16-12', mpn: 'PW16-12PV2', plug: '16pin', guides: 12, leds: 162, len: 381, w: 56.4, th: 8, image: pic('plus-v2-16-12') },
  { ...WIRELESS, id: 'wireless-gpu-2x8', name: 'Strimer Wireless GPU 2×8-pin', mpn: 'PW8-1W', plug: '2x8', guides: 8, leds: 116, len: 382, w: 42, th: 15, image: pic('wireless-gpu-2x8'), price: ple(84, '668860/lian-li-strimer-wireless-gpu-2x8-pin-pcie-argb-led-extension-cable') },
  { ...PLUS, id: 'plus-v2-2x8', name: 'Strimer Plus V2 8-pin', mpn: 'PW8-PV2', plug: '2x8', guides: 8, leds: 108, len: 345, w: 43.5, th: 8, image: pic('plus-v2-2x8') },
  { ...WIRELESS, id: 'wireless-gpu-3x8', name: 'Strimer Wireless GPU 3×8-pin', mpn: 'PW12-1W', plug: '3x8', guides: 12, leds: 174, len: 410, w: 60.2, th: 14.5, price: ple(105, '675673/lian-li-strimer-wireless-gpu-3x8-pin-pcie-argb-led-extension-cable') },
  { ...PLUS, id: 'plus-v2-3x8', name: 'Strimer Plus V2 3×8-pin', mpn: 'PW12-PV2', plug: '3x8', guides: 12, leds: 162, len: 345, w: 56.3, th: 8, image: pic('plus-v2-3x8') },
];

/** A cable's Strimer and how it is set, kept with the build. Its lights have the same choices as a fan's. */
export interface StrimerChoice {
  model: string;
  rgb: FanRgb;
  glow: string;
  /** Colour of the end clips. */
  clip: 'Black' | 'White';
}
export type StrimerState = Partial<Record<CableId, StrimerChoice>>;

export const strimerById = (id: string | null | undefined): Strimer | null => STRIMERS.find((x) => x.id === id) ?? null;

/** The sockets the build has for each cable. The card's is null without a card, or with a lone 8-pin, which no Strimer is made for. */
export interface CableSockets {
  board: boolean;
  gpu: StrimerPlug | null;
}

/** The Strimers that plug into a cable's sockets. */
export function strimersFor(cable: CableId, sockets: CableSockets): Strimer[] {
  if (cable === 'gpu') return STRIMERS.filter((x) => STRIMER_CABLE[x.plug] === 'gpu' && x.plug === sockets.gpu);
  return sockets.board ? STRIMERS.filter((x) => STRIMER_CABLE[x.plug] === cable) : [];
}

/**
 * The Strimers after the board or card changed: one with nowhere to plug in is taken out, and one with the wrong plug is
 * swapped for the same line's with the right one, as wide as before where there is a choice.
 */
export function fitStrimers(s: StrimerState, sockets: CableSockets): StrimerState {
  const out: StrimerState = {};
  for (const id of CABLE_IDS) {
    const was = s[id];
    const old = strimerById(was?.model);
    if (!was || !old) continue;
    const list = strimersFor(id, sockets);
    const same = list.filter((x) => x.series === old.series);
    const next = list.find((x) => x.id === old.id) ?? same.find((x) => x.guides === old.guides) ?? same[0];
    if (next) out[id] = next.id === was.model ? was : { ...was, model: next.id };
  }
  return out;
}

export interface StrimerBill {
  lines: { cable: CableId; strimer: Strimer }[];
  cents: number;
  priced: number;
  unpriced: number;
}
/** What the build's Strimers cost, from the stores' prices; those without one are counted as unpriced. */
export function strimerBill(s: StrimerState | null | undefined): StrimerBill {
  const lines = CABLE_IDS.flatMap((cable) => {
    const strimer = strimerById(s?.[cable]?.model);
    return strimer ? [{ cable, strimer }] : [];
  });
  const priced = lines.filter((l) => l.strimer.price);
  return { lines, cents: priced.reduce((t, l) => t + l.strimer.price!.cents, 0), priced: priced.length, unpriced: lines.length - priced.length };
}
