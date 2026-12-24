# Case looks

Eighty-six cases are drawn in their own look in the 3D view: front, top, bottom, both sides, back and inside, in every colour
we list. Models are in `apps/web/src/lib/caseStyles.ts` (the Fractal cases in `caseFractal.ts`, the newer Lian Li ones in `caseLianLi.ts`, most
Phanteks, Montech, be quiet!, Antec and others in
`caseMakers.ts`, DeepCool in `caseDeepCool.ts`, the retro ones in `caseRetro.ts` and `caseFlp02.ts`), built with `caseKit.ts` (plates with real cut-outs, perforated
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
| `y70-touch` | HYTE Y70 Touch Infinite | [Store page and photos](https://hyte.com/store/y70/cs-hyte-y70tti-bb); the Y70 with a 14.9" screen in the corner. Panda and Black Cherry are black inside | Underside, the riser's distance from the board; the screen shows our own example readings |
| `nr200p` | Cooler Master NR200P | [Product page](https://www.coolermaster.com/en-global/products/masterbox-nr200p/) | Whether the stripe on the top is solid steel |
| `lancool-207` | Lian Li Lancool 207 | [Product page](https://lian-li.com/product/lancool-207/) and Lian Li's CAD file | Hole size of the fine mesh |
| `lancool-207-digital` | Lian Li Lancool 207 Digital | The Lancool 207 with the foot of its front, and the screen in it, from Lian Li's CAD file for it ([product page](https://lian-li.com/product/lancool-207-digital/)) | What the screen shows: our own example, not one of Lian Li's themes |
| `xt-pro-ultra` | Phanteks XT Pro Ultra | [Product page](https://phanteks.com/product/xt-pro-ultra/) and manual | Underside, hole size of the mesh |
| `lancool-iii` | Lian Li Lancool III | [Product page](https://lian-li.com/product/lancool-iii/), manual and Lian Li's CAD file | Hole size of the fine mesh |
| `lancool-217` | Lian Li Lancool 217 | [Product page](https://lian-li.com/product/lancool-217/), manual and Lian Li's CAD file | Hole size of the fine mesh |
| `lancool-217-inf` | Lian Li Lancool 217 INF | The Lancool 217 with its own front and roof, from Lian Li's CAD file for it ([product page](https://lian-li.com/product/lancool-217-inf/)) | How many reflections the mirror shows and their spacing; hole size of the fine mesh |
| `o11-vision-compact` | Lian Li O11 Vision Compact | [Product page](https://lian-li.com/product/o11-vision-compact/), manual and Lian Li's CAD file | Hole size of the fine mesh |
| `a3-matx` | Lian Li A3-mATX | [Product page](https://lian-li.com/product/a3-matx/), manual and Lian Li's CAD file | Hole size of the fine mesh |
| `h9-flow` | NZXT H9 Flow (2025) | [Product page](https://nzxt.com/en-intl/products/h9-flow) and manual | Underside |
| `h7-flow` | NZXT H7 Flow (2024) | [Product page](https://nzxt.com/en-intl/products/h7-flow) and manual | Underside |
| `y60` | HYTE Y60 | [Product page](https://hyte.com/store/y60), manual and [Tom's Hardware review](https://www.tomshardware.com/reviews/hyte-y60) | Hole size of the fine mesh |
| `x50`, `x50-air` | HYTE X50 and X50 Air | [Product page](https://hyte.com/store/x50) photos (both sides straight on, front, exploded view) and the drawings in the [manual](https://content.ibuypower.com/hyte/product-page-pdfs/x50-case.pdf). Both side photos put the standoffs in the same place within 1 mm | Depth of the space behind the tray (64 mm, from three readings of 60 to 73); rear panel drawn 12 mm in, it is nearly flush; where the floor fans start; hole pitch of the mesh. The photos only fit HYTE's 485 mm height if it leaves out the 25 mm feet |
| `torrent`, `torrent-rgb` | Fractal Design Torrent (TG and Solid) and Torrent RGB | [Fractal's manual](https://www.fractal-design.com/products/cases/torrent-series/torrent/torrent-rgb-black-tg-light-tint/): the true side and front drawings on its cover (0.22 mm a pixel; the motherboard's holes fit within 0.3 mm), its pages of fan places, and the drawing of the roof with the filling ports; product photos of the back, top and far side. [Fractal's support page](https://support.fractal-design.com/support/solutions/articles/4000175288-torrent) says which versions have glass on both sides | Depths across the case: the tray (36 mm from the far side, from the 32 mm of cable space), the step beside it, the power supply's cover, the fins; how far the bottom fans sit towards the glass (from the slots of their bracket); the grid of the bottom filter. The pocket the back's ports and slots sit in (18 mm deep) is drawn flat. Left out: the graphics card support, the grey and dark tint versions |
| `torrent-compact`, `torrent-compact-rgb` | Fractal Design Torrent Compact (TG, Solid and RGB) | [Fractal's manual](https://assets.fractal-design.com/files/uxzbxy2o/production/32cd4e8883a640107c5b7ebe92188dffd276e8f5.pdf): the vector side and front drawings on its cover (the motherboard's holes fit within 0.3 mm), its pages of fan places, the drawing of the ports, and its slanted drawings of the back and the floor, straightened by the rear fan's holes and the floor's slots (about 1 mm). [KitGuru](https://www.kitguru.net/?p=549280) and [Club386](https://www.club386.com/fractal-design-torrent-compact-chassis-review) photos of the far side, underside and drive tray | Depth of the tray (30 mm from the far side, from the room for a 174 mm cooler); the shapes in the floor's pierced strip; how high the drive tray under the roof sits; the windows in the painted ends of the base. A third 120 mm or two 180 mm fans at the bottom, which only fit without the lower front fan, are not offered |
| `torrent-2`, `torrent-2-ambience` | Fractal Design Torrent 2 | [Product page](https://www.fractal-design.com/products/cases/torrent-series/torrent-2/torrent-2-ambience-pro-rgb-black-tg-light-tint/) photos (front, back, top, both sides, exploded view) and the true side views in the manual: 0.34 mm a pixel for the body, 0.24 for the tray, whose standoffs fit within 0.2 mm | How deep the front fins and the wall behind them sit; hole pitch of the filter; depth of the pressed field. Left out: the included 240/280 mm radiator bracket beside the glass |
| `a4-h2o` | Lian Li A4-H2O | Everything from Lian Li's own [CAD file](https://lian-li.com/product/a4h2o/) (linked on its product page), checked against its photos and manual | The slashes in the slot covers and the lettering on the back (from a photo); how the riser's ribbon folds; the lead from the power socket to the power supply is not drawn; a two-slot card stands against the motherboard's side, not on the longer posts Lian Li's guide shows |
| `h2-flow` | NZXT H2 Flow | The true front, glass-side and far-side drawings in NZXT's [manual](https://cdn-g.nzxt.com/dl/P05-0000048_H2_Flow_Print_Manual_260303_V6-Web.pdf) (0.27 mm a pixel; the motherboard's holes fit within 0.5 mm), its slanted drawing of the back, straightened (the power supply's screws fit within 1 mm), and [product page](https://nzxt.com/products/h2-flow) photos (front, both sides, inside, exploded view) | How deep the tray stands (82.7 mm, worked out from the back's ports opening); the shelf under the top fans; the underside; the graphics card's own power cable is not drawn |
| `h3-flow` | NZXT H3 Flow | [Product page](https://nzxt.com/products/h3-flow) photos (front, back, both sides, top) and the side drawings in the [manual](https://cdn-g.nzxt.com/dl/H3%20Flow_Digital%20Manual_241225_V1.pdf), 0.27 mm a pixel | Holes in the top of the shroud (from a photo at an angle, about 5 mm); size of the front fans' opening and the windows in the roof; how far the strip under the glass leans in |
| `xt-view`, `xt-view-matrix` | Phanteks XT View and XT View Matrix | Product pages ([XT View](https://phanteks.com/?p=16031), [Matrix](https://phanteks.com/product/xt-view-matrix-black/)): straight-on photos of both sides and the front, and angled ones of the back and top. Phanteks lists 588 mm for the Matrix's height; the photos give 500, the XT View's | Vents in the plate over the power supply (from a photo at an angle, about 8 mm); underside; how far the fan panel stands out; letters on the Matrix screen are only an example |
| `frame-4500x` | Corsair FRAME 4500X | [Build guide](https://www.corsair.com/ca/en/explorer/diy-builder/cases/frame-4500x-mid-tower-case/): true drawings of both sides, and photos of the roof, front and base | How deep the roof's fans sit and where along it; the motherboard sits 45 mm in from the far side by the photo of the front, where Corsair lists 34 mm for cables; vents in the shroud and floor; the angle between the roof's ribs (from a photo at an angle, about 5 degrees) |
| `2000d-airflow` | Corsair 2000D RGB AIRFLOW | [Corsair's](https://www.corsair.com/us/en/p/pc-cases/cc-9011246-ww/2000d-rgb-airflow-mini-itx-pc-case-black-cc-9011246-ww) straight-on pictures of all four sides, with and without the panels, scaled by the size and the motherboard's screw places; photos by [overclocking.com](https://en.overclocking.com/review-corsair-2000d-airflow/2/) and [Tom's Hardware](https://www.tomshardware.com/features/corsair-2000d-airflow-pc-case) of the roof, the underside and the card's slots | How far in the parts stand from the left side (read from the roof and underside photos), the steel back's triangles behind its mesh, the underside's colour in white. The two fans or the radiator the maker lists at the back, for a single-slot card only, are in the notes, not a position |
| `cc360` | DeepCool CC360 ARGB | The drawings in [DeepCool's manual](https://www.deepcool.com/download/pdf/CC360_ARGB.pdf), to about 1 mm (their motherboard holes are at the standard spacing), and the straight-on pictures on the product pages | The whole underside, the drive cage's holes, and how far the front's sides are turned back (about 7 mm) |
| `ch270-digital` | DeepCool CH270 Digital | The line drawings in [DeepCool's manual](https://www.deepcool.com/download/pdf/CH270_DIGITAL.pdf) of every side, the roof and the floor, to about 1 mm (their motherboard holes are at the standard spacing); the panels' holes and the white version's inside from the straight-on pictures on the product pages | How far in the steel the power supply hangs on stands (5 mm), the depth of the raised part of the floor, the size of the fine holes on the right side, the power lead's path and the filter under the floor. The top fans are drawn 2.5 mm nearer the glass than measured, to clear the power supply. The readout shows our own example values |
| `ch360-digital` | DeepCool CH360 Digital | The line drawings in [DeepCool's manual](https://www.deepcool.com/download/pdf/CH360_DIGITAL.pdf), to about 0.5 mm (their motherboard holes are at the standard spacing); the glass's border, the fine holes in the side panel's foot and the screen's layout from the straight-on pictures on the product pages | The whole underside, how deep the recesses at the front's sides are (8 mm, from a picture's perspective), and how far the graphics card's prop sticks out. The screen shows our own example temperatures |
| `cg530` | DeepCool CG530 4F | The line drawings in [DeepCool's manual](https://www.deepcool.com/download/pdf/CG530_4F.pdf), to about 0.3 mm (their motherboard holes and power supply screws are at the standard spacing); what stands behind something else from the straight-on pictures on the product pages | How deep the side fans' recess is (56 mm, from two pictures' perspective), how far the drive plate stands behind the tray, and how far the cover over the card slots' screws is stepped |
| `cg580`, `cg580-mesh` | DeepCool CG580 4F V2, CG580 MESH 2F | The drawings in DeepCool's manuals ([4F V2](https://www.deepcool.com/download/pdf/CG580_4F_V2.pdf), [MESH 2F](https://www.deepcool.com/download/pdf/CG580_MESH_2F.pdf)), about 0.5 mm out, whose motherboard holes are at the standard spacing; what stands behind something else from the straight-on pictures on the product pages | How deep the ports and slots are pressed in (11 mm) and the side fans' recess (8.5 mm), the underside, how far the front fans stand in the MESH. The power supply's cover ends 3 mm further back than in the drawing, so that a 360 mm radiator fits beside it |
| `ch160`, `ch160-mesh`, `ch160-plus` | DeepCool CH160, CH160 MESH, CH160 PLUS | CH160 and MESH: the scale drawings in DeepCool's [manual](https://www.deepcool.com/download/pdf/CH160.pdf) and [the MESH's](https://www.deepcool.com/download/pdf/CH160_MESH.pdf), whose motherboard screws and slots are at the standard spacing; colours from the [product pages](https://www.deepcool.com/products/Cases/CH160-Portable-High-Airflow-M-ITX-Case/2024/18115.shtml). PLUS: [DeepCool's](https://www.deepcool.com/products/Cases/CH160-PLUS-Portable-M-ATX-Compact-Case/2025/21475.shtml) straight-on pictures and [manual](https://www.deepcool.com/download/pdf/CH160_PLUS_Series.pdf) | The power supply's fan side (drawn at the front on the CH160, at the back on the PLUS); an SFX unit is drawn turned when a fan or a drive takes the front, which the bracket's screw holes allow but the manual doesn't show; no room for front or top fans with an ATX unit in the CH160 is read off the drawings; depth of the PLUS's roof plate and brackets; how open the fine mesh is |
| `7000d-airflow` | Corsair 7000D AIRFLOW | [Corsair's](https://www.corsair.com/us/en/p/pc-cases/cc-9011218-ww/7000d-airflow-full-tower-atx-pc-case-black-cc-9011218-ww) straight-on pictures of the front, back and both sides, the inside scaled by the motherboard's screw places; [Tom's Hardware's photos](https://www.tomshardware.com/reviews/corsair-7000d-airflow-review) of the right side | Underside, how deep the ports and slots are pressed in (21 mm), how far the roof fans hang below the roof, the frame behind the front fans |
| `9000d` | Corsair 9000D RGB AIRFLOW | [Corsair's](https://www.corsair.com/us/en/p/pc-cases/cc-9011273-ww/9000d-rgb-airflow-super-full-tower-pc-case-cc-9011273-ww) straight-on pictures of the front, back and both sides, the inside scaled by the motherboard's screw places; [Scan's](https://www.scan.co.uk/products/corsair-icue-link-9000d-rgb-airflow-white-full-tower-chassis-w-tempered-glass-window-usb-type-c) larger copies of them | Underside, how far in the power supply's cover and the drive box end (55 mm), where along their rails the fans sit, the holes in the roof, how far the far door's holes reach |
| `frame-5000d` | Corsair FRAME 5000D RS and RS ARGB | [Corsair's guide](https://www.corsair.com/us/en/explorer/diy-builder/cases/corsair-frame-5000d-everything-you-need-to-know/): true drawings of both sides; the slanted ones straightened by the fans' hole spacing (roof, back, power supply cover); product photos | Underside (vent and filter shapes, places across the floor), shape of the fan openings at the front and side, depth of the covers inside (3 mm), how high the drive plates hang behind the tray. Corsair lists four 140 mm fans, though its pictures look like 120 mm ones: drawn as listed |
| `frame-5000d-wood`, `frame-5000d-workstation` | Corsair FRAME 5000D WOOD RS and WORKSTATION | Corsair's straight-on pictures of the front, both sides and the back ([Wood](https://www.corsair.com/us/en/p/pc-cases/cc-9011354-ww/frame-5000d-wood-rs-modular-mid-tower-pc-case-white-oak-cc-9011354-ww), [Workstation](https://www.corsair.com/us/en/p/pc-cases/cc-9011330-ww/frame-5000d-workstation-modular-mid-tower-pc-case-cc-9011330-ww)), on the RS's chassis. The Workstation's back also gave the RS's its fan slots and screws | How deep the wooden slats are, the shades of wood, the Wood's back (taken to be the RS's) |
| `air-5400` | Corsair AIR 5400 RS-R ARGB and LX-R RGB | [Corsair's guide](https://www.corsair.com/uk/en/explorer/diy-builder/cases/air-5400-triple-chamber-mid-tower-case/): true drawings of both sides and the underside, its photo of the front, and slanted drawings straightened by the rear fan's screws and the slots; product photos | Depth of the tray (137 mm from the far side, from the cooler and cable space Corsair lists, so 2 or 3 mm either way), shape of the clear ducts and of the clear wall round the radiator, angle of the brushes and of the pegboard behind the tray, how far down the front fans sit |
| `north-xl` | Fractal Design North XL | [Product page](https://www.fractal-design.com/products/cases/north/north-xl/) and user guide | Underside |
| `nv5-mkii` | Phanteks NV5 MkII | [Product page](https://phanteks.com/product/nv5-mk2-black/) and manual | Underside, hole size of the mesh |
| `ap201` | ASUS Prime AP201 | [Product page](https://www.asus.com/motherboards-components/cases/prime/asus-prime-ap201-microatx-case/) and TweakTown review photos | Inside of the glass version |
| `3000d-airflow` | Corsair 3000D Airflow | [Product page](https://www.corsair.com/ww/en/p/pc-cases/cc-9011251-ww/3000d-tempered-glass-mid-tower-black-cc-9011251-ww) | Underside, where the shroud's top ends at the front |
| `5000d-core` | Corsair 5000D Core Airflow | [Product page](https://www.corsair.com/us/en/p/pc-cases/cc-9011261-ww/5000d-core-airflow-mid-tower-atx-pc-case-black-cc-9011261-ww) and KitGuru's 5000D Airflow review | Back (follows the older 5000D), underside, outline of the right panel's mesh |
| `frame-4000d` | Corsair FRAME 4000D | [Corsair's guide](https://www.corsair.com/ca/en/explorer/diy-builder/cases/frame-4000d-series-everything-you-need-to-know/), KitGuru and Tom's Hardware reviews | Height of the front fans on their rails, size of the top mesh, how far the roof fans sit towards the glass, where the shroud's top ends (read off a review photo) |
| `3500x` | Corsair 3500X ARGB | [Product page](https://corsair.com/us/en/p/pc-cases/cc-9011278-ww/3500x-argb-mid-tower-pc-case-cc-9011278-ww) and KitGuru's review | Outline of the right panel's mesh |
| `2500x` | Corsair 2500X | [Corsair's guide](https://www.corsair.com/explorer/diy-builder/cases/corsair-2500-series-cases-everything-you-need-to-know/), Tom's Hardware and Tech4Gamers on the 2500D | Back and right panel (from the 2500D, same body), underside |
| `o11-evo-xl` | Lian Li O11 Dynamic EVO XL | [Product page](https://lian-li.com/product/o11-dynamic-evo-xl/), manual and Lian Li's CAD file | Which way the drive cages behind the tray sit when shipped |
| `o11-evo-rgb` | Lian Li O11 Dynamic EVO RGB | [Product page](https://lian-li.com/product/o11d-evo-rgb/), manual and Lian Li's CAD file | Outside of the right panel |
| `o11-air-mini` | Lian Li O11 Air Mini | [Product page](https://lian-li.com/product/o11-air-mini/), manual and photos | Back (slots, fan vent and the board's rear edge, from an angled photo) |
| `c5` | Antec C5 ARGB | [Product page](https://antec.com/product/case/c5) and manual | How far the board's rear edge is from the back |
| `c3` | Antec C3 ARGB | The scale drawings in [Antec's manual](https://www.antec.com/documents/product/case-2401012_Antec_C3%20ARGB_Manual-OL.pdf) of the front, both sides and the back, to about 1 mm (their motherboard holes are at the standard spacing); the top, the underside and the white version from the straight-on pictures on the pages for [black](https://www.antec.com/product/case/c3) and [white](https://www.antec.com/product/case/c3-white) | How deep the side fans stand beside the board (9 mm into the tray, so that the 415 mm card Antec allows passes over them), the roof and its slots under the top mesh, the three openings in the power supply cover and the wedge at its end (read off pictures taken at an angle) |
| `c7` | Antec C7 ARGB | The scale drawings in [Antec's manual](https://www.antec.com/documents/product/case-240521_Antec_C7%20ARGB_Manual-OL.pdf) of the top, the back and both sides with the panels off, to about 1 mm (their motherboard holes are at the standard spacing); the front, the underside, the far panel, the roof and the white version from the straight-on pictures on the pages for [black](https://www.antec.com/product/case/c7-argb) and [white](https://www.antec.com/product/case/c7-argb-white) | How far the side fans and the two doors behind the tray stand from the far panel, the holes in the power supply cover (their pitch is the back's) and where its openings are, the screw slots at the roof's near side, the size of the loose plate in the power supply cover (the manual shows it lifted out for a side radiator), how deep the back is pressed in round the ports and slots |
| `a21` | ASUS A21 and A21 Plus, black and white | ASUS's straight-on pictures of the front with and without its mesh, the back and both open sides, on the pages of the [A21](https://www.asus.com/motherboards-components/cases/asus/asus-a21-case/) and the [A21 Plus](https://www.asus.com/motherboards-components/cases/asus/asus-a21-plus-case/) (the motherboard holes set the scale). ASUS's 430 mm height leaves out the feet; with them it is 453 mm by the pictures | How far in the front mesh stands, the roof under the lid's mesh, the floor and its filter, the drive cage's depth |
| `gt302` | ASUS TUF Gaming GT302 ARGB, black and white, glass or mesh side | ASUS's straight-on pictures of the front with and without its grille, the back, both open sides and the roof's fan bracket, on its [product page](https://www.asus.com/motherboards-components/cases/tuf-gaming/tuf-gaming-gt302-argb/) (the motherboard holes set the scale) | How deep the front fans hang, how far in the roof bracket sits, the floor and its filter, the drive cage's depth |
| `hyperion` | ASUS ROG Hyperion GR701, black and white | ASUS's straight-on pictures of the front, the back, the closed doors and both open sides in its [gallery](https://rog.asus.com/cases/rog-hyperion-gr701-model/gallery/) (the motherboard holes set the scale) | How far the triangles and the frame stand before the body, the front fans' depth, the louvres beside the crossing, the filters, the dotted eye on the cover (simplified) |
| `pano130` | MSI MAG PANO 130R PZ, black and white | MSI's straight-on pictures of every side and the open far side, from [LDLC](https://www.ldlc.com/en/product/PB00761575.html) (the motherboard holes set the scale), and MSI's [datasheet](https://storage-asset.msi.com/datasheet/pcc/au/MAG-PANO-130R-PZ.pdf). Its 460 mm of depth counts the thumbscrews | The underside, the steel under the roof, the drive brackets (left off), the shield's dragon (simplified) |
| `p20c`, `p20ce` | Antec P20C (black, white), P20C ARGB and P20CE | Antec's straight-on pictures of every side and both open sides on the [P20C](https://www.antec.com/product/case/p20c), [P20C White](https://www.antec.com/product/case/p20c-white), [P20C ARGB](https://www.antec.com/product/case/p20c-argb) and [P20CE](https://www.antec.com/product/case/p20ce) pages (the motherboard holes set the scale), and [APH Networks' review](https://aphnetworks.com/reviews/antec-p20c/3) for the inside. Antec's 469 mm of depth counts the thumbscrews at the back | The grommets and the open hole in the power supply cover, the slots of the front rails, the drive cage. The arm of the card's holder is left off |
| `ap202` | ASUS Prime AP202 ARGB, black and white | ASUS's straight-on pictures of the front, the back and both sides, open and closed, on its [shop page](https://eshop.asus.com/us/asus-prime-ap202-argb.html) (the motherboard holes set the scale of the tray) | How far in the light band's air slot sits, how far across the roof's slots sit, the floor and its filter, the drive trays' depth |
| `ap303` | ASUS Prime AP303, black and white, mesh or glass side | ASUS's straight-on pictures of both open sides (the motherboard's screws and the standoffs set the scale) and its pictures of the front and back corner on the [mesh](https://www.asus.com/motherboards-components/cases/prime/asus-prime-ap303-mesh-panel/) and [glass](https://www.asus.com/motherboards-components/cases/prime/asus-prime-ap303-tempered-glass-panel/) pages, GeekaWhat's [photos](https://geekawhat.com/asus-prime-ap303-case-review/) of the inside, roof, floor and ports | The back's outer face away from the fan and slots, the underside and its filter (drawn like the AP201's), how far across the roof's slots sit, the shelf the power supply hangs from |
| `pa401` | ASUS ProArt PA401 Wood Edition, black and beige | ASUS's straight-on pictures of every side, with the side panels on and off (their motherboard holes set the scale inside), on the shop pages for [black](https://eshop.asus.com/us/90dc00m0-b38000-proart-pa401-wood-edition-tempered-glass-panel.html) and [beige](https://eshop.asus.com/us/90dc00m7-b38010-proart-pa401-wood-edition-beige-tempered-glass-panel.html) | How the outer fins are turned (from their widths seen from the front and the side), the rails for the top fans, the underside, how the front end of the power supply cover is cut |
| `pa602`, `pa602-wood` | ASUS ProArt PA602 in black, and the Wood Editions in Modern Black and Retro Brown | ASUS's straight-on pictures of every side, with the side panels on and off (their motherboard holes set the scale inside), the drawings and photos in its support pages, and the pages for [black](https://www.asus.com/motherboards-components/cases/proart/proart-pa602/), [Modern Black](https://www.asus.com/motherboards-components/cases/proart/proart-pa602-wood-edition-modern-black-tempered-glass-panel/) and [Retro Brown](https://www.asus.com/motherboards-components/cases/proart/proart-pa602-wood-edition-retro-brown-tempered-glass-panel/) | That the maker's 593 mm includes about 11 mm of catches at the back (the pictures fit a body 582 mm deep), how deep the ports and slots are set in, the rails for the top radiator, how far the cable covers stand out, the front part of the underside, the rings behind the fins, the handles' width |
| `flux` | Antec Flux | The scale drawings in [Antec's manual](https://www.antec.com/documents/product/case-240516_Antec_Flux_Manual_OL.pdf) of both sides, the back and the top, to about 1 mm (their motherboard holes are at the standard spacing); the front's folds, the underside and the white version from the straight-on pictures on the pages for [black](https://www.antec.com/product/case/flux) and [white](https://www.antec.com/product/case/flux-white) | How far the folds stand out of the front mesh (7.5 mm), the steel behind the front and top fans and its screw slots, the holes in the power supply cover, how far the top fans stand from the board, that the plate at the front end of the power supply cover (its joint shows in the manual) comes out for a front radiator |
| `flux-pro` | Antec Flux Pro | Product pages for [black](https://www.antec.com/product/case/flux-pro) and [white](https://www.antec.com/product/case/flux-pro-white), and manual | Order of the small buttons on top, where the shroud ends for a front radiator |
| `h9-2023` | NZXT H9 Flow (2023) | NZXT pictures and manual | How deep the tray sits, underside |
| `h9-elite` | NZXT H9 Elite | The H9 Flow (2023) body, with the Elite's glass roof from NZXT pictures | Same as the H9 Flow (2023) |
| `focus-2` | Fractal Design Focus 2 (glass side) | [Product page](https://www.fractal-design.com/products/cases/focus-series/focus-2/focus-2-black-tg-clear-tint/) | Rear edge of the roof filter, underside |
| `view-270` | Thermaltake View 270 TG ARGB | Scale and exploded drawings in Thermaltake's [manual](https://file.thermaltake.com/file/qig/View_270_TG_ARGB_Manual.pdf), Thermaltake pictures | Depth of the recess the side fans stand in, places across the case (3 mm). The board is drawn 4 mm further forward and 2 mm lower than measured, so a tall cooler clears the rear and roof fans |
| `view-380` | Thermaltake View 380 TG ARGB | [Manual](https://file.thermaltake.com/file/qig/View_380_WS_ARGB_Manual.PDF) (the WS version, same frame), [Funky Kit photos](https://www.funkykit.com/reviews/chassis/thermaltake-view-380-tg-argb-mid-tower-chassis-review/2/) | Underside and its filter, distance of the drive cage from the tray, places of the ports along the roof (read at an angle) |
| `view-390-air`, `view-390-tg` | Thermaltake View 390 Air and View 390 TG | [Air manual](https://file.thermaltake.com/file/qig/View_390_Air_Manual.pdf), [TG manual](https://file.thermaltake.com/file/qig/View_390_TG_Manual.pdf), [Funky Kit photos](https://www.funkykit.com/reviews/thermaltake-view-390-air-mid-tower-chassis-and-6-0-lcd-screen-review/) | Underside, how far the front fan frame stands back, the ports' exact spacing, Future Dusk's shade (from photos). By the drawings a front radiator and the side fans meet in the front corner by about 15 mm, so the Air's radiator is drawn that much nearer the glass. The card holder on the floor is left out, and the Air's Butter Caramel isn't listed |
| `tower-300`, `tower-600`, `tower-250` | Thermaltake The Tower 300, 600 and 250 | The maker's manuals ([300](https://file.thermaltake.com/file/qig/TheTower300_Manual.pdf), [600](https://file.thermaltake.com/file/qig/TheTower600_Manual.pdf), [250](https://file.thermaltake.com/file/qig/The%20Tower%20250_Manual.pdf)), which hold scale drawings of every side and the bare steel, Funky Kit's photos, and shop pictures of each colour for what is painted differently inside | Shades of the colours, read from pictures; the floor underneath; hole sizes of the roof and rear honeycomb; the inside of the 600 in Hydrangea Blue, Mint Strawberry and Butter Caramel, taken from the smaller Towers |
| `ncore-100-air`, `ncore-100-max` | Cooler Master NCORE 100 AIR and MAX | [The maker's build guide](https://cdn.multitronic.fi/media/e/9/mmo_124790432_1760270690_2227_3965844.pdf): every slot of the side panels read from its scale drawing, and the inside from its sections; the maker's pictures; [KitGuru's photos](https://www.kitguru.net/components/cases/james-dawson/cooler-master-ncore-100-max-itx-case-review/) of the MAX open | The slots on the narrow faces (columns read from photos), the inside of the white one, the shelf the graphics card is screwed to; the wide setting is not drawn |
| `tower-100` | Thermaltake The Tower 100 | Straight-on shop pictures of the front, side and back, scaled by the case's size and the board's screw points; [Tom's Hardware's photos](https://www.tomshardware.com/uk/reviews/thermaltake-the-tower-100-review) of it open. The maker's manual is no longer online | Depths inside (2 to 4 mm out), the floor under the filter, the inside of Turquoise and Racing Green (black, like the gold one) |
| `tower-200` | Thermaltake The Tower 200 | [The maker's manual](https://file.thermaltake.com/file/qig/The_Tower_200_Manual.pdf) (scale drawings of the front and sides, closed and open), shop pictures of the open case and the back, the maker's Bubble Pink pictures | The floor underneath, how far the right bracket stands in from the panel, shades of the colours |
| `mood` | Fractal Design Mood | [Fractal's page](https://www.fractal-design.com/products/cases/mood/mood/) and its straight-on photos with and without the sleeve, the manual's clearance drawings | The weave of the cloth is drawn, not copied; how far the power supply stands from the left side; the underside |
| `pb501` | be quiet! Pure Base 501 Airflow, with a steel or a glass side | [Product page](https://www.bequiet.com/en/case/5322) and manual | Height of the front fan, where the shroud ends for a front radiator, underside |
| `pb501-dx` | be quiet! Pure Base 501 DX | [Product page](https://www.bequiet.com/en/case/5753); same body | Where the light strips flare at the corners |
| `gt502` | ASUS TUF Gaming GT502 | [Product page](https://www.asus.com/uk/motherboards-components/cases/tuf-gaming/tuf-gaming-gt502/techspec/), Overclock3D's review photos, and the side drawings in the manual of the GT502 Horizon, whose frame matches the photos to 2 mm | Everything outside the tray by 8 mm; widths on the front; underside. The cloth straps are drawn nearly flat, because ASUS's height doesn't seem to count them |
| `define-7` | Fractal Design Define 7 | [Product page](https://www.fractal-design.com/products/cases/define-series/define-7/black/) and manual | Height of the front fans, underside |
| `define-7-compact` | Fractal Design Define 7 Compact | [Product sheet](https://assets.fractal-design.com/files/uxzbxy2o/production/9469a1a218e61563c36ec487d1401fc21f583103.pdf) and manual | Height of the front fans, underside |
| `define-7-xl` | Fractal Design Define 7 XL | [Product sheet](https://assets.fractal-design.com/files/uxzbxy2o/production/5132765576dd5fff6c58e2e7fe06d7ff98f78ef7.pdf) and manual | Height of the front fans, underside |
| `meshify-2` | Fractal Design Meshify 2 | [Product page](https://www.fractal-design.com/products/cases/meshify/meshify-2/black-tg-dark-tint) and manual | Exact shapes of the front folds, underside |
| `meshify-2-compact` | Fractal Design Meshify 2 Compact | [Product page](https://www.fractal-design.com/products/cases/meshify-series/meshify-2-compact/meshify-2-compact-black-tg/) and manual | Exact shapes of the front folds, underside |
| `meshify-3` | Fractal Design Meshify 3 RGB | [Product page](https://www.fractal-design.com/products/cases/meshify/meshify-3/black-rgb-tg-light-tint/) and manual | Exact shapes of the front folds, rear fan height, underside |
| `meshify-3-xl` | Fractal Design Meshify 3 XL | [Product page](https://www.fractal-design.com/products/cases/meshify-series/meshify-3-xl/meshify-3-xl-black-rgb-tg-light-tint/) photos, and the true side view on page 48 of the [manual](https://assets.fractal-design.com/files/uxzbxy2o/production/b88856692511e5475fea5bf34b53a17db36f4ddd.pdf) (0.4 mm a pixel; the standoffs fit within 0.2 mm) | Folds of the front mesh are the Meshify 3's, stretched; height of the roof fans; underside |
| `pop-air` | Fractal Design Pop Air RGB | Fractal product sheet, manual and pictures | Height of the front fans, underside |
| `pop-mini-air` | Fractal Design Pop Mini Air RGB | [Product page](https://www.fractal-design.com/products/cases/pop/pop-mini-air/black-tg-clear-tint/) and manual | Height of the front fans, underside |
| `pop-xl-air` | Fractal Design Pop XL Air RGB | [Product page](https://www.fractal-design.com/products/cases/pop/pop-xl-air/rgb-white-tg-clear/) and manual | Height of the front fans, underside |
| `pop-2-air` | Fractal Design Pop 2 Air | [Product page](https://www.fractal-design.com/products/cases/pop/pop-2-air/black-tg/) and manual | Height of the front fans, underside |
| `pop-2-vision` | Fractal Design Pop 2 Vision | [Product sheet](https://assets.fractal-design.com/files/uxzbxy2o/production/8a13731754d395764b440f1eaa4317e7e464a2e9.pdf) and manual | Where the bottom fans sit across the width, underside |
| `epoch` | Fractal Design Epoch | [Product page](https://www.fractal-design.com/products/cases/epoch/epoch/black-solid/) and manual | Height and depth of the front fans, underside |
| `g400a` | Phanteks Eclipse G400A | [Product page](https://phanteks.com/product/eclipse-g400a/), manual | Which small round port is audio and which the light button |
| `nv7` | Phanteks NV7 | [Product page](https://phanteks.com/product/nv7/), manual | Underside, how far forward the board sits (from the cut-out behind the CPU) |
| `evolv-x2` | Phanteks Evolv X2 | [Product page](https://phanteks.com/product/evolv-x2-black/), manual | Which of the two top buttons is power |
| `light-base-600` | be quiet! Light Base 600 LX | [Product page](https://www.bequiet.com/en/case/5294), data sheet and manual, KitGuru and TweakTown reviews | Underside |
| `y40` | HYTE Y40 | [Product page](https://hyte.com/store/y40), manual and Tom's Hardware review | Bottom fan places, back (read off an angled picture, about 5 mm either way) |
| `6500x` | Corsair 6500X | [Product page](https://www.corsair.com/tw/en/p/pc-cases/CC-9011257-WW/6500x-mid-tower-dual-chamber-pc-case-black-cc-9011257-ww), KitGuru and TweakTown reviews | Hole size of the fine mesh |
| `td500-mesh` | Cooler Master MasterBox TD500 Mesh V2 | [KitGuru](https://www.kitguru.net/components/cases/james-dawson/cooler-master-masterbox-td500-mesh-v2-case-review/) and TweakTown reviews | Depth of the folds in the front mesh |
| `lancool-205` | Lian Li Lancool 205 Mesh | Lian Li product page, [one review](https://www.windowscentral.com/lian-li-lancool-205-mesh-review) | Back (from what shows through the glass), underside |
| `air-903` | Montech AIR 903 MAX | [Product page](https://montechpc.com/air-903-max), KitGuru, TweakTown and Tom's Hardware reviews | Exact distances between the ports |
| `king-95` | Montech KING 95 PRO | [Product page](https://www.montechpc.com/king-95-pro), KitGuru and TweakTown reviews | Which inside parts are red on the red one |
| `king-65` | Montech KING 65 PRO | KitGuru and Tom's Hardware reviews | Height (442 mm on the box, 453 mm in one review) |
| `sky-two` | Montech SKY TWO | [Product page](https://www.montechpc.com/sky-two), KitGuru and one more review | Exact place of the fan on the shroud |
| `air-100` | Montech AIR 100 ARGB | [Product page](https://www.montechpc.com/air-100-ARGB), KitGuru and Tom's Hardware reviews | Exact distances between the ports, underside, colour of the name on the white one |
| `c8` | Antec C8 | [Product page](https://antec.com/product/case/c8), manual | Order of the ports |
| `o11-vision` | Lian Li O11 Vision | [Product page](https://lian-li.com/product/o11-vision/), manual and Lian Li's CAD file | Outline of the mesh on the right panel |
| `terra` | Fractal Design Terra | [Product page](https://www.fractal-design.com/products/cases/terra-series/terra/) and the scale drawings in Fractal's manual | The sliding wall is drawn in the middle one of its seven places; the shades of the three colours |
| `era-2` | Fractal Design Era 2 | [Product page](https://www.fractal-design.com/products/cases/era-series/era-2/) and the scale drawings in Fractal's manual (every hole in the sides is read from them) | How deep the folds are between the corners; the slots under the foot; the shades of the three colours. The real shell lifts off in one piece: with the side panel off, the drawing cuts its sides away and keeps the rest. The drive bracket under the graphics card is left out, because long cards need it moved |
| `q58` | Lian Li Q58 | [Product page](https://lian-li.com/product/q58/) with straight-on photos of the frame, front and back, and the drawings in Lian Li's manual | The holes of the roof and lower doors (their size and pattern); the exact places of the slots in the floor; the drive holder behind the front; the lead's path. The doors are drawn glass over mesh, as sold; they can be swapped. Drawn with the bracket for an SFX power supply, not the one for ATX |
| `ridge` | Fractal Design Ridge (PCIe 4.0) | [Product page](https://www.fractal-design.com/products/cases/ridge/ridge/) with straight-on photos of every side, with and without panels, and the scale drawings in Fractal's manual | The holes under the power supply and in the frame's front; how many rows the roof has; the riser board and the lead's path. The two 2.5 inch dummies in Fractal's photos are left out, their clips are drawn. The maker's 80 mm roof fans and side radiator (only with a small graphics card) are not offered |
| `o11-vision-m`, `o11-vision-m-digital` | Lian Li O11 Vision-M, and with a 9.2" screen | [Product page](https://lian-li.com/product/o11-vision-m/) and Lian Li's CAD files | Hole size of the fine mesh; what the screen shows is our own example |
| `o11-mini-v2` | Lian Li O11 Dynamic Mini V2 | [Product page](https://lian-li.com/product/o11-dynamic-mini-v2/), manual and Lian Li's CAD file | Height the side fans ship at |
| `v100` | Lian Li Vector V100R | [Product page](https://lian-li.com/product/vector-v100/), manual and Lian Li's CAD file | Exact outline of the L-shaped mesh on the right panel |
| `v100-mini` | Lian Li Vector V100 Mini and V100R Mini | [Product page](https://lian-li.com/product/vector-v100-mini/), manual and square-on pictures | Depth behind the tray and the board's rear edge; Lian Li's page lists black only, our white ones follow the V100R's |
| `sup-01` | Lian Li SUP01 | [Product page](https://lian-li.com/product/sup-01/), manual and Lian Li's CAD file | Which small button is reset and which is the light |
| `cc560-v2` | DeepCool CC560 V2 | DeepCool's product page pictures | Underside, exact distances between the ports |
| `ch510` | DeepCool CH510 | Scale drawings in DeepCool's [manual](https://www.deepcool.com/download/pdf/CH510.pdf), product page pictures | Underside (from the Mesh Digital, same frame), exact place of the mark on the front |
| `ch560` | DeepCool CH560 | Scale drawings in DeepCool's manual, product page pictures | Underside (from the CH510, same frame), where the door's glass meets its mesh |
| `ch780` | DeepCool CH780 | DeepCool's product page pictures | Underside, where the upright card's bracket sits |
| `montech-xr` | Montech XR | Maker's pictures on Micro Center's page; KitGuru and Tom's Hardware reviews of the XR Wood (same frame) for the inside | The white one (from the white XR Wood), published size, about 4 mm either way elsewhere |
| `g360a` | Phanteks Eclipse G360A | Basic Tutorials, Tom's Hardware and [Overclocking.com](https://en.overclocking.com/review-phanteks-g360a/2/) reviews | Heights of the front fans, which button does what |
| `retro-360` | Thermaltake Retro 360 TG | Side, front and slanted drawings in the [manual](https://file.thermaltake.com/file/qig/Retro360TG_Manual.pdf), 0.3 mm a pixel, and KitGuru's review photos | Heights of the front fans, depth of the bracket beside the board |
| `retro-260` | Thermaltake Retro 260 TG | The same drawings in its own [manual](https://file.thermaltake.com/file/qig/Retro260TG_Manual.pdf) | Heights of the front fans, how far the card holder's arm reaches |
| `flp02` | SilverStone FLP02 | Scale drawings of the front, both sides and from above in the manual, and its slanted drawing straightened for the back and roof; [APH Networks](https://aphnetworks.com/reviews/silverstone-flp02/2), [KitGuru](https://www.kitguru.net/components/cases/leo-waldock/silverstone-flp02-retro-case-review/) and [PC Gamer](https://www.pcgamer.com/hardware/pc-cases/silverstone-flp02-case-review) photos | Floor slots under the filter, height of the card holder's post, depths of the front's details |

## Motherboard tray: standoffs, screws, tie points

`boardHoles.ts` has the motherboard's screw holes from Intel's
[microATX interface specification 1.2](https://xdevs.com/doc/_PC_HW/Form_factors/matxspe1.2.pdf) (figures 2 and 3, which also
show the ATX holes). Every case, with or without its own look, gets brass standoffs there for the board in it (or the
largest it takes), bare threaded holes for the other sizes it takes, and screws in the board once one is fitted. A
standoff that would fall in one of the tray's openings is left out.

`caseDetails.ts` adds the small things: tie bridges, hooks, screws in their dimples, thumbscrew wells, threaded holes,
keyholes, pressed outlines and the smaller cut-outs. They are read off Lian Li's CAD files (within about 1 mm) for the
Lancool 207, Lancool III, Lancool 217, A3-mATX, O11 Vision Compact, O11 Dynamic EVO, EVO RGB, EVO XL, O11 Vision, O11
Dynamic Mini V2, SUP01 and Vector V100R.

58 more cases have these details, and all their cable openings and grommets (`open`), from the maker's square-on photo of
the open case (a review's photo for the 6500X, Air 100, King 65 Pro, King 95 Pro, AIR 903 MAX, Sky Two, XR, Light Base 600 and G360A). The screw points of the
motherboard can be seen in the photo and their distances are standard, so each photo is scaled and placed by them. They lie
on the tray, like everything measured here, so the camera's perspective cancels out. The screw points then fit within
0.6 mm on most, and within about 1 mm on the Pure Base 501, FRAME 4000D, Air 100, NV7, O11 Air Mini, Sky Two and AIR 903
MAX. The 6500X photo is dark and taken from slightly above: up to 2.3 mm. This replaced openings read straight off the
photo, which were up to 15 mm out.

Photos taken at an angle (GT502's shapes, King 95 Pro, Light Base 600) are first straightened from the same screw points. These
fit within 1 mm, the TD500 Mesh, XR and North within about 2 mm.

The power supply's four screws go through the back at the places in Intel's
[ATX12V design guide 2.2](https://xDevs.com/doc/xDevs.com/Neutron/pdf/ATX12V_PSDG_2_2_public_br2.pdf) (figure 9), on tabs that reach
into the opening; an SFX unit's are at its own four corners. That is so in every case with the unit at the back. The tabs'
size is a guess, and so is an SFX unit screwed straight to the back of an ATX case, where a real one needs an adapter plate.

- The openings for cables in the power supply shroud's top are read from photos taken at an angle, against the tie bridges and
  hooks right above them. Along the case they fit within about 5 mm; how deep they are is judged by eye. That was possible for
  the Lancool 216, 4000D and 3000D Airflow, FRAME 4000D and 4500X, 3500X, North, Define 7, Meshify 2, H3 Flow, H5 Flow,
  TD500 Mesh, Montech XR and AIR 903, Eclipse G400A and XT View. The 3000D's
  rear one is hidden in its photo, so it has the 4000D's place. The 5000D Core, Evolv X2 and NV5's openings are in the tray, just
  above the shroud. For the other cases no photo shows them, so none are drawn rather than guessed.
- The CH510, CH560 and View 270 are read from the scale drawings in their manuals, which show the tray, back, roof steel and
  front frame square on (about 1 mm). Slanted drawings are straightened first; the fans' known hole spacing gives their scale.
  Only the CH560 has the lettering and the two extra screws. Its manual shows its frame is the CH510's.
- The G360A's tray is read from Overclocking.com's square-on photo of the empty case (0.3 mm off at the screws). It also shows the
  shroud's top is plain and 8 mm higher than first drawn.
- The View 270's side fans are screwed to the tray's own face (`on` in parts.json), not behind it. Their recess is drawn 8.5 mm
  deep, because Thermaltake lists 420 mm cards and those pass in front of the fans.
- The GT502's board sits 13 mm further back and 6 mm lower than first drawn, and its side fans 19 mm further back and 15 mm
  lower.
- The small mesh and ribs behind the openings of the Y40, Y60 and Y70 are drawn by eye.
- The board's place (`bd`) in nine of the Lian Li cases was worked out again from the CAD's standoffs, by up to 6 mm. Notes made
  earlier took the first screw row as 10 mm under the board's edge; it is 6.35 mm.
- The shroud's top (`sh`) on the Pure Base 501, 501 DX, Meshify 2 and Meshify 3 moved down by 4 to 20 mm: the photos show it
  just under the board, and it was drawn through the lowest screw points.
- Expansion slot covers sit 6 mm below the middle of their slot, the average of ten of those CAD files (4.5 to 7 mm).
- Letters pressed into the tray are drawn in the site's own font, and the letters beside each screw point are left out.
- Hidden behind something in the photo, so left out or guessed: holes behind the C5's bottom fans, and the 2500X's lower left
  corner behind a caption.
- Guesses: the standoffs' brass colour and hexagon size, how far hooks and tie bridges stand off the tray (the CAD
  pictures are flat), and which board size's standoffs a case ships with.

## Fan and radiator screw slots

Every fan and radiator is screwed on at the spacing all makers share: 105 mm between holes on a 120 mm fan, 124.5 mm on a
140 mm one. `caseRails.ts` works out from the fan positions where those screws go, and `CaseKit` cuts slots there through
whichever steel plate lies against the fans. Where a case has none (an open roof, a perforated floor), rails with the slots
are drawn. So the slots' places across the fan row are real; their length and the rails' shape are guesses.

Measured from Lian Li's own CAD instead (`slotRows` in the style files), slot by slot: the roofs of the Lancool III, 207 and
217, the A3-mATX, the O11 Vision Compact, Dynamic EVO RGB and Dynamic Mini V2 and the Vector V100R, and the floor of the O11
Vision. The V100 Mini uses the V100R's. All of them share one pattern: 120 and 140 mm fans use the same row of slots on
the glass side, with rows of their own 105, 115 and 125 mm away. A row of 140 mm fans therefore sits 10 mm further from the
glass, which the catalogue holds as `cz140`. The measured slots also moved the fans of these cases by up to 31 mm (the Vision Compact's roof).

`caseRails.test.ts` checks that fewer than 8 in 100 screws are blocked by steel. Those left are mostly behind a frame or
between two of the maker's own slots, where a real row is slid along a little.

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
- The A3-mATX's top fans sit where its CAD has their slots, 107 mm from the far side.
- The power supplies hung behind the front of the A3-mATX and AP201 have several heights to choose from. They are drawn just
  below the top fans or radiator.
- On the Define 7 and Meshify 2 the three front fan places are drawn 15 to 25 mm higher than they look in the photos, so all
  three fit above the floor. Roof fans on the Fractal cases sit towards the glass, clear of the board.
- The Pop 2 Air's rear fan is drawn 6 mm lower on its slots than in Fractal's pictures, so a thick radiator clears it.
- The XT Pro uses the XT Pro Ultra's look and the H5 Flow RGB the H5 Flow's: their makers use the same body for both.
- White cases with rubber cable grommets have white ones, as photos of the Montech cases show. On the white TD500 Mesh and C8 that is a guess.
- The Y40's roof fans are drawn 12 mm further forward than centred, so a radiator clears the rear fan.
- The Lancool 205 Mesh had its depth and height swapped in the catalogue; it is 415 mm deep and 485 mm high.
- The O11 Dynamic Mini V2's bottom fans tilt 10 degrees in the real case and are drawn level. Its slots are placed for an
  ATX board; the real case has five, one place lower.
- The SUP01's power supply is drawn about 20 mm further from the far side than measured, and the shelf under the
  upright card is left out, because it moves with the card's length.
- The front fans of the CC560 V2, CH560 and G360A are drawn between the frame and the front panel, where the makers' pictures show them.
- The front fans of the Retro 360, Retro 260 and FLP02 stand ahead of the steel front too (`outer`), under the front panel.
- In the H2 Flow a front radiator hangs behind the lift-out bracket with its fans ahead of it (`radIn`); every other case
  has the radiator against the front and its fans inside.
- The Retro 360's side radiator has its bottom tank down inside the power supply cover, under that cover's front fan, so
  its tubes leave at the top by default (`tubeEnd`).
- The A3-mATX's top radiator is drawn 4 mm further from the board than its fans' slots (`czRad`): a 38 mm thick one would otherwise
  touch the heatsink of some boards. The Retro 360's shroud stands 1.5 mm clear of the tray for the same reason.
- The FLP02 comes only with solid sides, so the viewer has a button that takes the side panel off. Its two drive trays and the post
  that holds up a graphics card lift out; they are drawn until a card is fitted. The port flap is drawn shut.
- The CH780's side fans are one three-fan unit in the real case and are drawn as three fans.

## Cases with the motherboard upside down

In some small cases (`inv` in `parts.json`: the Terra and the Era 2) the motherboard hangs upside down and faces the other side panel. All the

Where the motherboard stands on its end (`stand`: which way its rear ports and its top edge point), the specs are also given the way the motherboard reads: `D` runs from its ports, `H` down from its top edge and `W` out to the panel it faces, so the Mood is 453 x 212 x 212. `caseSize` gives the real size, and the site shows that. `ft` stays under the real case, and the style draws every side in its true place; only the tray and the ports' panel (`back`) are given as the motherboard reads.
inside numbers of such a case (`bd`, `psu`, fan positions, tray and back cut-outs) are given with the case turned over on
its long axis, so the rest of the site can treat it like any other: read them from a photo turned by 180 degrees. The
panels of its style (`front`, `top`, `bottom`, `sides`) are drawn as the case really stands. The 3D view turns the finished
build over.

## Measured fields

These cases also carry measured positions in `parts.json` (`ft`, `sh`, `sx`, `rx`, `tz`, `psu.at` / `psu.dn`, and `cz` / `turn` /
`at` on fan positions; see `CaseSpecs` in `packages/shared/src/types.ts`). `ft` marks a case as measured inside, which turns on three
stricter checks in `compat.ts`: a front radiator shortens the longest card, a card in the slot must leave room for a
bottom radiator, and a tall card standing on a riser must stay clear of a wide air cooler.

## Adding a case

Measure it first and note where each number came from. Add its slug to `caseLookList.ts`, a style to `caseStyles.ts`, and
its fields to `parts.json` for every colour. Then run `caseStyles`, `fit3d`, `scene3d` and `tubes` tests and compare each
side with the maker's photos.
