# AIO pump looks

The 3D view draws every AIO in the catalogue with its own pump head: screen AIOs below, the ones without a screen
under [AIOs without a screen](#aios-without-a-screen). It draws these screen AIOs' pump heads in their own look instead of the plain block: the block's shape and
finish, the screen's shape and bezel, and where the lights are. They are built in code
(`apps/web/src/lib/pumpStyles.ts`), not from CAD files. Which catalogue coolers use which look, and the colours each
is sold in, is in `apps/web/src/lib/pumpLookList.ts`. Test: `apps/web/src/lib/pumpStyles.test.ts`.

Source sheet: the project's AIO looks research (`aio-looks.md`, 18 Dec 2026), built from the makers' own spec pages,
line drawings and product renders, plus Tom's Hardware and APH Networks reviews where the maker gives no figure. No
shop photos. Sizes come from the maker's spec; proportions read off renders (bezel widths, strip positions) are close
estimates. The TRYX HOLO's layout was checked against the line drawing in TRYX's own user manual. TRYX lists sizes depth
first (125 x 94 x 92): the 125 is how far the head stands off the CPU, not its width.

| Look | Coolers | What it shows | Best guesses |
| --- | --- | --- | --- |
| `holo` | TRYX HOLO ARGB 360 | An open display box in front of a square 35 mm pump: closed bar along the top with a brushed panel and the spaced TRYX wordmark, side plates cut along the slope of a 45° glass, the 71 x 53 mm picture floating behind it. The hose fittings come out underneath | Size is 92 wide, 94 tall and 125 mm off the CPU (TRYX lists depth first; an APH Networks review measured the same way round). The box is drawn straight; the real one turns on a hinge (up to 60°) |
| `panorama` | TRYX PANORAMA ARGB 240 / 280 / 360 | Near-cube, 92 x 92 mm and 118 mm off the CPU (115.5 on the 280): one sheet of black glass with rounded corners over the whole face towards the glass and most of the front, sunk in a 1.5 mm rim of the body; the picture centred in it with wide black ends; nine shallow waves across the faces above and below; under the screen's end a strip cut back at both corners, with TRYX down it, a toothed foot and the light line; black mounting cross with four sprung thumb screws. Screen: the X in a dim teal room | Wave height (1.5 mm) and strip (10 mm) read off photos |
| `panorama-se` | TRYX PANORAMA SE 360 | An open L-folded screen shell on a hinge over a pump with cut corners and chevrons in relief; TRYX on a strip below the glass. Fittings underneath | 94 x 92 mm and 125 mm off the CPU is TRYX's; the split between pump and shell is read off its photos |
| `panorama-se-v2` | TRYX PANORAMA SE V2 360 | As the SE, with a web across the inside of the corner on both edges, two rounded windows in each and small lettering along it; the glass runs on down over the TRYX name; two slotted hinge pins; a cut-corner pump with a grained name plate. Screen: the X in steel on silver | Same; the windows' size is read off TRYX's angled photos |
| `stage` | TRYX STAGE ARGB 360 | An open box you look into: two square 4.0" screens at right angles, one facing the glass and one along the rear side, over a mirror floor; one picture across both. Fittings underneath | 91 x 104 mm and 125 mm off the CPU, from a review that measured it; positions read off photos |
| `kraken` | NZXT Kraken 360, Kraken Plus 240 | Plain black round cap with a wide sloping rim round a small round screen (stock picture: NZXT, liquid temperature, a cyan to purple arc), four slotted mounting legs | Measured from NZXT's straight-on pictures; the legs are drawn about 2 mm shorter so they stay within the cap |
| `kraken-elite` | NZXT Kraken Elite 240 / 360 | Round cap with a glowing ring round a larger round screen (stock picture: GPU temperature, CPU and liquid beside it) | Same |
| `magfloe` | Thermaltake MAGFloe 360 / 420 Ultra | Square box, 3.95" screen to the edge on three sides with a deeper black strip down the side towards the case front (by the fittings), thin copper line along the top and bottom edges | Pump size estimated (Thermaltake doesn't publish it) |
| `magcurve` | Thermaltake MAGCurve 360 Ultra | Glass sunk 2 mm between two plates that follow its curve, a slanted bar across the rear end and another at the foot of the front; the plates' rear overhangs the pump on a brace; stepped lower block and copper cold plate. Screen: planets over a blue world with a CPU reading | Head size estimated: Thermaltake doesn't publish it |
| `th-v3` | Thermaltake TH360 V3 Ultra | Square block, screen behind a thin bezel, rainbow strip along the top front edge | Pump size estimated |
| `lb-ultra` | Thermaltake LB360 Ultra | Low fluted pump under a square screen slab bigger than the block | Pump size estimated |
| `warframe` | Thermalright Frozen Warframe 240 / 360 | Armoured block with cut corners and side grip panels, screen in a gold rounded frame with a gold tab above, THERMALRIGHT on a black band below. White version: black frame and tab, dark slate grips, white band | |
| `warframe-pro` | Thermalright Frozen Warframe Pro 360 | Same block, bigger squarer screen in a cyan (white) or dark inner frame, cyan grips on white | Screen size (2.8" 480 × 480) read off photos: Thermalright doesn't print it |
| `grand-vision` | Thermalright Grand Vision 240 / 360 | Tall square block, black glass (white on the white version) over the whole front, rainbow strip round the edge between glass and body | |
| `hyper-vision` | Thermalright Hyper Vision 360 | Screen slab on top of an open U-frame with perforated sides, lit strip between them | |
| `trofeo` | Thermalright Trofeo Vision 360 | 187 mm wide 6.86" screen panel with a thin bezel and a THERMALRIGHT chin, on a small pump under its middle | |
| `wonder-vision` | Thermalright Wonder Vision 360 | Off Thermalright's scale drawing: a screen shell with a slanted tip reaching back past the pump and a leg ending 51 mm off the CPU at the front; inside it, across a 4 mm gap, a housing that follows it, with the mark and name on both sides; two-part pump block, sprung screws, cold plate. The drawing also shows the fittings underneath. Screen: amber glass blocks and clear panes over a dark base | Joining pieces between shell and housing |
| `glacier-one-lcd` | Phanteks Glacier One 360M25 LCD | 145 x 70.5 mm slab with a 6" wide screen over a small pump, a cut-cornered PHANTEKS tab above its middle where the tubes come out. Screen: three round gauges over grey shards | How high the slab stands: Phanteks gives 59 mm of room for memory under it, measured from the board |
| `hyte-q60` | HYTE THICC Q60 | Upright rounded slab with a 5" screen and wide black border on a grey funnel neck, light underneath, tubes out of the bottom. Screen: a pixel fish on a rainbow | HYTE gives the 105 mm height; width and length (79 x 134 mm) are scaled off its straight-on picture by the screen. The neck's shape is by eye |
| `core-matrix` | Thermalright Core Matrix 240 / 360 Vision | Small block, 2" screen in the top half, gold plate in one corner (silver on white) | |
| `galahad-lcd` | Lian Li Galahad II LCD 280 / 360 / 360 SL-INF | Soft-edged near-cube, brushed silver face on white, inset 2.88" screen, ARGB strips down the left and right front corners | |
| `hs2-lcd-c` | Lian Li HydroShift II LCD-C 360TL / CL | Round cap: screen, black mask, rainbow ring, polished turning dial (silver on white, gunmetal on black) | |
| `hs2-lcd-s` | Lian Li HydroShift II LCD-S 360TL / CL | Square slab screen with a thin rainbow-lit frame on a low skirted block | |
| `hs-lcd` | Lian Li HydroShift LCD 360S / 360R / 360TL | Plain 72 mm block with a brushed frame sloping in to the 2.88" screen, a bracket with a chunky cut-cornered foot at each corner | Lian Li gives the block (72 x 72 x 59 mm); the bracket's reach (92 mm) and foot height are measured against it in angled pictures. The cover over the tubes beside the fans isn't drawn |
| `light-loop-lcd` | be quiet! Light Loop IO LCD 240 / 360 | Ribbed square cover lit from inside, a bright ring round the round screen, a screw tab at the top and bottom | be quiet! gives the block (63.8 x 61.9 x 54 mm) and a 2.1" screen; its picture shows the visible circle at about 38 mm, which is what is drawn. Rib count read from the picture |
| `hs2-oled` | Lian Li HydroShift II OLED Curved 360TL | Glass to the edges with a light line along both long sides, over a thick band; the corner behind filled by a web ribbed on the slant; a corrugated lower housing with a foot at each corner (Lian Li's photos from every side). Screen: a white-on-black instrument page | Band, web and housing sizes read off angled photos against the published 126.5 x 87.1 x 108 mm |
| `atmos-lcd` | Cooler Master MasterLiquid 240 / 360 Atmos II LCD | The Atmos II block with a screen instead of the mirror | |
| `strix-lcd` | ASUS ROG Strix LC III 360 ARGB LCD | The Strix block with a screen under the glass; no lights on the head | |
| `ryujin-iii`, `ryujin-iii-x` | ASUS ROG Ryujin III 240 / 360 ARGB, 360 ARGB Extreme | An eight-sided fan housing under a vented box with the ROG eye and letters in its slots, a 3.5" screen across its top; the Extreme's box is rounder with a raised eye and a rim round the screen. Head, radiator and fan sizes from [ASUS's spec pages](https://rog.asus.com/cooling/cpu-liquid-coolers/rog-ryujin/rog-ryujin-iii-360-argb/spec/), the rest off its straight-on and corner pictures | Box and housing heights (read off the corner picture), blade shape (ASUS shows the fans lit up only). The screen picture is our own drawing. The small fan inside isn't drawn: it can't be seen |
| `msi-p22`, `msi-p13` | MSI MPG CoreLiquid P22 240 / 360, P13 360 | Round 2.1" screen on a drum over a square plate that is open where the tubes leave; the P22's plate has cut corners, brushed parts and the MPG letters, the P13 has a domed black glass | MSI gives the P22's size; the P13's 75 mm height is KitGuru's, its width measured against that. Fans: `cycloblade7` (blade shape judged from pictures of turning fans) and `cycloblade9` |
| `nautilus-lcd`, `titan-lcd` | Corsair NAUTILUS RS LCD, iCUE LINK TITAN RX LCD | Round cap with a 2.1" screen | Head size: Corsair gives none for the LCD versions (`est` in the catalogue) |
| `titan-ii-lcd` | Corsair iCUE LINK TITAN II 360 RX LCD, TITAN II ULTRA 360 LX LCD | A 5" portrait screen in a wide sloping frame over the TITAN's body, whose smoky sides glow behind it. Frame size measured from the screen's size in Corsair's straight-on picture | Overall height (`est`): Corsair gives none. The screen page is our own drawing |

## Default screens

Every look starts on its own default screen ("Maker's screen" in the pump screen controls), drawn in code in the
style the maker's renders show (`apps/web/src/lib/screenArt.ts`): TRYX HOLO's floating grey rock with lime
highlights and HUD labels, Panorama's "X" standing in a dim teal room across the curved corner, Stage's yellow-green starburst
tunnel across both panels, Thermaltake's temperatures over space or landscape pictures, Thermalright's clocks (hex
pattern, hexagon frame, Earth on the Trofeo, amber glass blocks on the Wonder Vision, FROZEN WARFRAME), and Lian Li's sensor
pages. They are our own drawings, not the makers' pictures. The temperature gauge, text, your own picture and off are
still there to pick. The flat plan shows the same picture.

## Colours

Each look lists the colours its maker sells (black and white; Thermaltake calls white "Snow"; the Frozen Warframe
and Warframe Pro also come in Red/Black, drawn as black with red grip panels). Each colour is its own catalogue item
(for example HOLO ARGB 360 Black and HOLO ARGB 360 White), listed in `COLOUR_ITEMS`
(`packages/shared/src/colourItems.ts`), and the 3D view draws the item's colour. Builds saved with the old colour
choice (`lcd.finish`) open on the matching colour item. Every white (Snow) version listed ships with white tube
sleeves (checked on each maker's own photos, Dec 2026), so they get white tubes too.

## Fit

Heads wider than the pump block are laid out so nothing below 46 mm reaches past 52 mm in front of the socket (where
memory starts) and nothing far behind it comes down onto the I/O cover and VRM heatsinks. `pumpStyles.test.ts` holds
every look to its catalogue size and to that rule, and the 3D overlap test builds the HOLO, Wonder Vision and Trofeo
Vision in every case against the memory and graphics card.

## Known limits

- The pump is always drawn with its screen facing the glass and the wrap towards the front of the case; the real
  coolers can be turned.
- The AIO's own fans are drawn on its radiator in their own look (`AIO_FAN_LOOKS` in `fanLookList.ts`, models in
  `fanStyles.ts`), from the sheet's maker spec and photos: TRYX FOBR (HOLO, PANORAMA SE V2) and ROTA SL (PANORAMA,
  STAGE); Thermaltake SWAFAN EX (MAGFloe, dual lit rings), TOUGHFAN EX (MAGCurve, lit face outline) and the TH360 V3 /
  LB360 one-piece frame (lit milky blades); Thermalright TL-P12 (Frozen Warframe, lit hub ring), TL-H12-X28 (Grand
  Vision, 28 mm, lit blades), Hyper Vision fans (corner arcs), the TL-UB36 / Wonder Vision one-piece frame (corner
  strips) and TL-M12Q (Core Matrix, dashed corner lines); Lian Li Galahad II LCD RGB fans (lit blades), SL-INF and TL;
  Corsair RX120 (TITAN 360 RX RGB). A fan model picked for that position replaces them. The HydroShift II CL has its own UNI FAN CL
  Wireless fans; the PANORAMA SE has the ROTA SL's (read by eye from TRYX's picture). The TL-M12Q's lit sides are drawn flush, 2 mm less on each side.
- TRYX HOLO: the display box is drawn straight, and the pump controls say it turns up to 60°. Drawing it turned
  would need the swing axis measured, so it isn't offered.
- Not drawn: Thermaltake ST360 Ultra (sold out, not in the catalogue). ASUS TUF Gaming LC III LCD and Prime LC LCD: ASUS
  doesn't publish their screens' resolution.

## Tubes

The tubes are laid along a clear route from the tank to the pump and then left to settle, as a springy hose held square
at both ends does: the bend spreads over the whole length, long runs sag a little (about 15 mm over 350 mm, judged from
photos of built PCs, not a maker's figure), and a tube rests against whatever is in its way. Real tubes are longer than
the way they have to go, so each is given 40, 25 or 12% spare length, the most that still hangs clear of the other parts
and of the head's front. Each open side of the pump
is tried and the one that needs the least bend is used, except that tubes from above the pump go in at its top. Upright
radiators have their tubes at the top unless the user picks the bottom. The two tubes lie side by side, a little closer together midway.

Each head says how high off the board its hose fittings sit. Many are low, under a wide cap, so the tubes run out from
under it, then climb past the graphics card. Where parts stand too close for that (tall heatsinks, most Mini-ITX
boards), the fittings are drawn as elbows turned towards the glass, as the real ones swivel, and the tubes climb beside
the head. Nothing is laid across the front of a head, over its screen or lights.

Heads that only go one way up, because of a wrap-round or wide screen or the way they are built, have their fittings on
one fixed side (`sides` in `pumpStyles.ts`), read off the makers' own photos on 25 Dec 2026:

| Side | Heads | Seen in |
| --- | --- | --- |
| Top | MAGCurve; HydroShift LCD, HydroShift II LCD-C, LCD-S and OLED Curved | Thermaltake's cold plate and build photos; Lian Li's build and product photos |
| Bottom | Panorama, Panorama SE, Stage, HOLO; Trofeo Vision, Hyper Vision, Wonder Vision | TRYX's product and build photos; Thermalright's photos and line drawings |

The Wonder Vision's side follows from its scale drawing: seen from the side with the fittings, the curve is at the right,
so with the curve towards the memory they are underneath. Best guess: how high off the board most of these fittings sit. Other heads can be turned on their mount, so any side that has room is used.

## AIOs without a screen

Drawn in `apps/web/src/lib/pumpMeasured.ts` (test `pumpMeasured.test.ts`) from measurements: each head's outline, height,
marks and lights were measured off the makers' straight-on pictures and line drawings, scaled by the size the maker
gives. Which cooler uses which head is `MEASURED_PUMPS` in `pumpLookList.ts`, and the overall size is the cooler's
`pump` in the catalogue. Measured 23 Dec 2026. The makers' pictures are not in this repo; the marks are drawn in code.
Lights drift through the rainbow, as the makers show them.

| Head | Coolers | What it shows | Best guesses |
| --- | --- | --- | --- |
| `a13` | MSI MAG CoreLiquid A13 360 | Rounded square, grey plate with the msi mark low on one side, one lit band round it | Depth of the plate |
| `galahad-trinity` | Lian Li Galahad II Trinity 240 / 360, SL-INF, white | Round metal ring on a square base, infinity mirror with the LIAN LI name in the middle, lit seam under the ring | Radii of the mirror's rings |
| `galahad-performance` | Lian Li Galahad II Trinity Performance 360 | The taller, eight-sided version of it | Same |
| `nautilus` | Corsair NAUTILUS 240 / 360 RS | Unlit rounded square with a round, finely patterned face and the sails mark | |
| `titan-rx` | Corsair iCUE LINK TITAN 240 / 280 / 360 / 420 RX RGB | Rounded square with a round patterned face in a lit ring | Overall width (Corsair doesn't give it) |
| `light-loop` | be quiet! Light Loop 360 | Frosted cover lit all over, slanted grooves that run down the sides, name badge | |
| `pure-loop-3`, `-lx` | be quiet! Pure Loop 3 / LX 360 | Hexagon bracket, slanted slots round a square badge; the slots glow on the LX only | The LX with the cap plate it ships fitted with |
| `silent-loop-3` | be quiet! Silent Loop 3 240 / 360 / 420 | Cut-corner block, two banks of lit ribs with the name bar between them | |
| `frozen-prism`, `frozen-horizon`, `frozen-magic` | Thermalright Frozen Prism, Frozen Horizon V2 and Frozen Magic ARGB, 240 / 360, black and white ([Prism](https://www.thermalright.com/product/frozen-prism-360-black-argb/), [Horizon](https://www.thermalright.com/product/frozen-horizon-360-argb-black-v2/), [Magic](https://www.thermalright.com/product/frozen-magic-360-argb/)) | Cut-corner square with a sunken light channel; square with bulging sides; round. Each a lit edge round glass with the logo in changing colours | The colours in the logo. The white Magic's mirror top is drawn pale |
| `id-fx`, `id-fx-argb`, `id-space` | ID-COOLING FX240 / FX360, their ARGB versions, and SL240 / SL360 (SPACE LCD), each in black and white ([FX360](https://www.idcooling.com/product/detail?id=434), [FX360 ARGB](https://www.idcooling.com/product/detail?id=382), [SL360](https://www.idcooling.com/product/detail?id=402)) | Round head with a spun metal top; the same with a light ring; round 2.1 inch screen in a cut metal ring with a thin light line round the body | The screen's picture is our own drawing of the maker's clock speed page |
| `deepcool-le-v2`, `deepcool-ld`, `deepcool-ls-digital` | DeepCool LE240 / LE360 V2, LD240 / LD360, and LS520 / LS720 SE Digital, each in black and white ([LE360 V2](https://www.deepcool.com/products/Cooling/cpuliquidcoolers/LE360-V2-Liquid-CPU-Cooler-1851-1700-AM5/2025/20138.shtml), [LD360](https://www.deepcool.com/products/Cooling/cpuliquidcoolers/LD360-Liquid-Cooler-with-a-Multi-Line-Display-1851-1700-AM5/2024/17717.shtml), [LS720 SE Digital](https://www.deepcool.com/products/Cooling/cpuliquidcoolers/LS720-SE-DIGITAL-360mm-Liquid-Cooler-With-Status-Display-1851-1700-AM5/2024/17234.shtml)) | Smoky lit upper half round a raised plate; three rows of figures inside three lit lines; logo and temperature inside a lit line | The figures are the maker's example readings |
| `aqua-elite-v3` | Thermalright Aqua Elite 240 / 360 V3, white | Cut-corner square, lit edge and a pinwheel of eight lit lines, metal foot plate, tubes out of the top | The white one's blue hose collars are drawn plain |
| `frozen-notte` | Thermalright Frozen Notte 240 / 360 | Round, a deep infinity mirror with the lit mark in the middle | |
| `kraken-core` | NZXT Kraken Core 240 RGB | Round, nine lit pointed ribs with NZXT across them, a lit line round the side | Legs about 4 mm shorter, as above |
| `liquid-freezer-iii`, `-pro`, `-argb` | ARCTIC Liquid Freezer III 240 to 420, Pro 360, Pro 420 A-RGB | Round fan housing with 27 vanes round the badge; white name on the III, black on the Pro, lit vanes on the A-RGB | |
| `deepcool-ls` | DeepCool LS520, LS720 | Metal block, stepped lit frames round a dark glass with the cyan mark | |
| `deepcool-ls-se` | DeepCool LS520 SE White | White rounded block, a deep square infinity mirror | |
| `deepcool-le` | DeepCool LE520, LE720 | Black block, one thin lit line round a black face | |
| `deepcool-lt` | DeepCool LT520, LT720 | Metal cube with a glass part cut across one corner, four square light tunnels, seen from the two glass sides too | The tunnels on the sides |
| `nautilus-argb` | Corsair NAUTILUS RS ARGB, white (only sold with lights) | The `nautilus` head with a lit ring | |
| `titan-rx-ii` | Corsair iCUE LINK TITAN II 360 RX RGB | The newer TITAN cap | |
| `atmos-ii` | Cooler Master MasterLiquid 240 / 360 Atmos II | Hexagonal block with a lit hexagonal mirror | |
| `core-nex`, `-digital` | Cooler Master MasterLiquid 240 / 360 Core Nex, Digital | Rounded hexagon round a deep hole; the Digital shows a temperature in it | The temperature is an example |
| `glacier-one-d30` | Phanteks Glacier One 240 / 360 / 420 D30 (black and white) | Block folded down at the top and bottom, a lit rim along both folds and four lit bars | Depth of the folds |
| `glacier-one-s25` | Phanteks Glacier One 360S25 SE | Rounded block with a lit square ring and the lit mark | |
| `antec-symphony` | Antec Symphony 240 / 360 ARGB, white | Slanted dark plate with the lit sign, eleven lit bars down the ribbed right side, lower left corner cut back | Depth of the cut corner |
| `antec-skeleton` | Antec Skeleton 240 / 360 ARGB, white, Skeleton Matrix 360 | Square foot twisting into a round glossy face, lit C, name on a bar from the right | How the foot twists (angled pictures) |
| `icemyst` | SilverStone IceMyst 360 | Gunmetal drum on a black foot, lit line round it, flat cap with the snowflake | SilverStone's 84 mm depth includes the fittings, so the 73 mm drum is what is drawn. Heights read off review photos. The small fans that stack on the cap are sold apart |
| `l-core` | Cooler Master MasterLiquid 240L / 360L Core ARGB (black and white) | Drum with slants cut in its face and a lit hexagon, off the maker's straight-on picture | The bracket is drawn 4 mm shorter each way than it is, to stay inside the size given |
| `atmos` | Cooler Master MasterLiquid 240 / 360 Atmos (black and white) | Clear lit hexagon over a silver tray of slanted ribs | Rib spacing; the clear cap is drawn as light, not glass |
| `asus-prime` | ASUS Prime LC 240 / 360 ARGB | Round lit cap, name on the side | |
| `asus-tuf` | ASUS TUF Gaming LC III 240 / 360 ARGB | Cut-corner block, lit TUF mark, prints on the sides | |
| `asus-proart` | ASUS ProArt LC 360 / 420 | Plain metal block, ribbed on the right of a white light bar with six gold marks, on a bracket with an eye at each corner | The bracket's eyes sit a little closer in than on the real one, to clear the board. The gold mark and lines on the radiator's sides aren't drawn |
| `noctua-lc1` | Noctua NL-LC1-24 / 36 / 42 | Round sound-damping shell with six thin fins and a scoop for each screw, cut flat where the tubes leave, brown metal faceplate with the owl | Noctua gives the height (70 mm) and cold plate (55.5 mm); the shell's 88 x 82 mm is measured against the cold plate in reviewers' photos. Drawn with the tubes to the right and the magnetic faceplate turned upright. The name pressed into the radiator's side isn't drawn |
| `rog-strix` | ASUS ROG Strix LC III 240 / 360 ARGB | Black glass over a lit ROG eye | |
| `deepcool-lp` | DeepCool LP240 / LP360, white | Grey metal block, a dot matrix behind black glass in a wide lit rim. What the dots show is an example | Head width, see below |
| `deepcool-lq` | DeepCool LQ240 / LQ360, white | Black block, lit figures behind black glass with a two-step lit rim. The figures are an example | Head width, see below |
| `kraken-core-plain` | NZXT Kraken Core 360 / 420 | Round and unlit: a body that goes from square to round, a dished lid with NZXT in it | Overall width: NZXT gives only the height, so the RGB one's is used |
| `glacier-one-m25` | Phanteks Glacier One 360M25G2, white | Cut-corner block, a grille of brick-shaped slots over a ring of light, name along the lower edge | Slot size and how far the light sits below the grille (angled pictures only). The white one is the black one's shape in white |

DeepCool publishes the LP, LQ, LM and MYSTIQUE heads' size with the hose fittings included. The width used here is that less
the fittings, checked against DeepCool's straight-on pictures; expect about 1 mm. The LT240 / LT360 ARGB use the
`deepcool-lt` head. The LM (`deepcool-lm`, 2.4 inch) and MYSTIQUE (`mystique`, 2.83 inch) have screens, so they are in
`pumpStyles.ts`; what their screens show is an example.

Their radiator fans are in `AIO_FAN_LOOKS`: ARCTIC P12/P14 PWM PST, P12 Pro and A-RGB; be quiet! Silent Wings 4, Pure
Wings 3 and Light Wings LX; Corsair RS120; DeepCool FK120, FC120, FD12 and FL12 SE; Phanteks M25 Gen2 D-RGB; NZXT's unlit one-piece F360P and F420P; Lian Li's RGB, SL-INF and 28 mm performance fans;
MSI's own; NZXT F120P and the one-piece F240 RGB Core; Thermalright TL-C12B-S and TL-E12B-S. These new fans were drawn by
eye from the makers' pictures, so blade curves are close, not exact. MSI's dragon on the hub is left out. The ARCTIC 280
and 420 fans are drawn 27 mm thick, from a shop's listing; one review says 25 mm. ARCTIC doesn't give the thickness of the cooler with its fans.

`parts.json` also got the makers' radiator lengths (396 to 397 mm) for the Aqua Elite 360 V3, Frozen Notte 360 and TITAN
360 RX, and the LS520 SE White's radiator is now white.

## Radiators

`apps/web/src/lib/radiator.ts` draws every AIO's radiator at its catalogue size (`r`, `rl`, `t`; 27 mm thick when `t` is
left out): two folded side rails with screw tabs at the fans' real hole spacing (105 mm on 120 mm fans, 124.5 mm on
140 mm ones), a tank at each end, flat water channels every 8.7 mm and corrugated fins set 2.5 mm back. The proportions
were read off Corsair's render of a bare TITAN radiator; other makers' may differ by a channel or two. The fins are one
repeating picture, so their number per inch is not any one maker's.

- The heads of the long fan screws show in the corners of fans with open corners. Black, or steel on white coolers.
- A name on the side rails only where the maker's own pictures show one: ARCTIC, LIAN LI, NZXT (towards one end) and
  THERMALRIGHT. DeepCool's and MSI's show none. Not seen from the side, so left plain: be quiet!, Corsair, Thermaltake, TRYX.
- Tubes wear a woven sleeve, as in the makers' pictures, with a nut and collar at both ends.
- An AIO's own fans are drawn in the cooler's colour in a build too, not only on its part page.
