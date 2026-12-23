# Case looks

Twenty cases are drawn in their own look in the 3D view: front, top, bottom, both sides, back and inside, in every colour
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
| `lancool-iii` | Lian Li Lancool III | [Product page](https://lian-li.com/product/lancool-iii/), manual and Lian Li's CAD file | Hole size of the fine mesh |
| `lancool-217` | Lian Li Lancool 217 | [Product page](https://lian-li.com/product/lancool-217/), manual and Lian Li's CAD file | Hole size of the fine mesh |
| `o11-vision-compact` | Lian Li O11 Vision Compact | [Product page](https://lian-li.com/product/o11-vision-compact/), manual and Lian Li's CAD file | Hole size of the fine mesh |
| `a3-matx` | Lian Li A3-mATX | [Product page](https://lian-li.com/product/a3-matx/), manual and Lian Li's CAD file | Hole size of the fine mesh |
| `h9-flow` | NZXT H9 Flow (2025) | [Product page](https://nzxt.com/en-intl/products/h9-flow) and manual | Underside |
| `h7-flow` | NZXT H7 Flow (2024) | [Product page](https://nzxt.com/en-intl/products/h7-flow) and manual | Underside |
| `y60` | HYTE Y60 | [Product page](https://hyte.com/store/y60), manual and [Tom's Hardware review](https://www.tomshardware.com/reviews/hyte-y60) | Hole size of the fine mesh |
| `north-xl` | Fractal Design North XL | [Product page](https://www.fractal-design.com/products/cases/north/north-xl/) and user guide | Underside |
| `nv5-mkii` | Phanteks NV5 MkII | [Product page](https://phanteks.com/product/nv5-mk2-black/) and manual | Underside, hole size of the mesh |
| `ap201` | ASUS Prime AP201 | [Product page](https://www.asus.com/motherboards-components/cases/prime/asus-prime-ap201-microatx-case/) and TweakTown review photos | Inside of the glass version |

## Cases without a look of their own

`caseInside.ts` gives every other case (and cases added from photos) an inside from its catalogue sizes: a tray with cable
holes, the wall, roof or deck each fan row is screwed to, a hollow power supply shroud or an upright bay behind the tray,
and a rear panel with real openings. The holes and brackets are typical, not measured; fans, tray, shroud and power supply
sit where the catalogue puts them. `caseInside.test.ts` checks that no fan hangs in the air and the power supply has a place.

A perforated top has a dust filter drawn under it (`dustFilter` in `scene3d.ts`), and the top stays on from every angle.

## Best guesses

- Undersides marked above are plain panels with the feet and filters the maker's text mentions.
- Where the shroud ends to leave room for a front radiator (`sx`) is estimated on the cases that have one. On the 4000D
  the opening is drawn long enough for a thick radiator's tubes.
- The motherboard's rear ports are a generic set, not each board's own.
- The Lancool 207's 30 mm front fans are drawn 25 mm thick, and the mesh-side fan brackets of the North and North XL aren't drawn.
- The NV5 MkII's depth behind the tray (`tz`) is worked out from Phanteks' own limits for the CPU cooler, side radiator and
  graphics card, because no photo shows it.
- The A3-mATX's top fans and radiator sit 111 mm from the far side. Its roof opening is centred at 107.5 mm (CAD), with slots to
  slide them further from the board; owners report a 38 mm thick Liquid Freezer III 360 fits there, which takes that slide.
- The power supplies hung behind the front of the A3-mATX and AP201 have several heights to choose from. They are drawn just
  below the top fans or radiator.

## Measured fields

These cases also carry measured positions in `parts.json` (`ft`, `sh`, `sx`, `rx`, `tz`, `psu.at` / `psu.dn`, and `cz` / `turn` /
`at` on fan positions; see `CaseSpecs` in `packages/shared/src/types.ts`). `ft` marks a case as measured inside, which turns on three
stricter checks in `compat.ts`: a front radiator shortens the longest card, a card in the slot must leave room for a
bottom radiator, and a tall card standing on a riser must stay clear of a wide air cooler.

## Adding a case

Measure it first and note where each number came from. Add its slug to `caseLookList.ts`, a style to `caseStyles.ts`, and
its fields to `parts.json` for every colour. Then run `caseStyles`, `fit3d`, `scene3d` and `tubes` tests and compare each
side with the maker's photos.
