import { formatPrice, type PartDto } from '@pcbuilder/shared';
import type { PricedFanBill } from '../lib/fanCatalog';
import { partName, priceOf, sourceOf } from '../format';
import { Money } from './Money';
import { PartImage } from './PartImage';
import { SourceTag } from './PriceCompare';

interface Props {
  bill: PricedFanBill;
  /** Fans installed, included ones too. */
  installed: number;
  part: (slug: string) => PartDto | null;
  zoneName: (id: string) => string;
}

const fansWord = (n: number) => `${n} fan${n === 1 ? '' : 's'}`;

/** What the fans cost: a line for each kind, then a total that stays in sight while the list above is scrolled. */
export function FanCosts({ bill, installed, part, zoneName }: Props) {
  const lines = bill.lines.filter((l) => l.packs > 0);
  const from = [bill.freeFrom.case && 'case', bill.freeFrom.cooler && 'cooler'].filter(Boolean).join(' and ');
  const priced = lines.map((l) => ({ l, p: part(l.slug) })).map(({ l, p }) => ({ l, p, price: p ? priceOf(p) : null }));
  // Fans whose price isn't known, so the total can say what it leaves out.
  const missing = priced.filter((x) => !x.price).reduce((t, x) => t + (x.l.fans || x.l.perPack), 0);
  const sample = bill.plain.cents > 0 || priced.some((x) => x.p && x.price && sourceOf(x.p) === 'sample');
  const toBuy = lines.length > 0 || bill.plain.fans > 0;
  return (
    <>
      <div className="fe-costs">
        <h4>What the fans cost</h4>
        <ul>
          {bill.free > 0 && (
            <li>
              <PartImage part={{ category: 'fan', name: 'Included fans' }} size={40} />
              <span className="fe-cost-name"><b>Come with your {from}</b><small>{fansWord(bill.free)}</small></span>
              <span className="fe-cost-price"><b className="ok">Included</b></span>
            </li>
          )}
          {priced.map(({ l, p, price }) => (
            <li key={l.slug}>
              <PartImage key={l.slug} part={p ?? { category: 'fan', name: l.slug }} size={40} />
              <span className="fe-cost-name">
                <b>{p ? `${p.brand} ${partName(p)}` : l.slug}</b>
                <small>
                  {l.fans ? `${fansWord(l.fans)}: ${l.zones.map(zoneName).join(', ')}` : 'Not fitted yet'}
                  {l.perPack > 1 && ` · ${l.packs} pack${l.packs > 1 ? 's' : ''} of ${l.perPack}`}
                  {l.spare > 0 && ` · ${l.spare} spare`}
                </small>
                {price && l.packs > 1 && <small>{l.packs} × {formatPrice(price.cents)}</small>}
              </span>
              <span className="fe-cost-price">
                {price && <b>{sourceOf(p!) === 'sample' ? '~' : ''}{formatPrice(price.cents * l.packs)}</b>}
                {price ? <SourceTag source={sourceOf(p!)} /> : <span className="pc-tag none">No price yet</span>}
              </span>
            </li>
          ))}
          {bill.plain.fans > 0 && (
            <li>
              <PartImage part={{ category: 'fan', name: 'Plain fan' }} size={40} />
              <span className="fe-cost-name"><b>Plain fans</b><small>{fansWord(bill.plain.fans)}, no model picked</small></span>
              <span className="fe-cost-price"><b>~{formatPrice(bill.plain.cents)}</b><SourceTag source="sample" /></span>
            </li>
          )}
          {!installed && !toBuy && <li className="hint">No fans fitted yet.</li>}
        </ul>
      </div>
      <div className="fe-total" role="status">
        <span>
          <b>{fansWord(installed)}</b>
          <small>{bill.free > 0 ? `${bill.free} included` : ''}{bill.free > 0 && missing > 0 ? ' · ' : ''}{missing > 0 ? `${missing} not priced yet${bill.cents > 0 ? ', left out' : ''}` : ''}</small>
        </span>
        <span className="fe-total-sum">
          {bill.cents > 0 ? <b>{sample ? '~' : '+'}<Money cents={bill.cents} /></b> : <b>{missing > 0 ? 'No price yet' : toBuy ? 'Free' : 'Nothing extra'}</b>}
          {bill.cents > 0 && <small>{sample ? 'extra, includes sample prices' : 'extra for fans'}</small>}
        </span>
      </div>
    </>
  );
}
