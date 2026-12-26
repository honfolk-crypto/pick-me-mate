import { withCurrentParts, type PartDto } from '@pcbuilder/shared';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, type SavedBuild } from './api';
import { dollars } from './components/BuildParts';
import { MineTabs } from './components/MineTabs';
import { PartImage } from './components/PartImage';
import { ShareDialog } from './components/ShareDialog';
import { SiteHeader } from './components/SiteHeader';
import { buildPicture, forgetOldPictures, forgetPicture } from './lib/buildPictures';
import { getCategory } from './lib/catalog';
import { loadBuildParts } from './lib/loadBuild';
import { sceneOf } from './lib/sceneOf';
import { buildTotal, totalCaveat } from './lib/total';
import { initialState, reducer, type BuilderState } from './store';

/** The builds saved to your account, each with a picture of its 3D model. Sends logged-out visitors to log in first. */
export function MyBuilds() {
  const navigate = useNavigate();
  const [builds, setBuilds] = useState<SavedBuild[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sharing, setSharing] = useState<SavedBuild | null>(null);

  useEffect(() => {
    document.title = 'My builds · Pick Me Mate';
    void forgetOldPictures();
    return () => { document.title = 'Pick Me Mate'; };
  }, []);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const { user } = await api.me();
        if (!live) return;
        if (!user) return navigate('/login?next=%2Fmy-builds', { replace: true });
        const r = await api.myBuilds();
        if (live) setBuilds(r.builds);
      } catch (e) {
        if (live) setError(e instanceof Error ? e.message : 'Could not load your builds');
      }
    })();
    return () => { live = false; };
  }, [navigate]);

  const remove = async (b: SavedBuild) => {
    if (!window.confirm(`Delete "${b.name}"? Its share link will stop working.`)) return;
    try {
      setError(null);
      await api.deleteBuild(b.slug);
      void forgetPicture(b.slug);
      setBuilds((all) => all && all.filter((x) => x.slug !== b.slug));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not delete that build');
    }
  };

  return (
    <>
      <SiteHeader />
      <main className="page gallery">
        <MineTabs />
        <section className="gallery-head">
          <h2 className="hero-title">My builds</h2>
          <p className="hero-sub">Every build you've saved, in 3D. Open one to turn it around or change it.</p>
        </section>
        {error && <div className="chk bad" role="alert">{error}</div>}
        {!builds && !error && <div className="gallery-grid" aria-busy="true">{Array.from({ length: 3 }, (_, i) => <div key={i} className="gcard skeleton" />)}</div>}
        {builds?.length === 0 && (
          <div className="card empty">
            <b>No saved builds yet.</b>
            <p className="hint">Press <i>Save</i> in the builder while logged in and your build shows up here.</p>
            <Link className="btn pri" to="/">Start a build</Link>
          </div>
        )}
        {!!builds?.length && (
          <>
            <p className="hint count">{builds.length} build{builds.length === 1 ? '' : 's'}</p>
            <div className="gallery-grid">
              {builds.map((b) => <MyBuildCard key={b.slug} b={b} onShare={() => setSharing(b)} onDelete={() => void remove(b)} />)}
            </div>
          </>
        )}
      </main>
      {sharing && <ShareDialog build={sharing} onClose={() => setSharing(null)} onShared={(n) => setBuilds((all) => all && all.map((x) => (x.slug === n.slug ? n : x)))} />}
    </>
  );
}

interface Loaded { state: BuilderState; fans: Map<string, PartDto> }

function MyBuildCard({ b, onShare, onDelete }: { b: SavedBuild; onShare: () => void; onDelete: () => void }) {
  const [got, setGot] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const [pic, setPic] = useState<string | null>(null);
  const [noPic, setNoPic] = useState(false);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const data = withCurrentParts(b.data);
        const [{ parts, extra }, fans] = await Promise.all([loadBuildParts(data), getCategory('fan')]);
        const state = reducer(initialState, { type: 'load', parts, extra, radPos: data.radPos, radTubes: data.radTubes, gpuMount: data.gpuMount, gpuKit: data.gpuKit, fans: data.fans, lcd: data.lcd, strimers: data.strimers });
        if (live) setGot({ state, fans: new Map(fans.map((p) => [p.slug, p])) });
      } catch {
        if (live) setFailed(true);
      }
    })();
    return () => { live = false; };
  }, [b.data]);

  // Pictures are drawn as their cards come near the screen, so a long list doesn't draw them all at once.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setNear(!!e?.isIntersecting), { rootMargin: '200px' });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);

  const p = got?.state.parts;
  const hasCase = !!p?.case;
  useEffect(() => {
    if (!got || !hasCase || !near || pic || noPic) return;
    let live = true;
    buildPicture(b, sceneOf(got.state, got.fans), () => live).then(
      (blob) => live && blob && setPic(URL.createObjectURL(blob)),
      () => live && setNoPic(true),
    );
    return () => { live = false; };
  }, [b, got, hasCase, near, pic, noPic]);
  useEffect(() => () => { if (pic) URL.revokeObjectURL(pic); }, [pic]);

  const total = got ? buildTotal(got.state, got.fans) : null;
  const drawing = !failed && !noPic && !pic && (!got || hasCase);
  return (
    <article className="gcard mine" ref={box}>
      <Link className="gcover" to={`/b/${b.slug}`} aria-label={`Open ${b.name}`} aria-busy={drawing}>
        {pic ? (
          <img src={pic} alt={`3D view of ${b.name}`} />
        ) : drawing ? (
          <span className="gwait skeleton">Drawing your build…</span>
        ) : p?.case ? (
          <PartImage part={p.case} size={150} />
        ) : (
          <span className="gwait">{failed ? "Couldn't load this build's parts" : 'No case picked yet, so there is nothing to draw'}</span>
        )}
      </Link>
      <div className="gbody">
        <Link className="gname" to={`/b/${b.slug}`}>{b.name}</Link>
        <span className="hint small">Updated {new Date(b.updatedAt).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
        {p && (
          <ul className="gparts">
            {p.cpu && <li><span>CPU</span>{p.cpu.name}</li>}
            {p.gpu && <li><span>GPU</span>{p.gpu.name}</li>}
            {p.case && <li><span>Case</span>{p.case.name}</li>}
          </ul>
        )}
        {total && total.cents > 0 && <div className="gtotal"><b>{dollars(total.cents)}</b> <span className="hint small">{totalCaveat(total.sources)}{total.unpriced > 0 && ` · ${total.unpriced} part${total.unpriced > 1 ? 's' : ''} without a price`}</span></div>}
        {b.share.public && <div className="hint small"><Link to={`/builds/${b.slug}`}>In the gallery</Link> · ♥ {b.share.likes} · 👁 {b.share.views}</div>}
        <div className="row gacts">
          <Link className="btn pri" to={`/b/${b.slug}`}>Open</Link>
          <button onClick={onShare}>{b.share.public ? 'Edit listing' : 'Share'}</button>
          <button onClick={onDelete}>Delete</button>
        </div>
      </div>
    </article>
  );
}
