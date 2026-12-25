import { formatPrice, type Offer, type PartDto } from '@pcbuilder/shared';
import { useEffect, useState } from 'react';
import { api, type RetailerInfo } from '../api';
import { daysAgo, isPgrid, sourceOf, type Source } from '../format';

/**
 * Prices shown in the build's parts list: each part's price cell says where its price comes from, and its stores fold
 * out underneath. Pgrid is a price-tracking site, not a store, so its prices are "Pgrid lowest".
 */


const OLD_AFTER_DAYS = 3;
const stockText = (o: Offer) => (o.stock === 'out' ? 'Out of stock' : o.stock === 'in' ? 'In stock' : 'Stock not stated');
const ageText = (d: number) => (d === 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`);

const SOURCE_TAG: Record<Source, string> = { store: 'Store price', pgrid: 'Pgrid lowest', sample: 'Sample price', none: 'No price' };
export function SourceTag({ source }: { source: Source }) {
  return <span className={`pc-tag ${source}`}>{SOURCE_TAG[source]}</span>;
}

/** A part's price in its row of the parts list: the price, and a tag for where it's from. */
export function RowPrice({ part, prefix }: { part: PartDto; prefix?: string }) {
  const source = sourceOf(part);
  const cents = part.best?.priceCents ?? part.samplePriceCents;
  return (
    <span className={`prow-price ${source}`}>
      {cents != null && <b>{prefix ?? ''}{source === 'sample' ? '~' : ''}{cents === 0 ? 'Free' : formatPrice(cents)}</b>}
      <SourceTag source={source} />
    </span>
  );
}

/** Which store (or Pgrid) a part's price came from, and how old it is. */
export function PriceFrom({ part }: { part: PartDto }) {
  if (!part.best) return null;
  const age = daysAgo(part.best.checkedAt);
  return (
    <div className="hint">
      Price from {part.best.retailer}, {age > OLD_AFTER_DAYS ? <span className="pc-old">checked {ageText(age)}, so it may be out of date</span> : <>checked {ageText(age)}</>}
    </div>
  );
}

/** Every store's price for one part, cheapest first, loaded when opened. */
export function StorePrices({ part }: { part: PartDto }) {
  const [offers, setOffers] = useState<Offer[] | 'error' | null>(null);
  useEffect(() => {
    let alive = true;
    api.part(part.slug).then((r) => alive && setOffers(r.offers), () => alive && setOffers('error'));
    return () => { alive = false; };
  }, [part.slug]);
  if (offers === null) return <div className="hint">Loading prices…</div>;
  if (offers === 'error' || offers.length === 0) return <div className="hint">Couldn't load the store prices. Try again later.</div>;
  const best = offers.find((o) => o.stock !== 'out') ?? offers[0];
  const newest = offers.reduce((m, o) => (o.checkedAt > m ? o.checkedAt : m), '');
  const age = daysAgo(newest);
  return (
    <div className="pc-more">
      <ul className="pc-stores">
        {offers.map((o) => (
          <li key={o.retailerSlug ?? o.retailer} className={o === best ? 'best' : o.stock === 'out' ? 'out' : ''}>
            <span className="st">
              {isPgrid(o) ? <>Pgrid lowest <span className="hint">({o.url ? <a href={o.url} target="_blank" rel="noopener noreferrer">Pgrid</a> : 'Pgrid'} is a price tracker, not a store)</span></>
                : o.url ? <a href={o.url} target="_blank" rel="noopener noreferrer sponsored">{o.retailer}</a> : o.retailer}
            </span>
            <span className="pr">{formatPrice(o.priceCents)}</span>
            <span className="sub">
              <span className={o.stock === 'out' ? 'bad' : o.stock === 'in' ? 'ok' : ''}>{stockText(o)}</span>
              {isPgrid(o) ? (o.note ? ` · ${o.note}` : '') : <>{o.stock === 'out' && o.note ? ` (${o.note})` : ''} · {o.shippingCents != null ? `${formatPrice(o.shippingCents)} delivery` : 'delivery not stated'}</>}
            </span>
          </li>
        ))}
      </ul>
      <div className="hint small">
        Checked {ageText(age)}{age > OLD_AFTER_DAYS && <span className="pc-old"> · may be out of date</span>}. Always confirm the price at the store.
      </div>
    </div>
  );
}

/** Under the parts list: how many prices are real, and what the price tags mean. */
export function PriceKey({ parts }: { parts: PartDto[] }) {
  const [retailers, setRetailers] = useState<RetailerInfo[]>([]);
  useEffect(() => {
    api.retailers().then((r) => setRetailers(r.retailers), () => {});
  }, []);
  if (!parts.length) return null;
  const real = parts.filter((p) => p.best).length;
  const stores = retailers.filter((r) => r.offerCount > 0 && !isPgrid({ retailer: r.name, retailerSlug: r.slug })).map((r) => r.name);
  return (
    <div className="pc-key">
      <p><b>{real} of {parts.length}</b> parts have real prices{parts.length > real && <>; the other {parts.length - real} use sample prices for now</>}.</p>
      <details>
      <summary>What the price labels mean</summary>
      <p className="hint">
        <SourceTag source="store" /> a named store's price. <SourceTag source="pgrid" /> the cheapest price at any Australian store in the last 24 hours, from Pgrid, a price tracker that doesn't say which store. <SourceTag source="sample" /> a rough guide until a store price comes in.
        {stores.length > 0 && <> Stores with prices so far: {stores.join(', ')}.</>} Prices are in AUD and may have changed since they were checked.
      </p>
      </details>
    </div>
  );
}
