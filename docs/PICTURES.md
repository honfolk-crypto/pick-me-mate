# Part pictures

Each part can have a picture. Parts without one show a simple drawn icon, so the site never looks broken.

## Getting pictures automatically from Open Icecat

[Open Icecat](https://icecat.biz) is a free catalogue of product data and pictures that brands approve for shops and
comparison sites to use. The site can look each part up there and download its picture.

1. **Make a free account** at [icecat.biz/register](https://icecat.biz/register) and choose the free
   **Open Icecat** plan. Your user name is all the site needs.
2. **Give each part its maker part number.** Icecat finds products by brand plus the maker's part number (MPN), or by
   barcode. Add it to the part in [`packages/shared/data/parts.json`](../packages/shared/data/parts.json), next to
   `"brand"`:

   ```json
   "brand": "AMD",
   "mpn": "100-100001084WOF",
   ```

   Store product pages list it as "Manufacturer part number", "MPN", "Model" or "Part #". You can use the barcode
   instead with `"gtin": "0730143316361"`. Part numbers also help match store price feeds to the right part later.
3. **Run the lookup:**

   ```bash
   npm run images -- --user YOUR_ICECAT_NAME
   ```

   It downloads each picture it finds into `apps/web/public/parts/icecat/` and adds an `"image"` line to the part in
   `parts.json`. It lists the parts it couldn't find. Restart the site to see the pictures, then commit the new files
   so they're saved.

Useful extras:

- Only some parts: `npm run images -- --user NAME cpu-amd-ryzen-7-9800x3d stor-samsung-990-pro-2tb`
- Fetch again and replace pictures you already have: add `--force`
- Put `ICECAT_USERNAME=YOUR_NAME` in a `.env` file to skip `--user`.

**What Icecat covers:** only brands that sponsor Open Icecat are free. Many big brands take part, but some PC brands
may not, and those parts will be listed as not found. You can add their pictures by hand (below).

**Rules to follow** (from the [Open Icecat licence](https://iceclog.com/open-content-license/) version 1.4 and its
[fair use policy](https://iceclog.com/open-icecat-fair-use-policy/), read 26 December 2026). This is a summary, not legal advice.

- Keep the notice, the "as is" line, the licence link and the note of what we changed on the Picture credits page
  (`Credits` in `apps/web/src/Legal.tsx`, at `/credits`), and keep that page linked from the site footer and from the
  credit under each picture. The licence doesn't say the credit must be in the footer itself.
- This holds while any picture comes from there: the part pictures in `apps/web/public/parts/icecat/` and most of the
  motherboard photos in `apps/web/public/boards/` (see `docs/MOBO_LOOKS.md`).
- Update the year in the notice, and the note of changes, when pictures are fetched or changed again.
- Don't sell the data itself, and don't download more than a million data-sheets a month.
- Don't use the pictures to train AI models or in anything that generates pictures with AI. Check this before showing
  the AI photo button again: the 3D view it sends wears Open Icecat motherboard photos.

## Second source: the makers' own product pages

```bash
npm run images:maker
```

For parts that still have no picture, this opens the part's `makerUrl` page and saves the product picture the page
advertises for link previews (`og:image`, `twitter:image` or its product data) into `apps/web/public/parts/maker/`.
It says who it is, follows each maker's robots.txt, and skips sites that refuse it. Add part IDs to do only some, or
`--force` to fetch maker pictures again (Icecat pictures are never replaced).

**This is a grey area.** These are the makers' own marketing pictures, but unlike Open Icecat they come with no
written licence. That's why they're kept in their own folder and credited ("Picture: <brand>'s product page") on the
part page. The site is private, which keeps the risk low. To drop them all, delete `apps/web/public/parts/maker/` and
remove the `"image": "/parts/maker/..."` lines from `parts.json`.

Both scripts shrink pictures to at most 600 px and save them as WebP when the optional `sharp` package is installed
(`npm install --no-save sharp`). Without it they keep the original file.

## Hand-picked maker photos (GPUs, boards, RAM, drives, PSUs, monitors)

When neither lookup above finds a picture, a person (or Claude) picks the product photo by hand from the maker's own
product page or the maker's own picture server, never from a shop (one exception: ASRock boards in the 3D view, below). `tools/pictures/part-picks.json` lists one
picture per part (`{ "<slug>": { "url": ..., "page": ... } }`). Write `part-picks.mjs fetch` into
`tools/pictures/request.txt` on a `claude/*` branch and the "Picture tools" workflow downloads them, puts them on white,
shrinks them to 600 px and saves them under `/parts/maker/` (credited as the maker's website, like the others).

- `part-picks.mjs candidates` opens the pages in `part-candidates.json` and saves small previews of every product
  picture on them into `tools/pictures/part-candidates/`, to choose the right one by eye (the right model and colour).
- `part-picks.mjs check-robots` takes away any pick whose picture the maker's robots.txt asks robots not to fetch.

Each picture is checked by eye before it goes in: same model, same colour (a white item gets the white photo). Some
makers only show the card or board next to its retail box (ASRock, MSI, Gigabyte); those are kept, as they are the
maker's own main picture.

**Still without a picture** (the reasons, from the December 2026 check of 1,062 parts; they show the drawn icon rather than a similar model):

- G.Skill RAM (16) and Sapphire cards (22): robots.txt says no (Sapphire's pages open, but its picture server refuses). Crucial RAM and SSDs (20) and Montech cases (11): the
  sites refuse automated visits.
- White cases whose maker now only shows black, or that couldn't be reached: Fractal Meshify 2, Meshify 2 Compact and
  Define 7 (all sizes), Phanteks Eclipse G360A and XT Pro, Lian Li V100 Mini and V100R Mini.
- Super Flower Leadex III white, Patriot Viper Venom, NZXT H9 Flow (2023) black, SilverStone FLP02, ZOTAC RTX 5060
  Twin Edge Plus, be quiet! Pure Rock 2 and Thermalright Frozen Warframe 240 red/black (no maker photo of that exact
  version found, or the site couldn't be reached).

- Nine fans (December 2026): Fractal Design Momentum (8), whose robots.txt asks AI robots to stay away, and the white
  Cooler Master Mobius 120P ARGB, whose own page shows the black fan.
- Six added on 26 December 2026: TOUGHFAN 14 Pro, 14 RGB and EX 140 ARGB (black and white), whose pages show the 120 mm
  version; the white ProArt PF120 3-pack, whose page shows the black one; and the SilverStone IceMyst 360, whose picture
  server refuses scripts.

**Where the hard ones came from:** ZOTAC cards from ZOTAC's own store (zotacstore.com; zotac.com refuses scripts) and SK
hynix P41 from its newsroom. The Intel Arc
B580 Limited Edition was cut by hand out of page 53 of Intel's own B-Series launch briefing PDF, so no picks file can
download it again.

**No Wikipedia or Wikimedia photos.** Use the maker's own photo, or leave the picture out. `catalog.test.ts` checks this.

**Never reuse a photo across sizes or colours.** A 240 mm cooler must not show the 360 mm one. Give each part its own
file named after its slug; `catalog.test.ts` fails if a case, cooler or fan borrows a picture from another colour or
radiator size. It can't see what is in a picture, so still look at each one.

## ASRock boards in the 3D view

**The one place where a picture may be downloaded from a shop.** ASRock's site refuses scripts and Open Icecat only has
its pictures small and at an angle, so 17 boards looked blurry in 3D. Kittin decided on 26 December 2026 to use ASRock's
own product photos of them, as its resellers show them. The rules:

- Only ASRock's own studio photos (straight-on front and rear), never a photo the shop or a reviewer took.
- Only of that exact board. The black Z890 Pro RS WiFi has none, so it keeps its older picture.
- Only from shops whose robots.txt lets us fetch them.
- Only on the 3D boards. Part pictures on the site still never come from a shop.

As with the makers' own websites, there is **no written licence** for these. `tools/boards/asrock-photos.json` lists every
picture and the page it was on. To drop them, go back to the boards' older files in `apps/web/public/boards/` and their
lines in `moboLayouts.json`.

## Hand-picked maker photos (cases, coolers, fans)

Many maker pages refuse robots, advertise no share picture, or use one page for every colour, so the automatic lookup
above can't do them. For those, `tools/pictures/maker-picks.json` lists one picture per part, picked by hand from the
maker's own site or the maker's own image store (for example Corsair's and be quiet!'s own Shopify stores), always
showing that item in its own colour. Never use a shop's or a review site's picture. Items with no official photo in
their colour are listed under `skipped` instead. Write `maker-picks.mjs apply` into `tools/pictures/request.txt` on a
`claude/*` branch and the "Picture tools" workflow downloads them to `apps/web/public/parts/maker/` (600 px WebP) and
sets each part's `image` (add part slugs to do only those). They are credited like the other maker pictures.

## CPU retail box pictures

To match what shops show, CPUs use the maker's retail box picture, one per family and tier (the box is the same for
every CPU in it):

- **AMD:** Ryzen 9000, 9000 X3D, 7000 X3D and 8000G boxes from AMD's own online store (shop-us-en.amd.com); Ryzen
  5000, 5000 X3D, 7000 and Ryzen 5 7000 X3D boxes from the product pictures on amd.com's processor pages.
- **Intel:** box fronts from Intel's newsroom launch pictures (14th gen line-up for 13th and 14th gen i5, i7, i9;
  12th gen line-up for 12th gen i5, i7; the 12th gen i9 box), and Intel's own product badges from its spec pages for
  Core Ultra 5, 7, 9 and Core i3 (the box front is the same design).

`tools/pictures/box-fetch.json` lists every source. Write `cpu-boxes.mjs fetch` into `tools/pictures/request.txt` on a
`claude/*` branch and the "Picture tools" workflow saves them to `tools/pictures/raw/` to cut out and crop. amd.com
doesn't answer GitHub's servers, so its pictures were downloaded from a Claude session with www.amd.com allowed.

Ryzen 5 5500X3D uses its own box picture, and Ryzen 3 8300G, Ryzen 5 8400F and Ryzen 7 8700F use AMD's Ryzen 8000
Series chip picture (all in `part-picks.json`). The Core i9-12900 and 12900F show the 12th gen i9 "Unlocked" box, the
only 12th gen i9 box picture Intel published.

## Part pages

Click a part's picture or name (in the build list or the parts picker) to open its page: the picture and where it came
from, every spec, whether it fits the rest of the build, whether the 3D view has the maker's detailed model, and store
prices. The page's address ends in `?part=<part-id>`, so it can be linked to and the Back button closes it.

## Adding a picture by hand

Put the file in `apps/web/public/parts/`, named after the part ID (for example
`apps/web/public/parts/gpu-nvidia-geforce-rtx-5070-founders-edition.jpg`), and add this to the part in `parts.json`:

```json
"image": "/parts/gpu-nvidia-geforce-rtx-5070-founders-edition.jpg",
```

Only use pictures you have permission for: your own photos, a brand's press or media kit (check its terms), or the
picture links that come in a store's affiliate product feed. Don't copy pictures from store websites.

## Store and maker links

- **"Buy at …"** shows under a part when its cheapest price has a link. Fill in the `url` column in
  [`prices.csv`](PRICES.md) to add one. Store feeds include links automatically.
- **"View product"** (the maker's page) comes from `"makerUrl"` in `parts.json`. Use the maker's product or spec page.
