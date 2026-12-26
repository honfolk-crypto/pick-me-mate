import { useState } from 'react';
import { fanBill, fanCount, fanPriceCents, fillPack, formatPrice, radBase, railSlack, setZoneSize, zoneFanSlug, type CaseSpecs, type CoolSpecs, type FanPreset, type FanSlot, type FanSpecs, type FanState, type PartDto, type Part } from '@pcbuilder/shared';
import { caseOf, typed, type BuilderState } from '../store';
import { CAD_MODELS, cadFanForSize } from '../lib/cadList';
import { LOOK_INFO, fanLookFor } from '../lib/fanLookList';
import { asFan, pricedFanBill, useFanCatalog } from '../lib/fanCatalog';
import { FanChooser, type LightFilter, type OwnChoice } from './FanChooser';
import { FanCosts } from './FanCosts';
import { FanLights, type FanLight } from './FanLights';
import { FanTags } from './FanTags';
import { PartImage } from './PartImage';
import { RowPrice, SourceTag } from './PriceCompare';

interface Props {
  state: BuilderState;
  onFans: (f: FanState) => void;
  onSelect: (id: string) => void;
  onPreset: (p: FanPreset) => void;
  onSpin: () => void;
}

const short = (label: string) => label.replace(/ \(.*\)/, '');
const fanSpecs = (p: PartDto) => p.specs as unknown as FanSpecs;
const fullName = (p: PartDto) => `${p.brand} ${p.name}`;

/**
 * The same fan line in another size, for "use in every position": the maker's matching 120/140 mm model, else a fan
 * of the same brand, blades and pack size whose name only differs by its size (UNI FAN TL 120 and TL 140).
 */
function sameLine(p: PartDto, size: number, catalog: Map<string, PartDto>): string | null {
  if (fanSpecs(p).size === size) return p.slug;
  const pair = cadFanForSize(p.slug, size);
  if (pair) return pair;
  const key = (q: PartDto) => q.name.replace(/1[24]0?/g, '#');
  const f = fanSpecs(p);
  for (const q of catalog.values()) {
    const g = fanSpecs(q);
    if (q.brand === p.brand && g.size === size && g.n === f.n && !!g.rev === !!f.rev && key(q) === key(p)) return q.slug;
  }
  return null;
}

export function FanEditor({ state, onFans, onSelect, onPreset, onSpin }: Props) {
  const fanCat = useFanCatalog();
  const c = caseOf(state);
  const caseFan = state.parts.fan ?? null;
  const cool = typed<CoolSpecs>(state.parts.cool);
  const ctx = { c: c?.specs, cooler: cool, radPos: state.radPos, caseFan: asFan(caseFan), lookup: (slug: string) => asFan(fanCat.get(slug)) ?? undefined };
  const bill = pricedFanBill(state, fanCat);
  /** The fan pictures are open under the position's fan, showing these. */
  const [choosing, setChoosing] = useState(false);
  /** Goes up to open the list afresh, without an old search. */
  const [listKey, setListKey] = useState(0);
  const [lightFilter, setLightFilter] = useState<LightFilter>('all');

  if (!c) return null;
  const spec = c as Part<CaseSpecs>;
  const zones = spec.specs.zones.filter((q) => state.fans[q.id]);
  if (!zones.length) return null;
  // The position picked in the editor or by clicking a fan in the preview; the first one until then.
  const sel = state.sel && state.fans[state.sel.split(':')[0]!] ? state.sel : `${zones[0]!.id}:0`;
  const [zid, si] = sel.split(':') as [string, string];
  const z = spec.specs.zones.find((q) => q.id === zid)!;
  const zs = state.fans[zid]!;
  const idx = Math.min(Number(si) || 0, zs.slots.length - 1);
  const f = zs.slots[idx]!;
  const radHere = state.radPos === zid && cool?.type === 'AIO' && !!cool.specs.r;

  const setZone = (patch: Partial<typeof zs>) => onFans({ ...state.fans, [zid]: { ...zs, ...patch } });
  const partOf = (slug: string | null | undefined) => (slug ? (slug === caseFan?.slug ? caseFan : (fanCat.get(slug) ?? null)) : null);
  /** A position given these lights. Fans sold without lights stay dark. */
  const lit = (zone: typeof zs, light: FanLight) => {
    const p = partOf(zoneFanSlug(zone, asFan(caseFan)));
    return p && !fanSpecs(p).led ? zone : { ...zone, slots: zone.slots.map((s) => ({ ...s, ...light })) };
  };
  const setLight = (light: FanLight, everywhere: boolean) =>
    onFans(everywhere ? Object.fromEntries(Object.entries(state.fans).map(([id, zone]) => [id, lit(zone, light)])) : { ...state.fans, [zid]: lit(zs, light) });
  /** A position's lights after its fan changes: dark if the new one has none, lit if it does and the old one didn't. */
  const lightsFor = (zone: typeof zs, p: PartDto | null): FanSlot[] => {
    const old = partOf(zoneFanSlug(zone, asFan(caseFan)));
    if (p && !fanSpecs(p).led) return zone.slots.map((s) => ({ ...s, rgb: 'none' }));
    if (p && (!old || !fanSpecs(old).led) && zone.slots.every((s) => s.rgb === 'none')) return zone.slots.map((s) => ({ ...s, rgb: 'rainbow' }));
    return zone.slots;
  };
  const toggleFan = (i: number) => {
    setZone({ slots: zs.slots.map((s, j) => (j === i ? { ...s, on: !s.on } : s)) });
    onSelect(`${zid}:${i}`);
  };

  // The fan this position uses: its own pick, else the Case Fans pick when it is this size.
  const slugHere = zoneFanSlug(zs, asFan(caseFan));
  const partHere = partOf(slugHere);
  const caseFanFits = !!caseFan && fanSpecs(caseFan).size === zs.size;
  // 3D model shown: the fan's own, else (for a Case Fans pick of the other size) its matching line, as before.
  const cadHere = zs.model === 'none' ? null : (zs.model ?? cadFanForSize(caseFan?.slug, zs.size));
  const cadShown = cadHere && CAD_MODELS[cadHere]?.size === zs.size ? cadHere : null;
  const ofSize = [...fanCat.values()].filter((p) => fanSpecs(p).size === zs.size);
  // The fan's own look, drawn from the maker's photos, when it has no maker model.
  const lookShown = !cadShown && zs.model !== 'none' ? fanLookFor(zs.model ?? caseFan?.slug, zs.size) : null;

  const pickModel = (v: string) => {
    const { model: _old, ...rest } = zs;
    const p = v === '' ? (caseFanFits ? caseFan : null) : v === 'none' ? null : fanCat.get(v) ?? null;
    const slots = lightsFor(zs, p);
    let next: FanState = { ...state.fans, [zid]: v ? { ...rest, slots, model: v } : { ...rest, slots } };
    // A pack fills as many fans as it holds, starting here.
    if (p && fanSpecs(p).n > 1) {
      const n = fanSpecs(p).n;
      const used = fanBill(next, ctx).lines.find((l) => l.slug === p.slug)?.fans ?? 0;
      next = fillPack(next, p.slug, Math.ceil(Math.max(used, 1) / n) * n, ctx, [zid]);
    }
    onFans(next);
  };

  const missing: number[] = [];
  const useEverywhere = () => {
    if (!partHere) return;
    const next: FanState = {};
    for (const [id, zone] of Object.entries(state.fans)) {
      const m = sameLine(partHere, zone.size, fanCat);
      next[id] = m ? { ...zone, slots: lightsFor(zone, partOf(m)), model: m } : zone;
    }
    onFans(next);
  };
  if (partHere) for (const n of new Set(Object.values(state.fans).map((q) => q.size))) if (!sameLine(partHere, n, fanCat)) missing.push(n);

  const onCount = (id: string) => state.fans[id]!.slots.filter((s) => s.on).length;
  const rev = !!(partHere && fanSpecs(partHere).rev);
  const sizes = Object.keys(z.opts).map(Number);
  const hasSlide = railSlack(z, zs.size, zs.slots.length) > 0;
  const onHere = onCount(zid);
  const freeHere = bill.freeIn[zid] ?? 0;
  const freeBy = radHere ? 'cooler' : 'case';
  const allFree = freeHere > 0 && freeHere === onHere;
  const plainCents = fanPriceCents(f);
  const boxFans = !partHere && freeHere > 0;

  // Choices besides the catalogue: the Case Fans pick, and the case's own (or plain) fans.
  // Counted as if this position had no fan of its own, so going back to the included fans says so.
  const { model: _picked, ...unpicked } = zs;
  const freeIfBack = fanBill({ ...state.fans, [zid]: unpicked }, ctx).freeIn[zid] ?? 0;
  const plainChoice: Omit<OwnChoice, 'value'> = freeIfBack > 0
    ? { name: `Your ${freeBy}'s own fans`, note: 'Included' }
    : { name: 'Plain fan', note: `No model picked · ~${formatPrice(plainCents)} sample price` };
  const own: OwnChoice[] = caseFanFits
    ? [{ value: '', name: fullName(caseFan!), note: 'Your Case Fans pick', part: caseFan! }, { value: 'none', ...plainChoice }]
    : [{ value: '', ...plainChoice }];
  const choice = !caseFanFits && zs.model === 'none' ? '' : (zs.model ?? '');

  // The case maker says its own fans have no lights: they can still be lit here, as a preview.
  const stock = spec.specs.sv ? spec.specs.stock.find(([id, , size]) => id === zid && size === zs.size) : undefined;
  const darkStock = !partHere && !radHere && allFree && !!stock && stock[3] !== 'rgb';
  const showLit = () => {
    setLightFilter('lit');
    setListKey((k) => k + 1);
    setChoosing(true);
  };

  return (
    <section className="fan-editor" id="fan-editor" aria-label="Fans">
      <div className="fe-head">
        <h3>Fans</h3>
        <button className={state.spin ? 'on' : ''} aria-pressed={state.spin} onClick={onSpin} title="Animate the fans">{state.spin ? 'Spinning' : 'Still'}</button>
      </div>
      <div className="fe-quick">
        <span className="hint">Quick setup</span>
        <div className="row">
          <button onClick={() => onPreset('starter')}>{spec.specs.sv ? 'Included fans' : 'Typical'}</button>
          <button onClick={() => onPreset('silent')}>Quiet</button>
          <button onClick={() => onPreset('airflow')}>Max airflow</button>
          <button onClick={() => onPreset('show')}>Showcase</button>
        </div>
      </div>

      <div className="fe-tabs" role="tablist" aria-label="Fan positions">
        {zones.map((q) => (
          <button key={q.id} role="tab" aria-selected={q.id === zid} className={q.id === zid ? 'on' : ''} onClick={() => onSelect(`${q.id}:0`)}>
            <b>{short(q.label)}</b>
            <span className="hint">{onCount(q.id)} {state.fans[q.id]!.dir === 'in' ? '↓ in' : '↑ out'}</span>
          </button>
        ))}
      </div>

      <div className="fe-body">
        <div className="fe-card">
          <PartImage key={slugHere ?? 'plain'} part={partHere ?? { category: 'fan', name: 'Plain fan' }} size={84} />
          <div className="fe-card-text">
            <small>{short(z.label)} fans</small>
            <b>{partHere ? fullName(partHere) : boxFans ? `The fans that come with your ${freeBy}` : 'Plain fans, no model picked'}</b>
            {partHere && <div className="fe-tags"><FanTags part={partHere} />{cadShown ? <span className="tag model">3D model</span> : lookShown ? <span className="tag model" title="Frame, blades, hub and lighting drawn from the maker's photos">3D look</span> : <span className="tag nomodel">Drawn fan</span>}</div>}
            <div className="fe-each">
              {partHere ? <><RowPrice part={partHere} />{fanSpecs(partHere).n > 1 && <small>for a pack of {fanSpecs(partHere).n}</small>}</>
                : boxFans ? <b className="ok">Included</b>
                : <><span className="prow-price sample"><b>~{formatPrice(plainCents)}</b><SourceTag source="sample" /></span><small>each</small></>}
            </div>
          </div>
        </div>
        {partHere && freeHere > 0 && <p className="hint">{allFree ? `The ${freeHere} here` : `${freeHere} of the ${onHere} here`} came with your {freeBy}, so {freeHere === 1 ? "it isn't" : "they aren't"} charged. They are drawn as your Case Fans pick.</p>}
        <div className="row">
          <button className={choosing ? 'on' : 'pri'} aria-expanded={choosing} aria-controls="fan-chooser" onClick={() => { setLightFilter('all'); setChoosing(!choosing); }}>{choosing ? 'Close the fan list' : 'Change fan'}</button>
          {partHere && zones.length > 1 && <button onClick={useEverywhere} title="Also uses the same fan line in the other size where a position differs">Use this fan everywhere</button>}
        </div>
        {choosing && <FanChooser key={`${zs.size}-${listKey}`} size={zs.size} row={zs.slots.length} fans={ofSize} own={own} value={choice} lights={lightFilter} onLights={setLightFilter} onPick={pickModel} onClose={() => setChoosing(false)} />}
        {partHere && missing.length > 0 && <div className="hint">No {partHere.name} in {missing.join(', ')} mm, so those positions would keep their own fan.</div>}
        {lookShown && LOOK_INFO[lookShown].uni && (
          <div className="hint">
            One frame holding {LOOK_INFO[lookShown].uni} × {zs.size} mm fans.{' '}
            {zs.slots.length === LOOK_INFO[lookShown].uni && zs.slots.every((q) => q.on)
              ? 'The 3D view draws it as one piece across this row.'
              : `It only fits a row of exactly ${LOOK_INFO[lookShown].uni}, so the 3D view shows plain fans here.`}
          </div>
        )}
        {rev && <div className="hint">Reverse-blade fan: it is turned round so the blades show from inside the case. Air still {zs.dir === 'in' ? 'blows in' : 'blows out'}.</div>}
        <div className="fe-line">
          <span className="fe-lab">Fans</span>
          <div className="fe-dots" role="group" aria-label={`${short(z.label)} fans`}>
            {zs.slots.map((s, i) => (
              <button key={i} className={`fe-dot${s.on ? ' on' : ''}${i === idx ? ' sel' : ''}`} aria-pressed={s.on} title={s.on ? 'Remove this fan' : 'Add a fan here'} aria-label={`Fan ${i + 1}: ${s.on ? 'fitted, click to remove' : 'empty, click to add'}`} onClick={() => toggleFan(i)}>
                {s.on ? <PartImage key={slugHere ?? 'plain'} part={partHere ?? { category: 'fan', name: 'Fan' }} size={44} /> : <span aria-hidden="true">+</span>}
              </button>
            ))}
          </div>
          <span className="hint">{onHere} of {zs.slots.length} · tap to add or remove</span>
        </div>

        <div className="fe-line">
          <span className="fe-lab">Air</span>
          <div className="seg">
            <button className={zs.dir === 'in' ? 'on' : ''} aria-pressed={zs.dir === 'in'} onClick={() => setZone({ dir: 'in' })}>Blows in</button>
            <button className={zs.dir === 'out' ? 'on' : ''} aria-pressed={zs.dir === 'out'} onClick={() => setZone({ dir: 'out' })}>Blows out</button>
          </div>
        </div>

        {sizes.length > 1 && (
          <div className="fe-line">
            <span className="fe-lab">Size</span>
            <div className="row">
              {sizes.map((n) => (
                <button
                  key={n}
                  disabled={radHere && n !== radBase(cool!.specs.r!)}
                  className={zs.size === n ? 'on' : ''}
                  onClick={() => {
                    const next = setZoneSize(spec.specs, state.fans, zid, n);
                    onFans(next);
                    if (idx >= next[zid]!.slots.length) onSelect(`${zid}:0`);
                  }}
                >
                  {z.opts[String(n)]} × {n} mm
                </button>
              ))}
            </div>
            {radHere && <span className="hint">Set by the radiator</span>}
          </div>
        )}

        {partHere && !fanSpecs(partHere).led ? (
          <div className="fe-line">
            <span className="fe-lab">Lights</span>
            <span className="hint">This fan has no lights.</span>
            <button onClick={showLit}>Show fans with lights</button>
          </div>
        ) : (
          <FanLights light={f} zone={short(z.label)} many={zones.length > 1} onLight={setLight} note={darkStock ? "The fans that come with this case have no lights. This shows how lit ones would look." : null} />
        )}

        {hasSlide && (
          <div className="fe-line">
            <label className="fe-lab" htmlFor="shift">Slide</label>
            <span className="hint">Rear</span>
            <input id="shift" type="range" title={radHere ? 'Along the rail (moves the radiator too)' : 'Along the rail'} min={0} max={100} value={Math.round((zs.shift ?? 0.5) * 100)} onChange={(e) => setZone({ shift: Number(e.target.value) / 100 })} />
            <span className="hint">Front</span>
            <button onClick={() => setZone({ shift: 0.5 })}>Centre</button>
          </div>
        )}
      </div>
      <FanCosts bill={bill} installed={fanCount(state.fans)} part={partOf} zoneName={(id) => short(spec.specs.zones.find((q) => q.id === id)?.label ?? id)} />
    </section>
  );
}
