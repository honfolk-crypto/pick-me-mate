import { CATEGORIES, type BuildNote, type Category, type Problem } from '@pcbuilder/shared';

interface Props {
  problems: Problem[];
  /** Things that work but need doing, or cost speed. */
  warnings?: Problem[];
  notes: BuildNote[];
  partCount: number;
  watts: number | null;
  psuWatts: number | null;
  /** Parts already chosen, so the buttons say Change or Add. */
  chosen?: Partial<Record<Category, unknown>>;
  /** Open the picker for a part. */
  onChoose?: (c: Category) => void;
}

/** "CPU Cooler" -> "CPU cooler": lower case except acronyms, to sit mid-sentence. */
const label = (c: Category) =>
  (CATEGORIES.find((x) => x.key === c)?.label ?? c).split(' ').map((w) => (w === w.toUpperCase() ? w : w.toLowerCase())).join(' ');

/** "Case and video card": which parts a problem is about, as its title. */
function partsTitle(cats: Category[]): string {
  const names = cats.map(label);
  const text = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0] ?? '';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

type Choose = Pick<Props, 'chosen' | 'onChoose'>;

function Actions({ categories, chosen, onChoose }: Choose & { categories: Category[] }) {
  if (!onChoose || !categories.length) return null;
  return (
    <div className="fit-acts">
      {categories.map((c) => (
        <button key={c} onClick={() => onChoose(c)}>
          {chosen?.[c] ? 'Change' : 'Add'} {label(c)}
        </button>
      ))}
    </div>
  );
}

function Item({ p, tone, ...choose }: Choose & { p: Problem; tone: 'bad' | 'warn' }) {
  return (
    <li className={`fit-item ${tone}`}>
      <h4>{p.title ?? partsTitle(p.categories)}</h4>
      <p>{p.message}.</p>
      {p.fix && <p className="fix"><b>{tone === 'bad' ? 'How to fix' : 'What to do'}:</b> {p.fix}.</p>}
      <Actions categories={p.categories} {...choose} />
    </li>
  );
}

/** One answer first: does it fit, and is there anything to look at? */
function Verdict({ problems, warnings }: { problems: number; warnings: number }) {
  const tone = problems ? 'bad' : 'ok';
  const check = `${warnings} thing${warnings === 1 ? '' : 's'} to check`;
  return (
    <div className={`fit-verdict ${tone}`}>
      <span className="ic" aria-hidden="true">{problems ? '✕' : '✓'}</span>
      <div>
        <b>{problems ? `${problems} problem${problems === 1 ? '' : 's'} to fix` : 'Everything fits'}</b>
        <span>{problems ? `These parts won’t work together${warnings ? `. Also ${check}` : ''}` : warnings ? check : 'No problems found'}</span>
      </div>
    </div>
  );
}

export function Compat({ problems, warnings = [], notes, partCount, watts, psuWatts, chosen, onChoose }: Props) {
  const choose = { chosen, onChoose };
  const todo = notes.filter((n) => n.todo);
  const facts = notes.filter((n) => !n.todo);
  return (
    <div className="card fit">
      <h2>Compatibility</h2>
      {problems.length > 0 || partCount >= 2 ? (
        <Verdict problems={problems.length} warnings={warnings.length} />
      ) : (
        <div className="hint">Add a few parts and they will be checked against each other.</div>
      )}
      {problems.length > 0 && (
        <section>
          <h3>Doesn’t fit</h3>
          <ul>{problems.map((p) => <Item key={p.message} p={p} tone="bad" {...choose} />)}</ul>
        </section>
      )}
      {warnings.length > 0 && (
        <section>
          <h3>Works, but check this</h3>
          <ul>{warnings.map((p) => <Item key={p.message} p={p} tone="warn" {...choose} />)}</ul>
        </section>
      )}
      {todo.length > 0 && (
        <section>
          <h3>Before you buy</h3>
          <ul>
            {todo.map((n) => (
              <li key={n.text} className="fit-item">
                <h4>{n.title}</h4>
                <p>{n.text}.</p>
                <Actions categories={n.categories ?? []} {...choose} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {(facts.length > 0 || watts != null) && (
        <section>
          <h3>Good to know</h3>
          <dl className="fit-facts">
            {watts != null && (
              <div>
                <dt>Estimated power</dt>
                <dd>About {watts} W{psuWatts ? ` of your ${psuWatts} W power supply` : ''}</dd>
              </div>
            )}
            {facts.map((n) => <div key={n.text}><dt>{n.title}</dt><dd>{n.text}</dd></div>)}
          </dl>
        </section>
      )}
    </div>
  );
}
