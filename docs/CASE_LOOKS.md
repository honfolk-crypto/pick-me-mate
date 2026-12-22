# Case looks

Ten cases are drawn in their own look in the 3D view: front, top, bottom, both sides, back and inside, in every colour
we list. Models are in `apps/web/src/lib/caseStyles.ts`, built with `caseKit.ts` (plates with real cut-outs, perforated
sheets at their real hole spacing) and `caseParts.ts` (rear panel, tray, feet, ports, glass). `caseLookList.ts` says
which case uses which look; the test is `caseStyles.test.ts`. Every other case is still drawn from its general `look`.

Measurements were read off the makers' own straight-on photos, manuals and drawings, scaled by each case's published
size. We measured from those files and drew our own models: the photos and CAD files have no reuse licence, so they are
not in this repository or on the site.

| Look | Case | Sources | Not confirmed |
| --- | --- | --- | --- |
| `lancool-216` | Lian Li Lancool 216 | [Product page](https://lian-li.com/product/lancool-216/) and manual | Outside of the right panel, underside |
| `4000d-airflow` | Corsair 4000D Airflow | [Product page](https://www.corsair.com/us/en/p/pc-cases/cc-9011200-ww/4000d-airflow-tempered-glass-mid-tower-atx-case-black-cc-9011200-ww) and quick start guide | Back (from the guide's drawings) and underside |
| `h5-flow` | NZXT H5 Flow (2024) | [Product page](https://nzxt.com/en-intl/products/h5-flow) and manual | Underside, cable holes in the shroud |
| `h6-flow` | NZXT H6 Flow | [Product page](https://nzxt.com/en-intl/products/h6-flow) and manual | Underside, hole spacing on the angled panel |
| `north` | Fractal Design North | [Product page](https://www.fractal-design.com/products/cases/north/north/) and manuals | Underside |
| `o11-evo` | Lian Li O11 Dynamic EVO | [Product page](https://lian-li.com/product/o11-dynamic-evo/) and Lian Li's CAD file | Hole spacing of the fine mesh |
| `y70` | HYTE Y70 | [Store page](https://hyte.com/store/y70/cs-hyte-y70-tm) | Underside |
| `nr200p` | Cooler Master NR200P | [Product page](https://www.coolermaster.com/en-global/products/masterbox-nr200p/) | Whether the stripe on the top is solid steel |
| `lancool-207` | Lian Li Lancool 207 | [Product page](https://lian-li.com/product/lancool-207/) and Lian Li's CAD file | Hole size of the fine mesh |
| `xt-pro-ultra` | Phanteks XT Pro Ultra | [Product page](https://phanteks.com/product/xt-pro-ultra/) and manual | Underside, hole size of the mesh |

## Best guesses

- Undersides marked above are plain panels with the feet and filters the maker's text mentions.
- Where the shroud ends to leave room for a front radiator (`sx`) is estimated on the cases that have one. On the 4000D
  the opening is drawn long enough for a thick radiator's tubes.
- The motherboard's rear ports are a generic set, not each board's own.
- The Lancool 207's 30 mm front fans are drawn 25 mm thick, and the North's mesh-side fan bracket isn't drawn.

## Measured fields

These cases also carry measured positions in `parts.json` (`ft`, `sh`, `sx`, `rx`, `tz`, and `cz` / `turn` on fan
positions; see `CaseSpecs` in `packages/shared/src/types.ts`). `ft` marks a case as measured inside, which turns on three
stricter checks in `compat.ts`: a front radiator shortens the longest card, a card in the slot must leave room for a
bottom radiator, and a tall card standing on a riser must stay clear of a wide air cooler.

## Adding a case

Measure it first and note where each number came from. Add its slug to `caseLookList.ts`, a style to `caseStyles.ts`, and
its fields to `parts.json` for every colour. Then run `caseStyles`, `fit3d`, `scene3d` and `tubes` tests and compare each
side with the maker's photos.
