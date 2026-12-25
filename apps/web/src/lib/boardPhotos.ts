/**
 * The makers' straight-on board photos shown on the measured motherboards in 3D (public/boards/, straightened, 4 to 7
 * pixels per mm with 8 mm to spare on every side), and for most boards one of the rear ports (public/boards/rear/).
 * Loaded like the CAD models (cadModels.ts): the 3D view stays synchronous, draws plain colours until a photo is
 * there, and is built again when it is.
 */
import { boardPhotoFor, moboLayoutFor } from './moboLayout';

type Slugged = { slug: string } | null | undefined;
const loaded = new Map<string, HTMLImageElement>();
const pending = new Map<string, Promise<HTMLImageElement | null>>();

export function boardPhoto(m: Slugged): HTMLImageElement | null {
  const f = boardPhotoFor(m);
  return f ? (loaded.get(f) ?? null) : null;
}
/** The board's rear ports seen from behind, once its photo has been loaded; null for boards without that picture. */
export function rearPhoto(m: Slugged): HTMLImageElement | null {
  const f = boardPhotoFor(m);
  return f && moboLayoutFor(m)?.rear ? (loaded.get(`rear/${f}`) ?? null) : null;
}
export function needsBoardPhoto(m: Slugged): boolean {
  const f = boardPhotoFor(m);
  return !!f && !loaded.has(f);
}
/** Load a board's photos (once). Resolves to null when it has none or it failed; the plain colours are kept then. */
export function loadBoardPhoto(m: Slugged): Promise<HTMLImageElement | null> {
  const f = boardPhotoFor(m);
  if (!f) return Promise.resolve(null);
  // Both together, so the board isn't built a second time for the rear one. Drawn without that when it fails.
  return Promise.all([load(f), moboLayoutFor(m)?.rear ? load(`rear/${f}`) : null]).then(([top]) => top);
}
function load(f: string): Promise<HTMLImageElement | null> {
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
