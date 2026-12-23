/**
 * The makers' straight-on board photos shown on the measured motherboards in 3D (public/boards/, straightened, 4
 * pixels per mm with 8 mm to spare on every side). Loaded like the CAD models (cadModels.ts): the 3D view stays
 * synchronous, draws plain colours until a photo is there, and is built again when it is.
 */
import { boardPhotoFor } from './moboLayout';

type Slugged = { slug: string } | null | undefined;
const loaded = new Map<string, HTMLImageElement>();
const pending = new Map<string, Promise<HTMLImageElement | null>>();

export function boardPhoto(m: Slugged): HTMLImageElement | null {
  const f = boardPhotoFor(m);
  return f ? (loaded.get(f) ?? null) : null;
}
export function needsBoardPhoto(m: Slugged): boolean {
  const f = boardPhotoFor(m);
  return !!f && !loaded.has(f);
}
/** Load a board's photo (once). Resolves to null when it has none or it failed; the plain colours are kept then. */
export function loadBoardPhoto(m: Slugged): Promise<HTMLImageElement | null> {
  const f = boardPhotoFor(m);
  if (!f) return Promise.resolve(null);
  const have = loaded.get(f);
  if (have) return Promise.resolve(have);
  let p = pending.get(f);
  if (!p) {
    const img = new Image();
    img.src = `${import.meta.env?.BASE_URL ?? '/'}boards/${f}.webp`;
    p = img
      .decode()
      .then(() => (loaded.set(f, img), img))
      .catch(() => null)
      .finally(() => pending.delete(f));
    pending.set(f, p);
  }
  return p;
}
