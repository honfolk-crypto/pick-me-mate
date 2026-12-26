import type { FanRgb, FanSlot } from '@pcbuilder/shared';
import { useState } from 'react';

const COLOURS: { name: string; hex: string }[] = [
  { name: 'White', hex: '#ffffff' },
  { name: 'Red', hex: '#ff2020' },
  { name: 'Orange', hex: '#ff7a00' },
  { name: 'Yellow', hex: '#ffd500' },
  { name: 'Green', hex: '#1dff4a' },
  { name: 'Cyan', hex: '#00e5ff' },
  { name: 'Blue', hex: '#2050ff' },
  { name: 'Purple', hex: '#9b30ff' },
  { name: 'Pink', hex: '#ff2d95' },
];

export type FanLight = Pick<FanSlot, 'rgb' | 'glow'>;

interface Props {
  /** The lights the position has now. */
  light: FanLight;
  /** What it is on, e.g. "Front" fans or the "Graphics card" cable. */
  zone: string;
  /** What all of them are called. */
  things?: string;
  /** Several positions exist, so the lights can go on one or on all. */
  many: boolean;
  /** Said under the colours, e.g. that the case's own fans have no lights. */
  note?: string | null;
  onLight: (l: FanLight, everywhere: boolean) => void;
}

/** Light picker: every choice is a round sample of what it looks like, for one position or for all of them. */
export function FanLights({ light, zone, things = 'fans', many, note, onLight }: Props) {
  const [all, setAll] = useState(false);
  const everywhere = many && all;
  const set = (rgb: FanRgb, glow = light.glow) => onLight({ rgb, glow }, everywhere);
  const named = COLOURS.find((c) => c.hex === light.glow.toLowerCase());
  const isOn = (hex: string) => light.rgb === 'static' && light.glow.toLowerCase() === hex;
  const now = light.rgb === 'none' ? 'Off' : light.rgb === 'rainbow' ? 'Rainbow' : (named?.name ?? 'Your colour');
  return (
    <div className="fl">
      <div className="fl-head">
        <span className="fe-lab">Lights</span>
        <b className="fl-now">{now}</b>
        {many && (
          <div className="seg" role="group" aria-label={`Which ${things} the lights go on`}>
            <button className={all ? '' : 'on'} aria-pressed={!all} onClick={() => setAll(false)}>{zone} only</button>
            <button className={all ? 'on' : ''} aria-pressed={all} onClick={() => setAll(true)}>All {things}</button>
          </div>
        )}
      </div>
      <div className="fl-row" role="group" aria-label={everywhere ? `Lights for all ${things}` : `${zone} lights`}>
        <button className={`fl-dot off${light.rgb === 'none' ? ' on' : ''}`} aria-pressed={light.rgb === 'none'} aria-label="Off" title="Off" onClick={() => set('none')} />
        <button className={`fl-dot rainbow${light.rgb === 'rainbow' ? ' on' : ''}`} aria-pressed={light.rgb === 'rainbow'} aria-label="Rainbow" title="Rainbow" onClick={() => set('rainbow')} />
        {COLOURS.map((c) => (
          <button key={c.hex} className={`fl-dot${isOn(c.hex) ? ' on' : ''}`} style={{ ['--c' as string]: c.hex }} aria-pressed={isOn(c.hex)} aria-label={c.name} title={c.name} onClick={() => set('static', c.hex)} />
        ))}
        <label className={`fl-dot own${light.rgb === 'static' && !named ? ' on' : ''}`} style={light.rgb === 'static' && !named ? { ['--c' as string]: light.glow } : undefined} title="Pick your own colour">
          <input type="color" value={light.glow} aria-label="Pick your own colour" onChange={(e) => set('static', e.target.value)} />
          <span aria-hidden="true">+</span>
        </label>
      </div>
      {note && <p className="hint">{note}</p>}
    </div>
  );
}
