import { CABLE_IDS, formatPrice, strimerBill, strimerById, strimersFor, type CableId, type Category, type Strimer, type StrimerChoice, type StrimerState } from '@pcbuilder/shared';
import { useState } from 'react';
import type { CablesDrawn } from '../lib/scene3d';
import { cableSockets, type BuilderState } from '../store';
import { FanLights, type FanLight } from './FanLights';
import { Money } from './Money';
import { SourceTag } from './PriceCompare';

interface Props {
  state: BuilderState;
  /** The cables the 3D view shows; null until it has drawn the build. */
  drawn: CablesDrawn | null;
  onStrimers: (s: StrimerState) => void;
  onChoose: (cat: Category) => void;
}

const NAMES: Record<CableId, { tab: string; plug: string }> = {
  board: { tab: 'Motherboard', plug: '24-pin cable' },
  cpu: { tab: 'Processor', plug: '8-pin cable' },
  gpu: { tab: 'Graphics card', plug: 'power cable' },
};
const GPU_PLUG = { '16pin': '16-pin', '2x8': 'two 8-pin', '3x8': 'three 8-pin' } as Record<string, string>;
const day = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });

/** The maker's picture, or a drawn band of lights where no picture of the exact model was found. */
export function StrimerPicture({ strimer, size }: { strimer: Strimer | null; size: number }) {
  const [bad, setBad] = useState(false);
  if (strimer?.image && !bad) return <span className="pimg" style={{ width: size, height: size }}><img src={strimer.image} alt="" loading="lazy" onError={() => setBad(true)} /></span>;
  const n = strimer ? strimer.guides : 6;
  return (
    <span className="pimg none" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 48 48">
        {Array.from({ length: n }, (_, i) => <path key={i} d={`M8 ${24 + (i - (n - 1) / 2) * 2.4}h32`} style={strimer ? { stroke: `hsl(${(i / n) * 320} 90% 55%)` } : undefined} />)}
        <path d={`M8 ${23 - n * 1.2}v${n * 2.4 + 2}M40 ${23 - n * 1.2}v${n * 2.4 + 2}`} />
      </svg>
    </span>
  );
}

function StrimerPrice({ s }: { s: Strimer }) {
  if (!s.price) return <span className="pc-tag none">No price yet</span>;
  return <span className="prow-price store"><b>{formatPrice(s.price.cents)}</b><SourceTag source="store" /></span>;
}

/** The Cables tab: a Strimer for each power cable, with the same light choices as the fans, and what they cost. */
export function CableEditor({ state, drawn, onStrimers, onChoose }: Props) {
  const [cable, setCable] = useState<CableId>('board');
  const [choosing, setChoosing] = useState(false);
  const { psu, mobo, gpu } = state.parts;
  if (!psu || (!mobo && !gpu)) {
    const cat: Category = psu ? 'mobo' : 'psu';
    return (
      <div className="panel-empty">
        <p className="hint">{psu ? 'Choose a motherboard or graphics card for the cables to plug into.' : 'Choose a power supply to see and light up its cables.'}</p>
        <button className="pri" onClick={() => onChoose(cat)}>{psu ? 'Choose a motherboard' : 'Choose a power supply'}</button>
      </div>
    );
  }
  const sockets = cableSockets(state.parts);
  const now = state.strimers[cable];
  const strimer = strimerById(now?.model);
  const list = strimersFor(cable, sockets);
  const bill = strimerBill(state.strimers);
  const lit = CABLE_IDS.filter((id) => state.strimers[id]);
  const name = NAMES[cable];

  const pick = (s: Strimer | null) => {
    if (!s) {
      const { [cable]: _gone, ...rest } = state.strimers;
      return onStrimers(rest);
    }
    // A new one starts with the lights and clips the others have.
    const like: StrimerChoice | undefined = now ?? state.strimers[lit[0]!];
    onStrimers({ ...state.strimers, [cable]: { rgb: like?.rgb ?? 'rainbow', glow: like?.glow ?? '#ffffff', clip: like?.clip ?? 'Black', model: s.id } });
  };
  const change = (patch: Partial<StrimerChoice>, everywhere = false) =>
    onStrimers(Object.fromEntries(lit.map((id) => [id, everywhere || id === cable ? { ...state.strimers[id]!, ...patch } : state.strimers[id]!])));
  /** The same line on every cable that has one, with these lights. */
  const everywhere = () => {
    if (!strimer || !now) return;
    const next: StrimerState = { ...state.strimers };
    for (const id of CABLE_IDS) {
      const same = strimersFor(id, sockets).filter((s) => s.series === strimer.series);
      const s = same.find((x) => x.guides === strimer.guides) ?? same[0];
      if (s && id !== cable) next[id] = { ...now, model: s.id };
    }
    onStrimers(next);
  };
  const others = strimer ? CABLE_IDS.filter((id) => id !== cable && strimersFor(id, sockets).some((s) => s.series === strimer.series)) : [];
  const matched = others.every((id) => strimerById(state.strimers[id]?.model)?.series === strimer?.series);
  const wireless = bill.lines.some((l) => l.strimer.series === 'wireless');
  const why = !list.length
    ? cable === 'gpu'
      ? gpu ? 'This card takes a single 8-pin cable, and Lian Li makes no Strimer for that.' : 'Choose a graphics card to light up its cable.'
      : 'Choose a motherboard to light up this cable.'
    : null;
  const shown = drawn?.[cable];

  return (
    <section className="fan-editor" aria-label="Power cables">
      <div className="fe-head"><h3>Power cables</h3></div>
      <p className="hint ce-intro">Strimers are lit extension cables. They plug between your power supply's cables and your parts, so they work with any power supply.</p>
      <div className="fe-tabs" role="tablist" aria-label="Cables">
        {CABLE_IDS.map((id) => (
          <button key={id} role="tab" aria-selected={id === cable} className={id === cable ? 'on' : ''} onClick={() => { setCable(id); setChoosing(false); }}>
            <b>{NAMES[id].tab}</b>
            <span className="hint">{state.strimers[id] ? 'Strimer' : 'Plain'}</span>
          </button>
        ))}
      </div>
      <div className="fe-body">
        <div className="fe-card">
          <StrimerPicture key={strimer?.id ?? 'plain'} strimer={strimer} size={84} />
          <div className="fe-card-text">
            <small>{name.tab} {name.plug}{cable === 'gpu' && sockets.gpu ? ` (${GPU_PLUG[sockets.gpu]})` : ''}</small>
            <b>{strimer ? `${strimer.brand} ${strimer.name}` : "Your power supply's own cable"}</b>
            {strimer && <small>{strimer.guides} light strips · {strimer.w} mm wide · {strimer.len} mm long</small>}
            <div className="fe-each">{strimer ? <StrimerPrice s={strimer} /> : <b className="ok">Included</b>}</div>
            {strimer?.price && <small><a href={strimer.price.url} target="_blank" rel="noopener noreferrer">{strimer.price.store}</a>, checked {day(strimer.price.checked)}</small>}
          </div>
        </div>
        {why ? (
          <p className="hint">{why}</p>
        ) : (
          <div className="row">
            <button className={choosing ? 'on' : 'pri'} aria-expanded={choosing} aria-controls="cable-chooser" onClick={() => setChoosing(!choosing)}>{choosing ? 'Close the list' : strimer ? 'Change cable' : 'Add a Strimer'}</button>
            {others.length > 0 && !matched && <button onClick={everywhere}>Use this line on every cable</button>}
          </div>
        )}
        {choosing && !why && (
          <div className="fc" id="cable-chooser" role="group" aria-label={`Choose a ${name.tab.toLowerCase()} cable`}>
            <div className="fc-head"><b>Choose a cable</b><button onClick={() => setChoosing(false)}>Done</button></div>
            <div className="fc-grid">
              <button className={`fc-tile${strimer ? '' : ' on'}`} aria-pressed={!strimer} onClick={() => pick(null)}>
                <StrimerPicture strimer={null} size={84} />
                <b>Plain cable</b>
                <small>Comes with your power supply</small>
              </button>
              {list.map((s) => (
                <button key={s.id} className={`fc-tile${s.id === strimer?.id ? ' on' : ''}`} aria-pressed={s.id === strimer?.id} onClick={() => pick(s)}>
                  <StrimerPicture strimer={s} size={84} />
                  <b>{s.name}</b>
                  <small>{s.brand} · {s.guides} light strips</small>
                  <StrimerPrice s={s} />
                </button>
              ))}
            </div>
          </div>
        )}
        {cable === 'gpu' && list.length > 0 && <p className="hint">Check your card's own power socket before you buy: we work it out from the card's chip and power.</p>}
        {strimer && drawn && shown !== 'strimer' && <p className="hint ce-hidden">The 3D view can't show this Strimer in your build: {shown === 'plain' ? 'there is no clear way for a cable this wide past the other parts, so it draws the plain cable' : 'its socket is out of sight, we have no measurements of where it sits, or no cable fits past the other parts'}. Check the room in your case before you buy.</p>}
        {strimer && now && (
          <>
            <FanLights light={now} zone={name.tab} things="cables" many={lit.length > 1} onLight={(l: FanLight, all) => change(l, all)} />
            <div className="fe-line">
              <span className="fe-lab">Clips</span>
              <div className="seg" role="group" aria-label="Clip colour">
                {(['Black', 'White'] as const).map((c) => <button key={c} className={now.clip === c ? 'on' : ''} aria-pressed={now.clip === c} onClick={() => change({ clip: c })}>{c}</button>)}
              </div>
              <span className="hint">Both come in the box</span>
            </div>
          </>
        )}
      </div>
      {bill.lines.length > 0 && (
        <>
          <div className="fe-costs">
            <h4>What the cables cost</h4>
            <ul>
              {bill.lines.map(({ cable: id, strimer: s }) => (
                <li key={id}>
                  <StrimerPicture strimer={s} size={40} />
                  <span className="fe-cost-name"><b>{s.brand} {s.name}</b><small>{NAMES[id].tab}</small></span>
                  <span className="fe-cost-price"><StrimerPrice s={s} /></span>
                </li>
              ))}
            </ul>
            {wireless && state.strimers.board?.model !== 'wireless-24' && <p className="hint">Strimer Wireless cables need Lian Li's wireless controller. It comes with the 24-pin one listed here, or is sold on its own.</p>}
          </div>
          <div className="fe-total" role="status">
            <span><b>{bill.lines.length} Strimer{bill.lines.length > 1 ? 's' : ''}</b><small>{bill.unpriced > 0 ? `${bill.unpriced} not priced yet${bill.cents ? ', left out' : ''}` : ''}</small></span>
            <span className="fe-total-sum">{bill.cents > 0 ? <><b>+<Money cents={bill.cents} /></b><small>extra for cables</small></> : <b>No price yet</b>}</span>
          </div>
        </>
      )}
    </section>
  );
}
