# Guide for AI coding assistants

Read this file first, before anything else in the repo. Keep it open as your map.

## What the site is

Pick Me Mate (pickmemate.com), a private PC part builder for Australia. People pick parts, the site checks that they fit together, shows the
build in a to-scale flat plan and a 3D view, and compares prices. Cases not in the catalogue can be added from
photos (Google Gemini reads them). An optional "AI photo" button turns the 3D view into a realistic picture
(Cloudflare Workers AI).

Stack: TypeScript everywhere. React + Vite for the web app, Fastify + PostgreSQL for the API, three.js for 3D,
Vitest for tests. npm workspaces, Node 20 or newer.

## Where things live

| What | Where |
| --- | --- |
| Parts catalogue (all ~860 parts) | `packages/shared/data/parts.json` |
| Sample prices | `packages/shared/data/prices.csv` |
| Field rules per part type | `docs/CATALOGUE.md` (read before adding parts) |
| Part types and spec fields | `packages/shared/src/types.ts` |
| Compatibility checks | `packages/shared/src/compat.ts` (tests: `compat.test.ts`) |
| Fit tab (verdict, then problems, things to check, before you buy, good to know) | `apps/web/src/components/Compat.tsx`, also on `/summary`; note titles and groups come from `buildNoteList` in `compat.ts` |
| Power use estimate | `packages/shared/src/power.ts`, `apps/web/src/components/PowerUse.tsx` |
| CPU cooler airflow (flat plan, 3D, sentence) | `apps/web/src/lib/coolerFlow.ts`, `renderSvg.ts`, `scene3d.ts` |
| Fans and radiator mounts | `packages/shared/src/fans.ts`, `radiator.test.ts` |
| Fans tab (fan pictures to choose from, light picker, fan costs) | `apps/web/src/components/FanEditor.tsx`, with `FanChooser.tsx`, `FanLights.tsx` and `FanCosts.tsx`; the bill is `fanBill` in `packages/shared/src/fans.ts`, priced in `apps/web/src/lib/fanCatalog.ts` |
| Cables tab (Strimers: lit extension cables for the power cables, their lights, clips and cost) | `apps/web/src/components/CableEditor.tsx`; the list, which plug goes where and the bill in `packages/shared/src/strimers.ts`; drawn by `strimer()` in `apps/web/src/lib/cables.ts` with `strimerLight.ts`; tests `strimers.test.ts` (both places); sources and guesses in `docs/STRIMERS.md` |
| Catalogue tests (duplicates, sizes) | `packages/shared/src/catalog.test.ts` |
| Main builder page | `apps/web/src/Builder.tsx`, state in `apps/web/src/store.ts` |
| Builder layout (3D view always on screen; Parts, Fans, Fit and Power tabs in a panel beside it, or along the bottom on phones) | `apps/web/src/Builder.tsx`, `components/PanelTabs.tsx`, `components/PartsList.tsx` (one row per part, opens on tap), `components/Preview.tsx` with `fill`; "Layout" part of `styles.css` |
| What each colour means | tokens at the top of `apps/web/src/styles.css`: orange only for things you can press, green fits or store price, blue Pgrid price, dashed grey sample price, amber needs a look, solid red doesn't fit |
| Flat plan drawing | `apps/web/src/lib/renderSvg.ts`, `components/Preview.tsx` |
| 3D view | `apps/web/src/lib/scene3d.ts` (scene), `components/Viewer3D.tsx`, `lib/fanModel.ts`, `lib/gpuPlace.ts` |
| One part on its own in 3D (part pages) | `apps/web/src/components/PartViewer3D.tsx` (view), `lib/partModel.ts` (fits the part to an invisible bench in `scene3d.ts` and keeps only the part, so both views always match), `lib/looseParts.ts` (bare CPUs and drives), `lib/stage3d.ts` (renderer and lights shared with the build view); test `partModel.test.ts` |
| Keeping the 3D view smooth | `apps/web/src/lib/batch3d.ts` (joins a finished model's look-alike pieces, run by both viewers, never by the builders), `createPace` in `stage3d.ts` (softer picture while turning on slow devices), shadows drawn once per model in `ground()`; test `batch3d.test.ts` |
| Soft shade in corners and between parts | `apps/web/src/lib/occlude3d.ts` (a small 3D grid of where the parts are, made once per model by `batch3d.ts` and read in the materials' shader); studio, lights and backdrop in `stage3d.ts`; test `occlude3d.test.ts` |
| 3D overlap and fit tests | `apps/web/src/lib/scene3d.test.ts` (no part through another), `fit3d.test.ts` (parts inside the case, radiator in every position; known problems listed in it) |
| Airflow in the 3D view (streams through the case, blue to orange) | `apps/web/src/lib/airflow.ts` (paths and drawing), scene data gathered at the end of `buildPcModel` in `scene3d.ts`; test `airflow.test.ts` |
| AIO radiators (rails, tanks, channels, fins, screws) and the woven tube sleeve | `apps/web/src/lib/radiator.ts`; sources in `docs/AIO_LOOKS.md` |
| AIO tube routing (tubes find their way round parts) | `apps/web/src/lib/tubeRoute.ts`, used by `addTubes` in `scene3d.ts`; `settleTube` gives them their loose curve; tests `tubeRoute.test.ts` and `tubes.test.ts` |
| Popular fans drawn in their own look (Lian Li, TRYX, Formula V, be quiet!: frame, blades, hub, RGB) | `apps/web/src/lib/fanStyles.ts` (models), `fanMeasured.ts` (fans built from measured pictures: ARCTIC, be quiet!, Phanteks, Corsair, Thermalright, Lian Li Wireless), `fanMarks.ts` (names on hubs), `fanKit.ts` (shared pieces), `fanLookList.ts` (which fans), test `fanStyles.test.ts`; sources and limits in `docs/FAN_LOOKS.md` |
| Motherboards drawn from their own measurements, wearing the maker's photo (covers, socket, slots, plugs, headers, rear ports) | `apps/web/src/lib/moboTraced.ts` (model), `moboDetail.ts` (plugs, pins, rear ports, heatsink fins, underside), `moboLight.ts` (what glows), `moboLayout.ts` and `moboLayouts.json` (measurements), `boardPhotos.ts`, photos in `apps/web/public/boards/` (`rear/`: the ports from behind), importers `tools/boards/layouts.py`, `photos.py` and `ports.py`, test `moboTraced.test.ts`; boards without a layout fall back to `moboStyles.ts`. Sources, guesses and how to add one: `docs/MOBO_LOOKS.md` |
| Power supplies drawn as real units (fan grille, vent and AC socket, cable sockets, label; SHIFT side sockets, Crystal window, EDGE L-shape, ROG lights) | `apps/web/src/lib/psuMeasured.ts` (designs), `psuKit.ts` (casing, grilles, sockets), `psuInside.ts` (parts behind the grilles), `psuStyles.ts` (plain fallback), `psuLookList.ts` (which line), test `psuStyles.test.ts`; sources in `docs/PSU_LOOKS.md` |
| Drives drawn as the real ones (part pages) | `apps/web/src/lib/driveLooks.ts` (SATA), `m2Looks.ts` and `m2LookList.ts` (M.2), shared tools in `looseKit.ts` and `labelKit.ts`, test `partModel.test.ts`; sources in `docs/DRIVE_LOOKS.md` |
| Processors drawn as the real ones (part pages) | `apps/web/src/lib/cpuLooks.ts` (one body per socket, plus the printing), test `partModel.test.ts`; sources in `docs/CPU_LOOKS.md` |
| Memory drawn in its line's own look (heatspreader outline, finish, light bar) | `apps/web/src/lib/ramStyles.ts` (models), `ramDesigns.ts` (each line's shape and print), `ramLetters.ts` (lettering), `ramLookList.ts` (which line), test `ramStyles.test.ts`; sources and limits in `docs/RAM_LOOKS.md` |
| Graphics cards drawn in their line's own look (shroud, fans, fins, lights, backplate, power plugs, bracket) | `apps/web/src/lib/gpuStyles.ts` (models), `gpuShrouds.ts` (each line's front), `gpuShapes.ts` (shape helpers), `gpuFans.ts` (each line's fan blades), `gpuBadges.ts` (fan logos), `gpuBacks.ts` (backplates and top-edge names), `gpuTops.ts` (shape of the top edge), `gpuLookList.ts` (which line, what each look has), test `gpuStyles.test.ts`; sources and limits in `docs/GPU_LOOKS.md` |
| Upright graphics cards: riser cables, and brackets with a riser cable sold separately | `packages/shared/src/gpuKits.ts` (the kits, and which cases take them), `apps/web/src/lib/gpuKitModels.ts` (their models), `riser.ts` (cables, plug and slot, and which case comes with which cable), placed in `scene3d.ts`, test `riser.test.ts`; sources and guesses in `docs/GPU_KITS.md` |
| Cases drawn in their own look (all sides and the inside, measured from the maker's photos) | `apps/web/src/lib/caseStyles.ts` (models), `caseKit.ts` and `caseParts.ts` (building blocks), `caseLookList.ts` (which cases), test `caseStyles.test.ts`; sources and guesses in `docs/CASE_LOOKS.md` |
| Motherboard standoffs, screws, tie points and small cut-outs on the tray | `apps/web/src/lib/boardHoles.ts` (standard hole places), `caseDetails.ts` (measured case by case), drawn by `tray()` in `caseParts.ts`, test `caseDetails.test.ts` |
| Inside of every other case (fan mounts, tray, shroud, power supply bay) | `apps/web/src/lib/caseInside.ts`, called from `plainCase` in `scene3d.ts`; test `caseInside.test.ts` |
| Maker CAD models (real fan models etc.) | `apps/web/public/models/`, `apps/web/src/lib/cadList.ts` (which parts have one), `cadModels.ts` (loader); converter in `tools/cad/`; sources and licences in `docs/CAD_MODELS.md` |
| AIO pump screens | `apps/web/src/lib/pumpScreen.ts`, `packages/shared/src/pump.ts` |
| Popular screen AIOs drawn in their own pump-head look (TRYX HOLO / Panorama / Stage, Thermaltake, Thermalright, Lian Li, NZXT Kraken: block, curved or flat screen, lights, colour) | `apps/web/src/lib/pumpStyles.ts` (models), `pumpLookList.ts` (which coolers, colours), test `pumpStyles.test.ts`; sources and limits in `docs/AIO_LOOKS.md` |
| Air coolers drawn from measurements of the makers' drawings and pictures (fins, pipes, covers, clips, own fans) | `apps/web/src/lib/coolerMeasured.ts` (designs and builder), `coolerLookList.ts` (which coolers, which finish, Noctua fan models), test `coolerMeasured.test.ts`; sources and guesses in `docs/COOLER_LOOKS.md` |
| AIO pumps without a screen, drawn from measurements of the maker's pictures | `apps/web/src/lib/pumpMeasured.ts` (models), `pumpLookList.ts` (which coolers), `fanMarks.ts` (logos), test `pumpMeasured.test.ts`; sources and guesses in `docs/AIO_LOOKS.md` |
| Case from photos | `apps/api/src/caseVision.ts`, `apps/api/src/routes/cases.ts`, `apps/web/src/components/AddCaseDialog.tsx`, `packages/shared/src/caseTemplate.ts`; docs in `docs/CASE_UPLOADS.md` |
| AI photo (hidden for now: `apps/web/src/lib/features.ts`) | `apps/api/src/routes/render.ts`; docs in `docs/AI_RENDER.md` |
| Build gallery and shared build pages | `apps/api/src/routes/gallery.ts` (share, likes, cover picture), `buildPrice.ts`, `migrations/0008_build_gallery.sql`; `apps/web/src/Gallery.tsx`, `BuildPage.tsx`, `components/ShareDialog.tsx`; tests in `apps/api/test/gallery.test.ts` |
| Achievements and levels | the list, points, levels and rules in `packages/shared/src/achievements.ts` (used by the browser and the server); `apps/api/src/achievements.ts` (awards), `routes/achievements.ts`, `migrations/0013_achievements.sql`; `apps/web/src/lib/achievements.ts` (progress in the browser, moved to the account on login), `Achievements.tsx` at `/achievements`, `components/AchievementNews.tsx`, `LevelChip.tsx`, `LevelFan.tsx`; tests `achievements.test.ts` in each. No points for spending more or for reviews |
| My builds page (`/my-builds`: saved builds with a picture of each one's 3D model) | `apps/web/src/MyBuilds.tsx`; `lib/buildShot.ts` draws the pictures one at a time in the browser, `lib/buildPictures.ts` keeps them there (forgotten on log out and after a site update); `lib/sceneOf.ts` and `lib/sceneStart.ts` are shared with the builder's views; test `lib/sceneOf.test.ts` |
| Part reviews (star ratings on part pages) | `apps/api/src/routes/reviews.ts`, `migrations/0009_part_reviews.sql`; `apps/web/src/components/PartReviews.tsx`; tests in `apps/api/test/reviews.test.ts` |
| Products pages (browse by category) | `apps/web/src/Products.tsx`, category names and addresses in `apps/web/src/lib/productCats.ts`; "Add to build" goes to the builder as `?add=<slug>`, and `lib/draft.ts` keeps the build on screen while visitors look at other pages |
| Build kept between visits, and the build summary (Build button) | `apps/web/src/lib/draft.ts` (in-tab copy plus a copy in `localStorage` under `pmm-draft`, restored by `Builder.tsx` on `/`), `apps/web/src/Summary.tsx` at `/summary`, parts table shared with the build page in `components/BuildParts.tsx` |
| Sign-up, log-in and usernames | `apps/api/src/routes/auth.ts`, `migrations/0010_usernames.sql`; pages `apps/web/src/Account.tsx` (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`), forms in `components/AuthForms.tsx`, pop-up `components/AuthDialog.tsx`; tests in `apps/api/test/api.test.ts` (use `signUp()` from `test/helpers.ts` to register in tests) |
| Account settings (change username, email, password) | page `apps/web/src/Settings.tsx` at `/account`; routes `PATCH /api/auth/account`, `POST /api/auth/change-password`, `POST /api/auth/change-email` in `apps/api/src/routes/auth.ts`; tests in `apps/api/test/account.test.ts` |
| Profile picture, and the top right corner (picture, name, level, menu) | upload in `apps/web/src/Settings.tsx`, `PUT` and `GET /api/auth/photo` in `apps/api/src/routes/auth.ts`, `migrations/0014_profile_photos.sql`; corner in `components/Profile.tsx`, used by `SiteHeader.tsx` and `Builder.tsx`. The picture is only served to its owner |
| Email verification and password resets | `apps/api/src/mail.ts` (Resend), `verified.ts` (who may post publicly), `migrations/0011_email_verification.sql`; tests in `apps/api/test/email.test.ts`; set-up in `docs/EMAIL.md` |
| Terms of Service, Code of Conduct, Privacy Policy and Picture credits pages | `apps/web/src/Legal.tsx` at `/terms`, `/conduct`, `/privacy`, `/credits` (the Open Icecat notice there is a licence condition, see `docs/PICTURES.md`); set `VITE_CONTACT_EMAIL` to show a contact address on them |
| API server and routes | `apps/api/src/app.ts`, `apps/api/src/routes/` |
| Password lock for the private site | `apps/api/src/siteGate.ts` |
| Prices and retailer feeds | `apps/api/src/prices.ts`, `apps/api/src/ingest/`; `docs/PRICES.md` |
| Price history chart on part pages | `packages/shared/src/priceHistory.ts` (daily lowest price), `GET /api/parts/:slug/history?days=` in `apps/api/src/routes/parts.ts`, `apps/web/src/components/PriceHistory.tsx` |
| Price history page (Pgrid's 90-day prices for every Pgrid-priced part) | `apps/web/src/PriceHistoryPage.tsx` at `/price-history`; data in `packages/shared/data/pgrid-history.csv`, read by `packages/shared/src/pgridHistory.ts` (tests: `pgridHistory.test.ts`); `GET /api/price-history` in `apps/api/src/routes/parts.ts` |
| Daily Pgrid update (prices and price history, once a day) | `apps/api/src/pgrid.ts` (started in `server.ts`), `migrations/0012_pgrid_snapshots.sql`, `.github/workflows/daily-prices.yml` (wakes the sleeping free server); tests in `apps/api/test/pgrid.test.ts`; docs in `docs/PRICES.md` |
| Part pictures and part pages | `apps/api/src/images.ts` (Open Icecat), `makerImages.ts` (maker pages), `apps/web/public/parts/`, `components/PartImage.tsx`, `components/PartDetails.tsx`; docs in `docs/PICTURES.md` |
| Hosting | `render.yaml`, `deploy/`, `docs/PREVIEW_HOSTING.md` |
| Claude Code helper agents (3D, screenshots, review, tests) | `.claude/agents/`; when to use each in `docs/CLAUDE_AGENTS.md` |

## Saving context (you have a small window)

- **Never open `parts.json` whole.** It is over 500 KB. Search it for a slug or name (for example
  `case-lian-li-lancool-216`) and read only the lines around the match. Copy the shape of a similar part.
- `scene3d.ts`, `compat.ts` and `admin.ts` are long. Search for the function you need and read that part only.
- Don't read `package-lock.json`, `node_modules/` or `dist/`.

## Run it and test it

```bash
npm install
npm run dev:memory        # API on port 3001, in-memory database, no setup needed
npm run dev:web           # second terminal, then open http://localhost:5173
npm test                  # every test in every workspace
npm run typecheck         # TypeScript errors
```

Run one test file from the repo root, for example:

```bash
npx vitest run packages/shared/src/catalog.test.ts
cd apps/web && npx vitest run src/lib/scene3d.test.ts    # 3D overlap test, takes about 30 s
```

Before saying a change is done, `npm test` and `npm run typecheck` must both pass. Never delete, skip or weaken
a test to make it pass. Fix the code or the data instead.

## Adding or changing parts

1. Read `docs/CATALOGUE.md` for the fields each part type needs.
2. Use real, current products only. Take every size from the maker's own spec page and put that page in
   `makerUrl`. If a number is not published, leave the optional field out. Never guess a size.
3. Search `parts.json` for the name and maker part number first. **No duplicates:** RGB or factory overclock
   versions of the same product are one entry, with the others listed in its `notes` ("Also sold as ...").
   **Colours are separate items**, because they are sold as separate products: each colour gets its own entry
   (name ending in the colour, slug with the colour added), listed in `COLOUR_ITEMS` in
   `packages/shared/src/colourItems.ts`. Only add colours the maker actually sells. The first colour keeps the old
   slug so saved builds and prices still find it.
4. The `slug` is the category plus the name in lowercase with dashes, for example `gpu-...`, and must be unique.
5. Run the catalogue test and the 3D overlap test (commands above), then `npm test`.

## Standing rules

- **The site stays private.** Don't remove or weaken the `SITE_PASSWORD` lock in `siteGate.ts`, the
  search-engine blocking, or `render.yaml`'s private setup. Don't add public links, analytics or sharing.
- **Secrets never go into git.** Keys live only in `.env` (which git ignores) or in Render's settings. That covers
  `GEMINI_API_KEY`, `CF_AI_TOKEN`, `RESEND_API_KEY`, `JWT_SECRET`, `ADMIN_API_KEY`, database passwords and `SITE_PASSWORD`. Never
  write a real key into code, tests, docs or `.env.example`. If you see one in a file, stop and tell the user.
- **Work on a branch and open a pull request.** Never commit straight to `main`. Every merge to `main` redeploys
  the live private site.

  ```bash
  git checkout main && git pull
  git checkout -b fix/short-description
  # make the change, run the tests
  git add -A && git commit -m "Say what changed"
  git push -u origin fix/short-description
  ```

  Then open the pull request on GitHub and describe what changed and how it was tested.
- Keep changes small and focused on what the user asked. Ask the user before big rewrites, new dependencies, or
  anything that changes how the 3D view or compatibility checks work across all parts.
