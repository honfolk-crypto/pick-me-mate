# Fan looks (popular RGB and premium fans)

The 3D view draws these fans in their own look instead of the plain fan: the frame outline, blade count and colour,
the hub cap, and where the lights are. They are built in code (`apps/web/src/lib/fanStyles.ts`), not from CAD files.
Which catalogue fans use which look is in `apps/web/src/lib/fanLookList.ts`. Fans with a maker CAD model
(`docs/CAD_MODELS.md`) use that model instead.

Sources: the maker's own product pages and product renders, and TechPowerUp reviews where the maker gives no figure.
No shop photos. Sizes are from the maker's spec. Proportions read off product renders (hub cap size, corner chamfers)
are close estimates, not measurements.

| Look | Fans | What it shows | Best guesses |
| --- | --- | --- | --- |
| `rota-sl` | TRYX ROTA SL ARGB 120, Reverse | Measured from TRYX's straight-on picture: 9 milky blades lit from the hub, a grey three-sided panel in every corner, a spun disc in a plate with the motto round it | The Reverse has the same outline with its blades pitched the other way, as in TRYX's picture |
| `rota-pro` | TRYX ROTA Pro 120 | Measured the same way: grey blades, a bright hub sticker, closed sides pinched in twice, no lights | |
| `air-fusion` | Formula V Line Air Fusion 1, Reverse | Soft rounded block with no visible screws, thin lit outline on the front, three stacked light lines in a slot on each side face, dark spun-metal hub with a lit ring, 9 blades | Blade count (about 9) read off renders |
| `fobr` | TRYX FOBR ARGB 360 | One plain frame holding three fans, one thin light loop round all three on the front (straight along the top and bottom, turning round the end fans, as on TRYX's photos), a long light bar on each long side, scimitar blades in the frame colour, small hub cap with a lit ring | The TRYX "X" logo in the middle of the side bars is left as a gap |
| `air-fusion-3` | Formula V Line Air Fusion 3, Reverse | The Air Fusion block for three fans: rounded-square openings, one lit outline round all three, stacked side lines on the long sides and both ends, spun-metal hubs with lit rings | Blade count (about 9) read off renders |
| `rx120` | Corsair iCUE LINK RX120 RGB (the fans of the iCUE LINK TITAN 360 RX RGB) | Plain square frame, 7 frosted blades lit from 8 hub LEDs, black cap, 9 vanes at the back | The back vanes are drawn straight, not curved |

## Fans that come with a case

`CASE_FAN_LOOKS` in `fanLookList.ts` gives a case the look of the fans it ships with, where its maker names the model and we
have it: NZXT F120Q, F140Q, F120 RGB Duo and F360 RGB Core; Corsair RS, LX-R, SP120 Elite and AirGuide; be quiet! Pure
Wings 2, Pure Wings 3, Light Wings and Light Wings LX; Fractal Aspect, Aspect 12X, Dynamic X2, Prisma and Momentum;
Phanteks M25 (both versions); Thermaltake CT120, CT140 and ARGB Lite; Cooler Master Mobius and SickleFlow ARGB. A fan
picked for that position, or under Case Fans, replaces them.

Other lit case fans get `case-argb`, a plain fan with frosted blades and no maker's marks. It is not a real model: blade
shape and hub are the usual ones. Other unlit ones keep the plain dark fan. Still plain although the maker names them:
Fractal Momentum 20, Montech RX and AX, Corsair RS200 and AF120 RGB Slim, Cooler Master SickleFlow without lights, CS120
and CF120, InWin Luna, and the Noctua fans of the Flux Pro Noctua Edition.

Where the fans that only come with a case were measured (pictures used for measuring only, none are in the repo):

| Look | Read from | Not certain |
| --- | --- | --- |
| `ct`, `ct-argb` | Thermaltake's straight-on picture of the white CT140 | the CT120 is drawn as the same fan smaller; no picture of the back, so its label is left out |
| `argb-lite` | Thermaltake's pictures of the LE120 (ARGB Lite), front and back | |
| `aspect`, `aspect-rgb` | HWCooling's straight-on photos of the Aspect 14 RGB and 12 RGB, front and back; Fractal's pictures of the plain ones | the 12 and 14 share one blade shape: they differ by about a degree |
| `aspect-12x` | Fractal's own drawing, shown by HWCooling | the back is the Aspect's; the Reverse version (Pop 2 Vision) has the same outline |
| `dynamic-x2` | HWCooling's photos of the GP-12; Fractal's picture of the GP-14 with white blades | the notches near each blade's root are left out |
| `dynamic-x2-18` | HWCooling's photo of the opened Torrent | blades and corners are the Prisma AL-18's |
| `prisma`, `prisma-18` | HWCooling's photos of the AL-14; Fractal's pictures of the AL-18 | the AL-18 has the AL-14's blades |
| `m25-1`, `m25-1-rgb` | Phanteks's pictures of the M25-120, front and back | the M25-140 is drawn as the same fan larger |
| `sp120-elite` | Corsair's straight-on picture of the SP120 Elite | Corsair gives the AirGuide fans of the 4000D and 7000D no model name; its picture of them shows the same frame, struts and label |

The RS140 ARGB and the 140 mm Pure Wings 2 are the 120 mm fans drawn larger. The Shadow Base 800 FX is drawn with the
standard Light Wings, not the high-speed one: be quiet! doesn't say which.

## Fans built from measurements

These are built in `apps/web/src/lib/fanMeasured.ts` from numbers read off the makers' straight-on pictures, scaled to the
published frame size: hub and opening radius, struts, corner pads, and how far the blades have turned and the gap between
them at each radius. Expect about 1 mm; sizes marked below are looser. What is printed on the hubs and back labels is in
`fanMarks.ts`, redrawn by eye. The pictures have no reuse licence, so they are not in this repository or on the site.
Every catalogue fan now has its own look or a maker CAD model.

| Look | Fans | What it shows | Source | Best guesses |
| --- | --- | --- | --- | --- |
| `p14` | ARCTIC P12 PWM PST, P14 PWM PST | 5 crescent blades, notched white ring on the hub, five louvres in each corner, four long arcs at the back | [ARCTIC](https://www.arctic.de/us/P14-PWM-PST/ACFAN00125A) | |
| `p12-max` | ARCTIC P12 Max, P14 Max | 5 crescent blades, white ring on the hub, a grey rubber tongue in each corner | [ARCTIC](https://www.arctic.de/us/P12-Max/ACFAN00280A) | Back plate |
| `p12-pro`, `p12-pro-argb` | ARCTIC P12 Pro, P12 Pro PST, P12 Pro A-RGB (and LN), P14 Pro PST, P14 Pro A-RGB | 7 wide blades with narrow slits, big rounded hub, V-shaped wedge in each corner; the A-RGB's frosted blades glow from the hub | [P12 Pro](https://www.arctic.de/us/P12-Pro/ACFAN00305A), [A-RGB LN](https://www.arctic.de/us/P12-Pro-A-RGB-LN/ACFAN00344A) | |
| `bionix-p` | ARCTIC BioniX P12 and P14 A-RGB | 7 lit frosted blades, solid square frame with a sunk three-cornered pocket each side of the screw plates, frosted bar with the name beside it on two sides | [P12](https://www.arctic.de/us/BioniX-P12-A-RGB/ACFAN00335A) (scale drawing), [P14](https://www.arctic.de/us/BioniX-P14-A-RGB/ACFAN00339A) | The back is drawn like the front without the pockets; the P14 is the P12 scaled up |
| `momentum`, `momentum-rgb` | Fractal Design Momentum 12 and 14, with and without RGB | 7 long swept blades, flat hub with the outlined mark, oblong rubber pad round each screw; the RGB has a lit ring on the face | [Momentum 12](https://www.fractal-design.com/products/fans/momentum-series/momentum-12/momentum-12-black/) | |
| `p12-pro-rev` | ARCTIC P12 Pro Reverse, P14 Pro Reverse (30 mm thick) | The P12 Pro's frame, 27 mm thick, with 5 crescent blades pitched the other way | [ARCTIC](https://www.arctic.de/us/P12-Pro-Reverse/ACFAN00331A) | |
| `silent-wings-4` | be quiet! Silent Wings 4 120 / 140 | Round duct with rubber corners clipped on, 7 ridged blades, the name in gloss on matt | [be quiet!](https://www.bequiet.com/en-us/products/silent-wings-4-140mm-pwm-hs) | |
| `silent-wings-pro-4` | be quiet! Silent Wings Pro 4 120 / 140 | Closed square frame with sunken corners, 9 ridged blades, speed switch on the back; shown with its square radiator corners | [be quiet!](https://www.bequiet.com/en-row/products/silent-wings-pro-4-120mm-pwm) | The 140 uses the 120's shape |
| `pure-wings-3` | be quiet! Pure Wings 3 120 and 140 | 7 ridged blades, white name on a black cap | [be quiet!](https://www.bequiet.com/en-at/products/pure-wings-3-120mm-pwm) | The 120's hub: its pictures are the 140's |
| `pure-wings-3-r` | be quiet! Pure Wings 3 120 PWM Reverse | The Pure Wings 3 with 7 wide reversed blades | [be quiet!](https://www.bequiet.com/en-us/products/pure-wings-3-120mm-pwm-reverse-3-pack) | Blades read from a slanted picture |
| `silent-wings-3`, `shadow-wings-2`, `pure-rock-slim-3` | The fans of be quiet!'s Dark Rock Slim (120), Shadow Rock Slim 2 (135) and Pure Rock Slim 3 (100) | Ridged blades, the name in white and orange (all white on the Pure Rock Slim 3) | The coolers' own pictures | Blades shared with the Light Wings |
| `tl`, `tl-r`, `tl-lcd` | Lian Li UNI FAN TL 120 and 140, Reverse Blade, TL LCD | Nine sickle blades, frosted hub window over the motor, screw covers on the corners, lit rails that turn across them, stacked mirror lines on the sides; the LCD's round 1.6" screen stays still while the blades turn | [Lian Li](https://lian-li.com/product/uni-fan-tl/) | Back; that the LCD's screen doesn't spin is worked out, not stated by Lian Li |
| `sl-v2` | Lian Li UNI FAN SL V2 120 and 140 | Spun metal hub, 5 mm lit rails that turn across the corners, a second thin light on the sides | [Lian Li](https://lian-li.com/product/uni-fan-sl-v2/) | Blade count (9) and sweep: the straight-on picture shows them turning |
| `sl-inf` | Lian Li UNI FAN SL-INF 120 and 140, Reverse Blade | Seven frosted lit blades, infinity mirror down the hub, thin lit lines along the row and across the corners, mirror lines on the sides | [Lian Li](https://lian-li.com/product/uni-fan-sl-infinity/) | Blade sweep, from angled pictures; back |
| `p28` | Lian Li UNI FAN P28 | 9 sickle blades, silver symbol on the hub, aluminium strips on the two outer sides, no lights | [Lian Li](https://lian-li.com/product/uni-fan-p28/) | Back |
| `hydroshift-r` | Fans of the HydroShift LCD 360R | Frosted blades round a black hub with a metal symbol disc, a thin light down both long edges | [Lian Li](https://lian-li.com/product/hydroshift-aio/) | Blades (the P28's sweep) and corners, from angled pictures. The 360S has the P28's shape without lights |
| `tl-wireless`, `tl-lcd-wireless` | Lian Li UNI FAN TL and TL LCD Wireless | Lit rails, stacked mirror lines on the sides, spun metal cap or round screen | [Lian Li](https://lian-li.com/product/uni-fan-tl-wireless/) | Back; blade sweep, taken from the P28 |
| `sl-wireless`, `sl-wireless-lcd` | Lian Li UNI FAN SL and SL LCD Wireless | Wide lit strips on the front and a second thin line along the side edge; 7 blades and a silver cap, or 9 and a screen | [Lian Li](https://lian-li.com/product/uni-fan-sl-wireless/) | Back; blade sweep, taken from the P28; hub size (2 mm) |
| `t30` | Phanteks T30-120, T30-140 | 7 thick blades, grey rubber corners, brass centre with no name, split rib along the sides | [Phanteks](https://phanteks.com/product/t30-120/) | |
| `rs120` | Corsair RS120 ARGB | 7 frosted blades lit from the hub, two pockets in each corner, 9 vanes at the back | [Corsair](https://www.corsair.com/us/en/p/case-fans/co-9050181-ww/rs120-argb-120mm-pwm-fans-triple-pack-co-9050181-ww) | Blade sweep (seen only at an angle) |
| `rs140-max` | Corsair RS140 MAX | 7 pointed blades, cut corners with rubber blocks, 9 vanes at the back, 30 mm | [Corsair](https://www.corsair.com/uk/en/p/case-fans/co-9050175-ww/rs140-max-140mm-pwm-thick-fans-dual-pack-co-9050175-ww), [HWBusters](https://hwbusters.com/cooling/corsair-rs140-max-fan-review) | Sizes (3 mm, from review photos) |
| `rs120-max` | Corsair RS120 MAX | The RS140 MAX's frame in 120 x 30 mm with broader, longer-swept blades | [RS120 MAX](https://www.corsair.com/us/en/p/case-fans/co-9050170-ww/rs120-max-120mm-pwm-thick-fan-co-9050170-ww) | |
| `rx-max`, `rx-max-rgb` | Corsair iCUE LINK RX120 MAX, RX140 MAX, RX140 MAX RGB | The RX in 30 mm; the plain one has black blades and no lit sides | [RX120 MAX](https://www.corsair.com/us/en/p/case-fans/co-9051041-ww/icue-link-rx120-max-120mm-pwm-thick-fan-expansion-co-9051041-ww) | Blades drawn as the RS120's |
| `lx120-r`, `rs120-r` | Corsair iCUE LINK LX120-R and LX140-R RGB, RS120-R ARGB | The LX and RS frames on four straight struts set like a pinwheel; the RS120-R's blades start narrow and end wide | [LX140-R](https://www.corsair.com/ww/en/p/case-fans/co-9051051-ww/icue-link-lx140-r-rgb-140mm-pwm-reverse-fan-expansion-co-9051051-ww) | RS120-R blades read from one angled picture |
| `tl-c12c`, `tl-c12c-s` | Thermalright TL-C12C X3 and TL-C12C-S | 9 blades that sweep the other way from the rest, T blocks on the hub; the S has frosted lit blades | [X3](https://www.thermalright.com/product/tl-c12c-x3/), [S](https://www.thermalright.com/product/tl-c12c-s/) | |
| `tl-c12015`, `tl-c12015-grey`, `tl-c12015-s`, `tl-9015` (and `-grey`, `-red`) | Thermalright TL-C12015B, TL-C12015, TL-C12015W-S; the AXP90's TL-9015 (92 mm) | 15 mm, 11 blades between chunky corner blocks; the 92 mm one has 9 blades and a dashed ring on its badge | [C12015](https://www.thermalright.com/product/tl-c12015/), [9015](https://www.thermalright.com/product/tl-9015b/) | |
| `tl-d12`, `tl-c12c-v1` | Thermalright TL-D12B and the first TL-C12C (Assassin King, Burst Assassin) | Eight-sided with clip-on corners; the first C12C is grey-green with slate corners | [D12B](https://www.thermalright.com/product/tl-d12b/), [Burst Assassin](https://www.thermalright.com/product/burst-assassin-120/) | |
| `tl-c12-pro` | Thermalright TL-C12 PRO | 9 blades, nine slots and a brass nut on a hub with no name, thick rubber corners | [Thermalright](https://www.thermalright.com/product/tl-c12-pro/) | Blade sweep (from the maker's drawing) |
| `cl-wireless` | Lian Li UNI FAN CL Wireless 120 (3 pack), and the HydroShift II CL coolers' fans | 28 mm frame with lit rails, frosted lit blades and a plain cap | [Lian Li](https://lian-li.com/product/uni-fan-cl-wireless/) | Back |
| `rx120` | Corsair iCUE LINK RX120 / RX140 RGB, RX120 II | As in the first table, now also sold alone; the clear side windows are drawn | [Corsair](https://www.corsair.com/us/en/p/case-fans/co-9051018-ww/icue-link-rx120-rgb-120mm-pwm-fan-triple-starter-kit-co-9051018-ww) | The windows are drawn on both sides |
| `lx120` | Corsair iCUE LINK LX120 RGB | Lit rings front and back round frosted blades | [Corsair](https://www.corsair.com/eu/en/p/case-fans/co-9051026-ww/icue-link-lx120-rgb-120mm-pwm-fans-starter-kit-co-9051026-ww) | Blades, taken from the QX120 |
| `lx360` | Fans of the Corsair TITAN II ULTRA 360 LX LCD | The LX120's fans in one frame | [Corsair](https://retail.corsair.com/products/icue-link-titan-ii-360-lcd-liquid-cpu-cooler-with-with-lx360-unified-frame-rgb-fan) | The light bars along its sides, taken from the LX120 |
| `qx120` | Corsair iCUE LINK QX120 RGB | Two light loops on each face, spun cap | [Corsair](https://www.corsair.com/us/en/p/case-fans/co-9051002-ww/icue-link-qx120-rgb-120mm-pwm-pc-fans-starter-kit-with-icue-link-system-hub-co-9051002-ww) | |
| `f120p`, `f120q` | NZXT F120P / F140P, F120Q / F140Q | Plain frame with NZXT pressed into one corner, 7 or 9 blades, bare hub | [NZXT](https://nzxt.com/products/f120p) | |
| `f120-rgb` | NZXT F120 RGB, F140 RGB | Frosted lit blades, bare frosted hub | [NZXT](https://nzxt.com/products/f120-rgb) | Blades, taken from the F120Q |
| `f120x` | NZXT F120X, F140X | 30 mm; four short lights over the corners, gold shaft in a silver dish | [NZXT](https://nzxt.com/products/f120x) | Side panel depth |
| `f120u` | NZXT F120U, F140U | Lit ring standing out on both faces, eleven clear blades, turned metal cap | [NZXT](https://nzxt.com/products/f120u) | Blades (lit up in every picture) |
| `f120-duo` | NZXT F120 RGB Duo | Lit ring on both faces, seven plain blades, name on the hub | [NZXT](https://nzxt.com/products/f120-rgb-duo) | |
| `d30` | Phanteks D30-120, D30-140 | 30 mm; lit lines along both faces of the long sides, four short lights on the front, turned metal hub | [Phanteks](https://phanteks.com/product/d30-120-black/) front and side pictures | Metal contacts at the ends are left out |
| `s25-3` | Fans of the Glacier One 360S25 SE | Three fans in one frame, frosted hubs | [Phanteks](https://phanteks.com/product/glacier-one-360s25-se-black/) | Blades, from an angled picture |
| `f240-rgb-core`, `f360-rgb-core` | NZXT F240 / F280 and F360 / F420 RGB Core | One frame for two or three fans, 25 mm. `f240-core` and `f360-core` are the 26 mm ones on the Kraken coolers | [NZXT](https://nzxt.com/products/f360-rgb-core) | Drawn from angled pictures. The 9 blades come from NZXT's picture of the F360 RGB taken apart; the haze hides them on the Core |
| `f360-rgb` | NZXT F360 and F420 RGB | The same frame with wide clear windows along its long sides and a name plate at one end | [NZXT](https://nzxt.com/products/f360-rgb) | From angled pictures. The windows are drawn as lit panels, not see-through |
| `fc120`, `fk120` | DeepCool FC120 and FK120 (3 packs) | FC120: frosted lit blades, name and mark on the hub | [DeepCool](https://www.deepcool.com/products/Cooling/fans/FC120-3-IN-1-Daisy-Chain-Performance-ARGB-Fan/2021/13582.shtml) | |
| `m25`, `m25-rgb` | Phanteks M25-120 / 140 Gen2, plain and D-RGB | Closed square frame with cut corner lines; the D-RGB has an infinity mirror in the hub | [Phanteks](https://phanteks.com/product/m25g2-120-black-d-rgb/) | Blade sweep (angled pictures only) |
| `sickleflow-edge` | Cooler Master SickleFlow Edge 120 ARGB | Ribbed sides, corner pads, hexagon mark on a black hub. `-2` and `-3` are the one-piece 26.5 mm frames of the Atmos II coolers | [Cooler Master](https://www.coolermaster.com/en-global/products/sickleflow-edge-120-argb.html) | Blade sweep (angled pictures only) |
| `mobius-120p` | Cooler Master Mobius 120P ARGB | Blades joined by a clear outer ring, spun grey cap | [Cooler Master](https://www.coolermaster.com/en-global/products/mobius-120p-argb.html) | Blade sweep (angled pictures only) |
| `core-nex-fan` | Fans of the MasterLiquid Core Nex coolers | Lit blades, hexagon mark | [Cooler Master](https://www.coolermaster.com/en-global/products/masterliquid-core-nex-series/) | |
| `sickleflow-argb` | Fans of the Hyper 620S, Hyper 212 Spectrum V3 and MasterLiquid L Core coolers | Triangle pads, hollow sides, hexagon mark | [Cooler Master](https://www.coolermaster.com/en-global/products/hyper-620s/) | |
| `silencio-120` | Fan of the Hyper 212 Black Edition | Five wide blades, plain cap | [Cooler Master](https://www.coolermaster.com/en-global/products/hyper-212-black-edition/) | |
| `mobius-navy` | Fans of the MasterAir MA824 Stealth | The Mobius with a navy ring, blades and corners | [Cooler Master](https://www.coolermaster.com/en-global/products/masterair-ma824-stealth/) | |
| `asus-prime-2`, `-3`, `asus-tuf-2`, `-3` | Fans of the Prime LC and TUF Gaming LC III coolers | One frame for two or three fans (TUF: 26.6 mm); each hub has the name it has on the real one | [ASUS](https://www.asus.com/motherboards-components/cooling/prime/prime-lc-360-argb/) | Blades, taken from the ROG Strix fan |
| `rog-strix-af12s` | Fans of the ROG Strix LC III coolers | Lit blades, ROG eye on the hub | [ASUS](https://rog.asus.com/cooling/cpu-liquid-coolers/rog-strix-lc/rog-strix-lc-iii-360-argb/) | |
| `rog-ryujin`, `rog-ryujin-x` | Fans of the ROG Ryujin III coolers (Extreme: 30 mm thick, slotted sides) | Lit blades, the ROG eye in bars or solid on the hub, a flat pad in each corner | [ASUS](https://rog.asus.com/cooling/cpu-liquid-coolers/rog-ryujin/rog-ryujin-iii-360-argb/) | Blades: ASUS only shows them lit and blurred |
| `apex-metal` | Fans of the ASUS ProArt LC 360 (Alphacool Apex Stealth Metal) | Two metal plates with a gap between them, bare hub | [ASUS](https://www.asus.com/motherboards-components/cooling/proart/proart-lc-360/) | Blade curve, from an angled picture |
| `p12-max-argb` | Fans of the ARCTIC Freezer 36 A-RGB | The P12 Max with frosted lit blades | [ARCTIC](https://www.arctic.de/us/) | |
| `p12-slim` | ARCTIC P12 Slim PWM PST | 15 mm frame, white notched ring on the hub | [ARCTIC](https://www.arctic.de/us/) | |
| `fk120-argb` | Fans of the DeepCool AG620 ARGB | The FK120 with frosted lit blades | [DeepCool](https://www.deepcool.com/products/Cooling/fans/) | |
| `fd12`, `fd12-argb` | DeepCool FD12 / FD12 ARGB (3 packs), FD14 ARGB | Plain or lit blades, DeepCool's mark on the hub | [DeepCool](https://www.deepcool.com/products/Cooling/fans/) | FD14: the FD12's shape at 140 mm |
| `fl12-se` | DeepCool FL12 SE (3 pack) | Lit rails on two sides of the frame, frosted blades | [DeepCool](https://www.deepcool.com/products/Cooling/fans/) | |
| `ch690-lcd` | The 140 mm fans of DeepCool's CH690 LCD | An arc of light at each side of the opening and a bar on the frame's side, grey blades | [DeepCool](https://www.deepcool.com/products/Cases/CH690-LCD-Full-View-Tempered-Glass-ATX-Case-with-LCD-Screen/2026/23193.shtml), pictures of the case at an angle | Blade shape is the FL12 SE's |
| `f360p` | Fans of the NZXT Kraken Core 360 / 420 | One plain black frame for three fans, 7 blades, bare hubs, no lights | [NZXT](https://nzxt.com/products/kraken-core-360) | Blade curves by eye |
| `light-wings-pro-io`, `-3` | be quiet! Light Wings Pro IO 120 / 140 (Expansion), 360 / 420 and Reverse | 28 mm frame, two lit bands round all sides, the front one wrapping onto the face, 9 frosted ridged blades; `-3` is the one-piece three-fan frame | [be quiet!](https://www.bequiet.com/en-us/products/light-wings-pro-io-360mm) | The hollows between two fans are left flat |
| `p12-argb` | ARCTIC P12 PWM PST A-RGB 0dB, P14 PWM PST A-RGB (27 mm), and the fans of the white Liquid Freezer III | 5 frosted blades ending in a ring, black (grey on white) cap with the name, grey corner pads | [ARCTIC](https://www.arctic.de/en/P12-PWM-PST-A-RGB-0dB/ACFAN00231A) | |
| `light-wings`, `-7`, `-r` | be quiet! Light Wings 120 / 140: PWM high-speed (9 blades), PWM (`-7`, 7 blades) and the 140 mm Reverse (`-r`) | Rounded light ring standing round the opening, four thin lit arcs at the back, ridged blades, corner pads; the name is two-coloured on the black high-speed fans only | [be quiet!](https://www.bequiet.com/en-us/products/light-wings-120mm-pwm-high-speed) | Blades read from slanted pictures squared up on the screw holes |
| `light-wings-lx` | be quiet! Light Wings LX 120 / 140 PWM high-speed, PWM and Reverse, and the fans of the Light Loop, Light Loop IO LCD and Pure Loop 3 LX | Frosted ridged blades, name on a black cap | [be quiet!](https://www.bequiet.com/en-us/products/light-wings-lx-120mm-pwm-high-speed) || The Reverse is drawn with the same blades: be quiet! only shows it spinning |
| `tl-h12-x28`, `tl-h12-r9` | Thermalright TL-H12-X28 and TL-H12-X28-R9 | 28 mm; the R9 has 9 blades and a spun metal hub | [X28](https://www.thermalright.com/product/tl-h12-x28/), [R9](https://www.thermalright.com/product/tl-h12-x28-r9/) | |
| `tl-k12-r9`, `tl-c12c-x28` | Thermalright TL-K12-X28-R9 and TL-C12C-X28 | 28 mm, 9 blades; the K12 has lit arcs in the corners | [K12](https://www.thermalright.com/product/tl-k12-x28-r9/), [C12C](https://www.thermalright.com/product/tl-c12c-x28/) | |
| `tl-p12`, `tl-p12-s` | Fans of the Thermalright Frozen Warframe and Frozen Warframe Pro | 7 blades, a plate with thin rays round a brass centre; the S is lit | [Warframe](https://www.thermalright.com/product/frozen-warframe-360-black/), [Pro](https://www.thermalright.com/product/frozen-warframe-pro-360-black-argb/) | From pictures of the whole cooler |
| `tl-h12`, `tr-arc` | Fans of the Thermalright Grand Vision and Hyper Vision | 28 mm and lit, a dark plate in the hub; lit corners and a wide grooved hub | [Grand Vision](https://www.thermalright.com/product/grand-vision-360-black-argb/), [Hyper Vision](https://www.thermalright.com/product/hyper-vision-360-black-argb/) | From pictures of the whole cooler; blades under the lights are a best guess |
| `toughfan-ex` | Fans of the Thermaltake MAGCurve | The whole front face is lit, with dark pads in the corners; 9 blades | [Thermaltake](https://thermaltakeusa.com/products/magcurve-360-ultra-argb-sync-aio-liquid-cooler-cl-w453-pl12sw-a) | Measured from a straight-on picture |
| `swafan-ex` | Thermaltake SWAFAN EX and the fans of the MAGFloe | A wide lit ring on both faces between four corner blocks | [Thermaltake](https://thermaltakeusa.com/products/magfloe-360-ultra-argb-sync-aio-liquid-cooler-cl-w432-pl12sw-a) | Measured from a straight-on picture; the back is drawn like the front |
| `tt-uni` | The three-fan frame of the Thermaltake TH360 V3 and LB360 | Flat, with strokes that cross between the fans | [Thermaltake](https://thermaltakeusa.com/products/th360-v3-ultra-argb-sync-aio-liquid-cooler-cl-w474-pl12sw-a) | From angled pictures; the blades are the SWAFAN's |
| `galahad-rgb` | Fans of the Lian Li Galahad II Trinity and LCD | Lit blades, a black hub with a spun metal disc | [Lian Li](https://lian-li.com/product/galahad-ii-trinity/) | Hub and opening from a straight-on picture; blades are a best guess |
| `tl-n12-r9`, `tl-h12-15` | Fans of the Thermalright Phantom Spirit 140 / Frost Tower 140, and the 15 mm front fan of the Royal Knight 120 | 9 blades and a spun hub; 11 blades and the cube mark | [PS140](https://www.thermalright.com/product/phantom-spirit-140-black/), [RK120](https://www.thermalright.com/product/royal-knight-120-black/) | |
| `id-af125` | Fans of the ID-COOLING FROZN A410, A610 and A620 | Closed frame with long corner pads, 7 blades | [ID-COOLING](https://www.idcooling.com/product/detail?id=411) | |
| `ak-g2`, `ag300` | Fans of the DeepCool AK G2 coolers and of the AG300 (92 mm) | Slotted sides and thick rubber corners; plain | [AK500 G2](https://www.deepcool.com/products/Cooling/cpuaircoolers/AK500-G2-Wood-Grain-Top-Cover-CPU-Cooler/2025/21986.shtml), [AG300](https://www.deepcool.com/products/Cooling/cpuaircoolers/AG300-Single-Tower-CPU-Cooler-1851-1700-AM5/2022/16202.shtml) | |
| `cm-92` | Fan of the Cooler Master Hyper 411 Nano, 92 mm | Open frame webbed at the corners, 7 blades | [Cooler Master](https://www.coolermaster.com/en-global/products/hyper-411-nano/) | Blades read off an angled picture |
| `fk120-argb-grey` | Fans of the DeepCool LE240 and LE360 V2 | The FK120 ARGB with a grey logo | [LE360 V2](https://www.deepcool.com/products/Cooling/cpuliquidcoolers/LE360-V2-Liquid-CPU-Cooler-1851-1700-AM5/2025/20138.shtml) | |
| `id-tf12`, `id-tf12-argb` | Fans of the ID-COOLING FX240 / FX360 and their ARGB versions | Plain black or white; clear lit blades | [FX360](https://www.idcooling.com/product/detail?id=434), [FX360 ARGB](https://www.idcooling.com/product/detail?id=382) | |
| `id-af127` | Fans of the ID-COOLING SL240 / SL360 and the FROZN ARGB coolers | 27 mm, light ring round the blades | [SL360](https://www.idcooling.com/product/detail?id=402) | |
| `id-is67`, `id-a720` | Fans of the ID-COOLING IS-67-XT (15 mm) and FROZN A720 (140 mm) | Unlit | [IS-67-XT](https://www.idcooling.com/product/detail?id=395), [A720](https://www.idcooling.com/product/detail?id=441) | |
| `wonder-tornado` | Fans of the Scythe Mugen 6 Black Edition | 9 blades that sweep the other way, a wide hub, rubber blocks round the corners | [Scythe](https://www.scythe.co.jp/category/product/cpu-cooler/air-cooling/high-end/scmg-6000dbe/) | |
| `tl-uc36`, `tl-ub36` | Thermalright TL-UC36 and TL-UB36 | Three fans in one 25 mm frame. UC: a lit ring round each opening and the hub, mirrored lines in the sides. UB: lit arcs in the corners, one line round the sides | [UC36](https://www.thermalright.com/product/tl-uc36/), [UB36](https://www.thermalright.com/product/tl-ub36/) | UB36 blade curves, from the TL-K12 |
| `tl-m12q` | Thermalright TL-M12Q X3 and TL-M12QR X3 Reverse, and the Core Matrix Vision's fans | 7 blades, a light line along the top and bottom that breaks into dashes across the corners, two lit mirror sides | [Thermalright](https://www.thermalright.com/product/tl-m12q-x3/) | The two lit sides stand 2 mm proud on the real fan; drawn flush, so the frame is 120 mm both ways |
| `mobius-120` | Fan of the Cooler Master Hyper 212 3DHP | 7 blades that end in a ring turning with them, bare hub | [Cooler Master](https://www.coolermaster.com/en-global/products/hyper-212-3dhp-black/) | Drawn 2 mm smaller across the opening than the real one |
| `dark-rock-6`, `dark-rock-pro-6` | Front fans of those two coolers | Ridged blades, name on the hub; the frame is the cooler's own cover | [be quiet!](https://www.bequiet.com/en-us/products/dark-rock-6) | |

- They turn counter-clockwise seen from the front, as case fans normally do; no maker states it.
- Left out: cables and connectors, the small approval text on back labels, the Lian Li wireless receiver (it clips to one
  end of a row, not to each fan), and the marbled grain of the T30's plastic.
- The back labels of the white be quiet! and Thermalright fans are drawn like the black ones: no picture shows them.
- Fans without lights stay unlit whatever lighting is picked (`unlit` in `fanLookList.ts`).

Added 26 Dec 2026:

| Look | Fans | What is drawn | Source |
| --- | --- | --- | --- |
| `toughfan`, `toughfan-pro`, `toughfan-rgb`, `toughfan-ex-pro`, `toughfan-ex` | Thermaltake TOUGHFAN 12 / 14, Pro, RGB, EX Pro, EX ARGB Sync | Waisted frame with rubber corners (plain ones), lit faces and little windows in the sides (RGB, EX), steel and brass hub | [Thermaltake](https://thermaltakeusa.com)'s straight-on pictures. The Pro's blades are read off its back; the 140 mm fans follow the 120 mm ones |
| `pf120` | ASUS ProArt PF120 | Ribs in sunken corners, grooved sides, black cap with gold ring | [ASUS](https://www.asus.com/motherboards-components/cooling/proart/proart-pf120-fan-single-pack/); blades squared up from an angled picture |
| `p14-slim` | ARCTIC P14 Slim | 16 mm frame, slanting ribs in the corners | [ARCTIC](https://www.arctic.de/en/P14-Slim-PWM-PST/ACFAN00268A), straight-on |
| `tl-uc24`, `tl-ub24` | Thermalright TL-UC24, TL-UB24 | The 360 mm frames cut to two fans | [UC24](https://www.thermalright.com/product/tl-uc24/), [UB24](https://www.thermalright.com/product/tl-ub24/) |
| `bq-tf`, `bq-lp` | The fans of be quiet!'s top-down coolers | Round duct on one square plate; flat 92 mm frame | be quiet!'s pages |
| `antec-symphony` | Antec Symphony | Notched corners with grey arrows, lit rim, frosted blades | [Antec](https://www.antec.com/product/cooling/symphony-360-argb), straight-on |
| `antec-skeleton`, `antec-matrix` | Antec Skeleton, Skeleton Matrix (one piece) | Clear window with cut corners; one plain frame with spun metal hubs | [Skeleton](https://www.antec.com/product/cooling/skeleton360-argb), [Matrix](https://www.antec.com/product/cooling/skeleton-matrix-360-argb-black). Best guess: Antec only shows the blades spinning, so they are the Symphony's |
| `hyte-fp12` | HYTE THICC Q60 | 32 mm white square frame, black blades with the sunk H | [HYTE](https://hyte.com/store/q60); blades read between the tubes that cross them |
| `icemyst` | SilverStone IceMyst | Black frame with flat corners, seven pale blades, snowflake hub | A review photo at an angle, so blade angles are approximate |
| `m25-rgb-30` | Phanteks Glacier One 360M25 LCD | The M25 at the 30 mm Phanteks lists for this cooler | [Phanteks](https://phanteks.com/product/glacier-one-360m25-lcd-black/) |

## Colours

Each colour a fan is sold in is its own catalogue item (for example UNI FAN TL 120 Black and UNI FAN TL 120 White),
since the colours are sold as separate products. Each item's `col` in `parts.json` holds its one frame colour, and the
3D view draws the frame and blades in it. The lines and their colours are listed in `COLOUR_ITEMS`
(`packages/shared/src/colourItems.ts`); the looks in `fanLookList.ts` are listed once, by the first colour's slug.
Formula V Line sells every Air Fusion model, the 360 included, in black and white only (no rose gold as of Dec 2026).
Fans without `col` take their colour from their name, as before. Builds saved with the old colour choice open on the
matching colour item.

## Lighting

- **Off**: the light strips show as their frosted diffusers.
- **One colour**: every strip, ring and lit blade disc in the picked colour.
- **Rainbow**: a hue gradient, as addressable LEDs show it, not one flat colour. Strips carry a hue ramp along their
  length, offset fan by fan so a row reads as one long gradient; lit blade discs show a colour wheel round the hub.
  The viewer drifts both slowly (and not at all with reduced motion).

## Known limits

- Thickness: fans are drawn at their real thickness (the catalogue's `t`, or an AIO's `ft`: 28 mm TL, Air Fusion,
  SL V2 120 and Grand Vision fans, 30 mm Phanteks T30 and D30). A fan thicker than its position's outline moves into
  the case so its outer face stays against the wall or 1 mm off the radiator; `fit3d.test.ts` checks they add no fit
  problem that 25 mm fans in the same build don't have. The flat plan still draws every fan 25 mm.
- Width: the extra 2 to 4 mm of slide-in connectors on SL-INF and TL frames is left out, so fans sit in the usual
  120 / 140 mm slots.
- One-piece frames (FOBR 360, Air Fusion 3): the 3D view places case fans one by one, so each of the three fan
  positions draws its share of the frame and the shares meet as one piece. They only show as one piece where a
  position takes exactly three 120 mm fans, all switched on, and either all on a radiator or none; anywhere else the
  3D view draws plain fans, and the fan editor says why. Catalogue fans with `uni` can't be picked for a position
  that doesn't take exactly that many fans, and the compatibility check stops one picked under Case Fans when no
  position in the case does (a 2-fan spot is too short, a 4-fan spot's holes are spaced for single fans).
