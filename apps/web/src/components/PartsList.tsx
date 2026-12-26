import { Fragment, useState, type ReactNode } from 'react';
import { amazonUrl, strimerBill, CATEGORIES, GPU_MOUNT_LABEL, radiatorTooThick, effectiveGpuMount, effectiveGpuKit, CABLE_ONLY, gpuKitsFor, gpuMountSpec, gpuMounts, fanCount, formatPrice, radiatorFit, radiatorOptions, tubeEnds, effectiveTubeEnd, type TubeEnd, type GpuMountKind, type Category, type CoolSpecs, type CaseSpecs, type Part, type PartDto, type Problem } from '@pcbuilder/shared';
import { isPgrid, priceOf, specLine, partName, brandInName } from '../format';
import { PartImage } from './PartImage';
import { hasCadModel } from '../lib/cadList';
import { pricedFanBill, useFanCatalog } from '../lib/fanCatalog';
import { FanTags } from './FanTags';
import { PriceFrom, RowPrice, SourceTag, StorePrices } from './PriceCompare';
import { caseOf, typed, type BuilderState } from '../store';

interface Props {
  state: BuilderState;
  problems: Problem[];
  onChoose: (c: Category) => void;
  onRemove: (c: Category) => void;
  onAddDrive: () => void;
  onRemoveDrive: (index: number) => void;
  onRadPos: (id: string) => void;
  onRadTubes: (end: TubeEnd) => void;
  onGpuMount: (mount: GpuMountKind) => void;
  onGpuKit: (kit: string) => void;
  onEditFans: () => void;
  onEditCables: () => void;
  /** Open a part's details page. */
  onDetails?: (p: PartDto) => void;
}

/**
 * The build's parts, one short row each: picture, name and price. Pressing a row opens it, one at a time, to show the
 * specs, where the price is from, any choices (radiator position, card mounting) and the buttons.
 */
export function PartsList({ state, problems, onChoose, onRemove, onAddDrive, onRemoveDrive, onRadPos, onRadTubes, onGpuMount, onGpuKit, onEditFans, onEditCables, onDetails }: Props) {
  const c = caseOf(state);
  const cool = typed<CoolSpecs>(state.parts.cool);
  const radOptions = radiatorOptions(c, cool, state.gpuMount);
  const radZone = c && state.radPos ? c.specs.zones.find((z) => z.id === state.radPos) ?? null : null;
  const tubes = radZone ? effectiveTubeEnd(radZone, state.radTubes) : null;
  const fans = fanCount(state.fans);
  const lit = strimerBill(state.strimers);
  const fanCat = useFanCatalog();
  const bill = pricedFanBill(state, fanCat);
  const freeCount = bill.free;
  const caseFanLine = state.parts.fan ? bill.lines.find((l) => l.slug === state.parts.fan!.slug) : undefined;
  // Fan products picked for single positions in the fan editor, priced on the fan layout row.
  const otherLines = bill.lines.filter((l) => l !== caseFanLine);
  const zoneName = (id: string) => c?.specs.zones.find((z) => z.id === id)?.label.replace(/ \(.*\)/, '').toLowerCase() ?? id;
  const fanName = (slug: string) => { const p = fanCat.get(slug); return p ? `${p.brand} ${p.name}` : slug; };
  const layoutCents = bill.cents - (caseFanLine && state.parts.fan && priceOf(state.parts.fan) ? priceOf(state.parts.fan)!.cents * caseFanLine.packs : 0);
  const [openPrices, setOpenPrices] = useState<Record<string, boolean>>({});
  const togglePrices = (slug: string) => setOpenPrices((o) => ({ ...o, [slug]: !o[slug] }));
  /** The row that is open, by category (or extra drive). */
  const [openRow, setOpenRow] = useState<string | null>(null);
  const mounts = gpuMounts(c);
  const mount = effectiveGpuMount(c, state.gpuMount);
  const kits = gpuKitsFor(c, gpuMountSpec(c, mount));
  const kit = effectiveGpuKit(c, state.gpuMount, state.gpuKit);
  const row = (id: string, label: string, p: PartDto, o: { bad?: Problem[]; prefix?: string; tags?: ReactNode; extra?: ReactNode; change?: () => void; remove: () => void; more?: ReactNode }) => {
    const open = openRow === id;
    return (
      <li className={open ? 'prow open' : 'prow'}>
        <button className="prow-head" aria-expanded={open} aria-controls={`row-${id}`} onClick={() => setOpenRow(open ? null : id)}>
          <span className="prow-pic"><PartImage key={p.slug} part={p} size={42} /></span>
          <span className="prow-name">
            <small>{label}</small>
            <b>{partName(p)}</b>
            {!!o.bad?.length && <span className="pill bad small">✕ Doesn’t fit</span>}
          </span>
          <RowPrice part={p} prefix={o.prefix} />
        </button>
        {open && (
          <div className="prow-body" id={`row-${id}`}>
            <div className="hint">{!brandInName(p) && <>{p.brand} · </>}{specLine(p)}{o.tags}</div>
            {o.bad?.map((m) => <div key={m.message} className="chk bad">{m.message}</div>)}
            {o.extra}
            <PriceFrom part={p} />
            <div className="prow-acts">
              {o.change && <button onClick={o.change} aria-label={`Change ${label}`}>Change</button>}
              {onDetails && <button onClick={() => onDetails(p)} aria-label={`Details for ${p.name}`}>Details</button>}
              {p.offerCount > 0 && <button className={openPrices[p.slug] ? 'on' : ''} aria-expanded={!!openPrices[p.slug]} onClick={() => togglePrices(p.slug)}>{p.offerCount > 1 ? `Compare ${p.offerCount} prices` : 'Price details'}</button>}
              {o.more}
              <button className="quiet" onClick={o.remove} aria-label={`Remove ${label}`}>Remove</button>
            </div>
            {openPrices[p.slug] && <StorePrices part={p} />}
            <PartLinks part={p} />
          </div>
        )}
      </li>
    );
  };
  return (
    <ul className="plist-rows">
      {CATEGORIES.map(({ key, label }) => {
        const p = state.parts[key];
        if (!p) return (
          <li key={key} className="prow">
            <button className="prow-head add" onClick={() => onChoose(key)}><span className="prow-plus" aria-hidden="true">+</span><b>Add {label}</b></button>
          </li>
        );
        return (
          <Fragment key={key}>
            {row(key, label, p, {
              bad: problems.filter((x) => x.categories.includes(key)),
              prefix: key === 'fan' && caseFanLine && caseFanLine.packs > 1 ? `${caseFanLine.packs} × ` : undefined,
              tags: <>{key === 'fan' && <FanTags part={p} />}{key !== 'os' && key !== 'mon' && hasCadModel(p.slug) && <span className="tag model" title="The 3D view shows the maker's own detailed model of this part">3D model</span>}</>,
              extra: (
                <>
                  {key === 'fan' && caseFanLine && <PackNote line={caseFanLine} />}
                {key === 'cool' && cool?.type === 'AIO' && c && radOptions.length > 0 && (
                  <>
                    <label htmlFor="rp">Radiator position</label>
                    <select id="rp" value={state.radPos ?? ''} onChange={(e) => onRadPos(e.target.value)}>
                      {radOptions.map((id) => (
                        <option key={id} value={id}>
                          {(c as Part<CaseSpecs>).specs.zones.find((z) => z.id === id)!.label} · {cool.specs.r} mm
                          {radiatorFit((c as Part<CaseSpecs>).specs.zones.find((z) => z.id === id)!, cool.specs.r!) === 'inferred' ? ' (not listed by the maker)' : ''}
                          {radiatorTooThick((c as Part<CaseSpecs>).specs.zones.find((z) => z.id === id)!, cool) ? ' (too thick to fit)' : ''}
                        </option>
                      ))}
                    </select>
                    {radZone && tubes && (
                      <>
                        <label htmlFor="rt">Tubes at the</label>
                        <select id="rt" value={tubes} onChange={(e) => onRadTubes(e.target.value as TubeEnd)}>
                          {tubeEnds(radZone).map((t, i) => (
                            <option key={t} value={t}>{t}{i === 0 ? ' (recommended)' : ''}</option>
                          ))}
                        </select>
                        {tubes === 'top' && <div className="hint">Fine as long as the radiator's top is above the pump. Air collects at the highest point of the loop, so the pump mustn't be there.</div>}
                      </>
                    )}
                  </>
                )}
                {key === 'gpu' && c && mounts.length > 1 && (
                  <>
                    <label htmlFor="gm">Mounting</label>
                    <select id="gm" value={mount} onChange={(e) => onGpuMount(e.target.value as GpuMountKind)}>
                      {mounts.map((m) => {
                        const spec = gpuMountSpec(c, m);
                        return (
                          <option key={m} value={m}>
                            {GPU_MOUNT_LABEL[m]}{spec ? (spec.riser ? ' · riser included' : ' · riser kit sold separately') : ''}
                          </option>
                        );
                      })}
                    </select>
                  </>
                )}
                {key === 'gpu' && c && kits.length > 0 && (
                  <>
                    <label htmlFor="gk">Bracket</label>
                    <select id="gk" value={kit?.id ?? CABLE_ONLY} onChange={(e) => onGpuKit(e.target.value)}>
                      <option value={CABLE_ONLY}>Riser cable only</option>
                      {kits.map((k) => (
                        <option key={k.id} value={k.id}>{k.brand}, {k.colour.toLowerCase()}: {k.name}</option>
                      ))}
                    </select>
                    {kit && <div className="hint"><a href={kit.makerUrl} target="_blank" rel="noreferrer">See it at {kit.brand}</a>. Sold separately, not in the price total.</div>}
                  </>
                )}
                {key === 'gpu' && c && mounts.length === 1 && mount !== 'flat' && <div className="hint">{GPU_MOUNT_LABEL[mount]}, the only way this case takes a card{gpuMountSpec(c, mount)?.riser ? ' (riser included)' : ''}</div>}
                {key === 'cool' && cool?.type === 'AIO' && !c && <div className="hint">Choose a case to pick a radiator position.</div>}
                </>
              ),
              change: () => onChoose(key),
              remove: () => onRemove(key),
              more: key === 'stor' && state.extra.length < 7 && <button onClick={onAddDrive}>Add another drive</button>,
            })}
            {key === 'stor' && state.extra.map((d, i) => (
              <Fragment key={`${d.slug}-${i}`}>{row(`extra-${i}`, 'Extra drive', d, { remove: () => { setOpenRow(null); onRemoveDrive(i); } })}</Fragment>
            ))}
          </Fragment>
        );
      })}
      {c && (
        <li className="prow">
          <button className="prow-head" onClick={onEditFans}>
            <span className="prow-plus" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2" /><path d="M12 10c-1-4 1-7 4-6s1 5-3 7M14 12c4-1 7 1 6 4s-5 1-7-3M12 14c1 4-1 7-4 6s-1-5 3-7M10 12c-4 1-7-1-6-4s5-1 7 3" /></svg></span>
            <span className="prow-name">
              <small>Fan layout</small>
              <b>{fans} fan{fans === 1 ? '' : 's'} installed</b>
              {otherLines.map((l) => (
                <small key={l.slug}>
                  {l.fans} × {fanName(l.slug)} ({l.zones.map(zoneName).join(', ')}){l.perPack > 1 ? ` · ${l.packs} pack${l.packs > 1 ? 's' : ''} of ${l.perPack}` : ''}{l.spare > 0 ? ` · ${l.spare} spare` : ''}
                </small>
              ))}
              {bill.plain.fans > 0 && (otherLines.length > 0 || state.parts.fan) && <small>{bill.plain.fans} plain fan{bill.plain.fans > 1 ? 's' : ''} with no model picked (sample price)</small>}
              {freeCount > 0 && <small>{freeCount} in the box, not charged</small>}
              {caseFanLine && caseFanLine.fans > 0 && <small>{caseFanLine.fans} priced under Case Fans</small>}
            </span>
            <span className="prow-price">{layoutCents > 0 && fans > 0 ? <b>{formatPrice(layoutCents)}</b> : <span className="edit">Edit fans</span>}</span>
          </button>
        </li>
      )}
      {state.parts.psu && (
        <li className="prow">
          <button className="prow-head" onClick={onEditCables}>
            <span className="prow-plus" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 7c6 0 6 10 16 10M4 11c5 0 5 10 16 10M4 3c7 0 7 10 16 10" /></svg></span>
            <span className="prow-name">
              <small>Power cables</small>
              <b>{lit.lines.length ? `${lit.lines.length} lit cable${lit.lines.length > 1 ? 's' : ''}` : 'Plain cables'}</b>
              {lit.lines.map((l) => <small key={l.cable}>{l.strimer.brand} {l.strimer.name}</small>)}
            </span>
            <span className="prow-price store">{lit.cents > 0 ? <><b>{formatPrice(lit.cents)}</b><SourceTag source="store" /></> : <span className="edit">Add lights</span>}</span>
          </button>
        </li>
      )}
    </ul>
  );
}


/** How many fans of the Case Fans pick are installed, and how many boxes that takes. */
function PackNote({ line }: { line: { fans: number; perPack: number; packs: number; spare: number } }) {
  if (line.perPack === 1 && line.packs <= 1 && line.fans <= 1) return null;
  return (
    <div className="hint">
      {line.fans} fan{line.fans === 1 ? '' : 's'} installed
      {line.perPack > 1 ? ` · ${line.packs} pack${line.packs > 1 ? 's' : ''} of ${line.perPack}` : ` · ${line.packs} to buy`}
      {line.spare > 0 ? ` · ${line.spare} spare: add ${line.spare === 1 ? 'it' : 'them'} in the fan editor` : ''}
    </div>
  );
}

/** "Buy at <store>" for the cheapest offer that has a link, and the maker's page. */
function PartLinks({ part }: { part: PartDto }) {
  const store = part.best?.url && /^https:\/\//.test(part.best.url) && !isPgrid(part.best) ? part.best : null;
  const maker = part.makerUrl && /^https:\/\//.test(part.makerUrl) ? part.makerUrl : null;
  const amazon = amazonUrl(part);
  if (!store && !maker && !amazon) return null;
  return (
    <div className="plinks">
      {store && (
        <a className="buy" href={store.url!} target="_blank" rel="noopener noreferrer sponsored">
          Buy at {store.retailer} ↗
        </a>
      )}
      {amazon && (
        <a href={amazon} target="_blank" rel="noopener noreferrer sponsored">
          Check price on Amazon ↗
        </a>
      )}
      {maker && (
        <a href={maker} target="_blank" rel="noopener noreferrer">
          View product ↗
        </a>
      )}
    </div>
  );
}
