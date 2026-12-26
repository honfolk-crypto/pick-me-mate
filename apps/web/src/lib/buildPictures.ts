/**
 * The pictures of saved builds, kept in this browser so each is drawn only once. A picture is drawn again after its build
 * is saved again, and after every site update, since parts and models may have changed.
 */
import type { SavedBuild } from '../api';
import type { SceneInput } from './renderSvg';

/** Set when the site is built (vite.config.ts). */
declare const __BUILT__: string;

const PREFIX = 'pmm-build-pictures-';
const NAME = PREFIX + __BUILT__;
const address = (slug: string) => `/build-pictures/${slug}`;

/** The browser's store, or null where it isn't allowed (private windows, no https). */
async function store(): Promise<Cache | null> {
  try {
    return await caches.open(NAME);
  } catch {
    return null;
  }
}

/** Forget the pictures an older version of the site drew, or all of them. */
async function forget(all: boolean) {
  try {
    for (const k of await caches.keys()) if (k.startsWith(PREFIX) && (all || k !== NAME)) await caches.delete(k);
  } catch {
    /* No store, nothing kept. */
  }
}

/** On logging out: saved builds are private, so their pictures don't stay behind on a shared computer. */
export const forgetPictures = () => forget(true);
export const forgetOldPictures = () => forget(false);
export const forgetPicture = async (slug: string) => {
  await (await store())?.delete(address(slug), { ignoreSearch: true }).catch(() => false);
};

/** The build's picture: the kept one, else drawn now. Null when it is no longer wanted by the time its turn comes. */
export async function buildPicture(b: Pick<SavedBuild, 'slug' | 'updatedAt'>, scene: SceneInput, wanted: () => boolean): Promise<Blob | null> {
  const key = `${address(b.slug)}?v=${encodeURIComponent(b.updatedAt)}`;
  const kept = await store();
  const hit = await kept?.match(key).catch(() => undefined);
  if (hit) return hit.blob();
  // three.js is large, so it is only fetched when there is something to draw.
  const { shootBuild } = await import('./buildShot');
  const pic = await shootBuild(scene, wanted);
  if (pic && wanted() && kept) {
    try {
      await kept.delete(key, { ignoreSearch: true });
      await kept.put(key, new Response(pic, { headers: { 'content-type': pic.type } }));
    } catch {
      /* Storage full: it is drawn again next time. */
    }
  }
  return pic;
}
