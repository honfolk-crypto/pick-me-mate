import type { FanSpecs, PartDto } from '@pcbuilder/shared';
import { useEffect, useMemo, useRef, useState } from 'react';
import { partName } from '../format';
import { PartImage } from './PartImage';
import { RowPrice } from './PriceCompare';

export type LightFilter = 'all' | 'lit' | 'unlit';

/** A choice that isn't a catalogue fan: the case's own fans, a plain fan, or the Case Fans pick. */
export interface OwnChoice {
  value: string;
  name: string;
  note: string;
  part?: PartDto;
}

interface Props {
  size: number;
  /** How many fans the position takes in a row: a one-piece frame has to match it. */
  row: number;
  fans: PartDto[];
  own: OwnChoice[];
  value: string;
  lights: LightFilter;
  onLights: (l: LightFilter) => void;
  onPick: (value: string) => void;
  onClose: () => void;
}

const PAGE = 12;
const LIGHTS: { id: LightFilter; label: string }[] = [{ id: 'all', label: 'All' }, { id: 'lit', label: 'With lights' }, { id: 'unlit', label: 'No lights' }];
const specs = (p: PartDto) => p.specs as unknown as FanSpecs;

/** Every fan that fits a position, as pictures with prices. Pressing one puts it in the build and leaves the list open. */
export function FanChooser({ size, row, fans, own, value, lights, onLights, onPick, onClose }: Props) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.scrollIntoView({ block: 'nearest' });
  }, []);
  const [q, setQ] = useState('');
  const [brand, setBrand] = useState('');
  const [shown, setShown] = useState(PAGE);
  const brands = useMemo(() => [...new Set(fans.map((p) => p.brand))].sort(), [fans]);
  const misfit = (p: PartDto) => !!specs(p).uni && specs(p).uni !== row;
  const list = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const rank = (p: PartDto) => (misfit(p) ? 2 : p.image ? 0 : 1);
    return fans
      .filter((p) => (!brand || p.brand === brand) && (lights === 'all' || !!specs(p).led === (lights === 'lit')))
      .filter((p) => words.every((w) => `${p.brand} ${p.name}`.toLowerCase().includes(w)))
      .sort((a, b) => rank(a) - rank(b) || `${a.brand} ${a.name}`.localeCompare(`${b.brand} ${b.name}`));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fans, q, brand, lights, row]);
  const filtered = !!q.trim() || !!brand || lights !== 'all';
  const reset = () => setShown(PAGE);

  return (
    <div ref={box} className="fc" id="fan-chooser" role="group" aria-label={`Choose a ${size} mm fan`}>
      <div className="fc-head">
        <b>Choose a {size} mm fan</b>
        <button onClick={onClose}>Done</button>
      </div>
      {fans.length > 0 && <div className="fc-filters">
        <input type="search" placeholder="Search fans…" aria-label="Search fans" value={q} onChange={(e) => { setQ(e.target.value); reset(); }} />
        <select aria-label="Brand" value={brand} onChange={(e) => { setBrand(e.target.value); reset(); }}>
          <option value="">All brands</option>
          {brands.map((b) => <option key={b}>{b}</option>)}
        </select>
        <div className="seg">
          {LIGHTS.map((l) => <button key={l.id} className={lights === l.id ? 'on' : ''} aria-pressed={lights === l.id} onClick={() => { onLights(l.id); reset(); }}>{l.label}</button>)}
        </div>
      </div>}
      <div className="fc-grid">
        {!filtered && own.map((o) => (
          <button key={o.value || 'default'} className={`fc-tile${value === o.value ? ' on' : ''}`} aria-pressed={value === o.value} onClick={() => onPick(o.value)}>
            <PartImage part={o.part ?? { category: 'fan', name: o.name }} size={84} />
            <b>{o.name}</b>
            <small>{o.note}</small>
          </button>
        ))}
        {list.slice(0, shown).map((p) => {
          const s = specs(p);
          const no = misfit(p) && p.slug !== value;
          return (
            <button key={p.slug} className={`fc-tile${value === p.slug ? ' on' : ''}`} aria-pressed={value === p.slug} disabled={no} onClick={() => onPick(p.slug)}>
              <PartImage part={p} size={84} />
              <b>{partName(p)}</b>
              <small>{[p.brand, s.uni ? `${s.uni} in one frame` : s.n > 1 ? `${s.n} pack` : null, s.rev ? 'reverse blade' : null, s.led ? 'lights' : null].filter(Boolean).join(' · ')}</small>
              {no ? <small>Needs a row of {s.uni}</small> : <RowPrice part={p} />}
            </button>
          );
        })}
      </div>
      {!list.length && <p className="hint">{fans.length ? `No ${size} mm fans match. Try another brand or clear the search.` : `We don't list any ${size} mm fans to buy yet. If this position takes another size, pick it below to see more.`}</p>}
      {list.length > shown && <button className="fc-more" onClick={() => setShown(shown + PAGE * 2)}>Show more ({list.length - shown} left)</button>}
    </div>
  );
}
