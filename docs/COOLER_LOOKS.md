# Air cooler looks

The 3D view draws every air cooler in the catalogue (101 entries, 72 designs) from its own measurements: the fin stacks
with their real count and cut-outs, heat pipes, base, top cover and print, wire clips, and the fans it is sold with.

- `apps/web/src/lib/coolerLookList.ts`: which catalogue cooler uses which design, and in which finish. No three.js in
  it, so the parts picker can use it.
- `apps/web/src/lib/coolerMeasured.ts`: the designs (`DESIGNS`, mostly numbers) and the code that builds them.
- `apps/web/src/lib/scene3d.ts`: turns the cooler to the case and adds its fans.
- Tests: `coolerMeasured.test.ts`, and the overlap checks in `scene3d.test.ts`.

## Sources

The project's cooler research (23 Dec 2026): makers' scaled drawings (Thermalright, DeepCool, ARCTIC, be quiet!),
straight-on product pictures (Noctua, Cooler Master), and reviews for the Dark Rock Pro 5, Dark Rock 5 and Fuma 3.
Heights and depths are within about 1 mm where a drawing exists and 2 mm for Noctua. No maker picture is in this
repository. Names on the covers and hubs are redrawn by eye and remain their owners' trademarks.

## How it is laid out

As if the cooler stood on a table with its front fan towards you: x across the fan, y up from the board, z towards you.
In a case that is x up, y towards the glass, z towards the front.

- The overall height runs from the board to the catalogue's `h`, as before, so the 3D view agrees with the case check.
- Fins that would reach over the memory are cut short of it. A front fan slides up over tall memory: by the maker's
  figure where we have one (`rc`), otherwise just clear of it.
- A cooler too tall for the case is squeezed into it; the compatibility check says it doesn't fit.
- The NH-D15S, NH-D15 G2 and Fuma 3 sit to one side of their base, away from the graphics card. They lean less where
  top fans leave no room.
- Wide coolers list how far they reach towards the graphics card (`air.gp`). With the board's socket to slot distance
  (`sd`) the checks say when one runs into the card, or comes within 4 mm of it. That matches Noctua's own warning for
  the NH-D15 and NH-U14S on the [B850M Pro RS WiFi](https://www.noctua.at/en/compatibility/by-components/motherboards/asrock-b850m-pro-rs-wifi),
  and the NH-P1 [covering the first slot](https://www.tomshardware.com/pc-components/case-fans/noctua-nh-p1-review) on AMD boards.
- The NH-L12S and NH-L12Sx77 have the fan under the fins, as Noctua pictures them (70 and 77 mm tall). Over memory too
  tall for that it goes on top. The catalogue keeps Noctua's figures with the fan on top (86 and 93 mm) for the case
  check, which is the safe side.

## Fans

New looks in `fanMeasured.ts`: Thermalright TL-C12W, TL-C12C-X28, TL-K12, TL-K12-X28-R9, TL-H12-X28 / TL-HD13-X28,
TL-H12-X28-R9 and TL-E12B V2, COGAGE CG-T12, Cooler Master's Hyper 212 fan and MF120 Halo2, ID-COOLING's two, be quiet!
Pure Wings 2 and the Dark Rock Elite's front fan, Scythe Kaze Flex II. The rest were there already.

Noctua coolers use Noctua's own fan models (`coolerCadFan`, `noctuaFan` in `cadModels.ts`; see `CAD_MODELS.md`), in the
real beige and brown, or black for chromax.black. Until a model has loaded a plain fan in the same colours is shown.
Not Noctua's own files: the NF-A9 and NF-A9x14 are the NF-A14 and NF-A12x15 scaled down, and the round frames of the
NH-D15 G2 and NH-D12L fans are drawn here round the square fan's blades.

## Added from makers' straight-on pictures (25 Dec 2026)

| Cooler | Source | Best guesses |
| --- | --- | --- |
| be quiet! Dark Rock 6, Dark Rock Pro 6 | [be quiet!](https://www.bequiet.com/en-us/products/dark-rock-pro-6)'s scaled side, front and top pictures | Fin count, depth of the channel in the cover, the base under the fins. The P/Q speed switch is left out |
| be quiet! Pure Rock Slim 2 and 3, Dark Rock Slim, Shadow Rock Slim 2 | be quiet!'s scaled side, front and top pictures ([Pure Rock Slim 3](https://www.bequiet.com/en-us/products/pure-rock-slim-3) and the others' pages) | Fin counts; how far across the Shadow Rock Slim 2's inner pipes stand; its and the Dark Rock Slim's fan blades are the Light Wings ones, which look the same |
| Thermalright Phantom Spirit 140, Frost Tower 140, Royal Knight 120 (black and white) | Drawings and pictures: [PS140](https://www.thermalright.com/product/phantom-spirit-140-black/), [FT140](https://www.thermalright.com/product/frost-tower-140-black/), [RK120](https://www.thermalright.com/product/royal-knight-120-black/) | Fin count. The 140 mm middle fan has the front fan's blades |
| Thermalright Phantom Spirit 140 Digital, Royal Knight 120 Digital (black and white) | Drawings and pictures: [PS140 Digital](https://www.thermalright.com/product/phantom-spirit-140-digital-black/), [RK120 Digital](https://www.thermalright.com/product/royal-knight-120-digital-black/). Same heatsinks and fans as the plain versions | |
| Thermalright Peerless Assassin 140 SE | [Drawing and pictures](https://www.thermalright.com/product/peerless-assassin-140-se/) | The Peerless Assassin 140's cover, painted the same |
| Thermalright AXP90-X47, AXP90-X53, AXP120-X67 (every colour) | Drawings and pictures: [X47](https://www.thermalright.com/product/axp90-x47/), [X53](https://www.thermalright.com/product/axp90-x53/), [AXP120](https://www.thermalright.com/product/axp120-x67/). They have their own `low` design in `coolerMeasured.ts` | Fin count, the arms to the screws. The end plates of the AXP90 face up and down in the case |
| Thermalright Assassin King 120 SE and SE ARGB, Burst Assassin 120, Peerless Assassin 120 Mini | Drawings and pictures: [AK120](https://www.thermalright.com/product/assassin-king-120-se/), [BA120](https://www.thermalright.com/product/burst-assassin-120/), [PA120 Mini](https://www.thermalright.com/product/peerless-assassin-120-mini-black/) | Fin count |
| ID-COOLING FROZN A410, A610, A620 BLACK | Drawings with sizes, and pictures: [A410](https://www.idcooling.com/product/detail?id=411), [A610](https://www.idcooling.com/product/detail?id=412), [A620](https://www.idcooling.com/product/detail?id=410) | Fin count and where the pipes meet the fins. The ARGB versions (2 mm deeper) are in the notes |
| DeepCool AG300, AG400, AG500 | Scale drawings on the maker's pages: [AG300](https://www.deepcool.com/products/Cooling/cpuaircoolers/AG300-Single-Tower-CPU-Cooler-1851-1700-AM5/2022/16202.shtml), [AG400](https://www.deepcool.com/products/Cooling/cpuaircoolers/AG400-BK-ARGB-120mm-CPU-Cooler-1851-1700-AM5/2022/16085.shtml), [AG500](https://www.deepcool.com/products/Cooling/cpuaircoolers/AG500-Performance-CPU-Cooler-1851-1700-AM5/2022/16250.shtml) | The AG300's spring clip is drawn as the general bracket; its fan blades are read off an angled picture |
| Cooler Master Hyper 212 Halo White, Hyper 622 Halo black and white, Hyper 411 Nano | Straight-on pictures: [212 Halo](https://www.coolermaster.com/en-global/products/hyper-212-halo-white/), [622 Halo](https://www.coolermaster.com/en-global/products/hyper-622-halo-white/), [411 Nano](https://www.coolermaster.com/en-global/products/hyper-411-nano/) | The 411's arms hold the fan as pictured; the plate behind the fan is left out |
| Cooler Master Hyper 620S, Hyper 212 Spectrum V3, Hyper 212 Black Edition, Hyper 612 APEX (black and white), MasterAir MA824 Stealth | Straight-on side and top pictures: [620S](https://www.coolermaster.com/en-global/products/hyper-620s/), [Spectrum](https://www.coolermaster.com/en-global/products/hyper-212-spectrum-v3/), [Black Edition](https://www.coolermaster.com/en-global/products/hyper-212-black-edition/), [612 APEX](https://www.coolermaster.com/en-global/products/hyper-612-apex/), [MA824](https://www.coolermaster.com/en-global/products/masterair-ma824-stealth/) | Pipes and rails inside the APEX; its front frame is cut short over tall memory, the real one can't be |
| DeepCool AG400, AG500 and AG620 Digital | Bodies as the plain ones, total height from the maker | How deep the cap reaches over the fins |
| DeepCool AK400 G2, AK500 G2, AK620 G2 | Straight-on side pictures: [AK400](https://www.deepcool.com/products/Cooling/cpuaircoolers/AK400-G2-Wood-Grain-Top-Cover-CPU-Cooler/2025/21908.shtml), [AK500](https://www.deepcool.com/products/Cooling/cpuaircoolers/AK500-G2-Wood-Grain-Top-Cover-CPU-Cooler/2025/21986.shtml), [AK620](https://www.deepcool.com/products/Cooling/cpuaircoolers/AK620-G2-Wood-Grain-Top-Cover-CPU-Cooler/2025/21864.shtml) | Where the pipes meet the fins (under the wood). The wood grain is our own drawing |
| ID-COOLING FROZN A410, A610 and A620 ARGB WHITE | Drawings with sizes, and pictures: [A410](https://www.idcooling.com/product/detail?id=438), [A610](https://www.idcooling.com/product/detail?id=436), [A620](https://www.idcooling.com/product/detail?id=437) | The light pattern in the cap |
| ID-COOLING FROZN A720 BLACK, IS-67-XT black and white | Drawings with sizes, and pictures: [A720](https://www.idcooling.com/product/detail?id=441), [IS-67-XT](https://www.idcooling.com/product/detail?id=395) | Pipe positions inside the fins; how the fan clips are bent |
| Scythe Mugen 6 Black Edition | [Scythe](https://www.scythe.co.jp/category/product/cpu-cooler/air-cooling/high-end/scmg-6000dbe/)'s front, side and top pictures | Fin count. scythe-eu.com no longer belongs to Scythe, so link to scythe.co.jp |
| Cooler Master Hyper 212 3DHP Black | [Cooler Master](https://www.coolermaster.com/en-global/products/hyper-212-3dhp-black/)'s front, side and top pictures | Width of the fins (hidden behind the fan) |

The cover round the front fan of the Dark Rock 6 pair is part of the cooler (`shroud` in `coolerMeasured.ts`) and moves with
the fan when tall memory pushes it up. The real one can't move: be quiet! gives 49 mm of room for memory on the Pro 6.

## Top-down and fanless coolers (26 Dec 2026)

| Cooler | Drawn from | Read off by eye |
| --- | --- | --- |
| be quiet! Dark Rock TF 2, Shadow Rock TF 2, Shadow Rock LP, Pure Rock LP | be quiet!'s product pages ([Dark Rock TF 2](https://www.bequiet.com/en-us/products/dark-rock-tf-2), [Shadow Rock TF 2](https://www.bequiet.com/en-us/products/shadow-rock-tf-2), [Shadow Rock LP](https://www.bequiet.com/en-us/products/shadow-rock-lp), [Pure Rock LP](https://www.bequiet.com/en-us/products/pure-rock-lp)): sizes from the tables, the rest from the pictures | Fin counts, pipe bends, and the room over the memory slots of the two Shadow Rocks (`underEst`) |
| Noctua NH-P1 | [Noctua's page](https://noctua.at/en/nh-p1/specification) and its side and three-quarter pictures | Pipe bends |

A top-down cooler reaches over the memory. `under` in the catalogue is the room it leaves there, and the compatibility
notes say so when the memory is taller. The Dark Rock TF 2's lower fan is left out of the drawing over memory taller than
its 49 mm, as be quiet! allows. The NH-P1 is sold without a fan (`fans: []`), so it moves no air in the airflow view. In a sample of 36
cases it ran up to 25 mm into the rear fan on Mini-ITX boards in 22, and up to 5 mm on bigger boards in a few; the Dark
Rock TF 2 did so on Mini-ITX in 8. Both say so in their notes. No fit rule blocks it, as the fan can be left out.

## Left out

- DeepCool Assassin IV: its outer shell would run into the memory on most boards in the 3D view.

## Best guesses

| Cooler | What is not confirmed |
| --- | --- |
| FROZN A620 PRO SE | No straight-on picture: tower depth, gap and heights follow the Peerless Assassin 120 SE. Caps and fan are drawn by eye from ID-Cooling's angled pictures |
| Dark Rock 5 | Only its overall size is published: fins follow the Dark Rock Pro 5 |
| NH-D9L, NH-C14S | Tower depth, and thickness of the fin block |
| NH-U14S, Dark Rock 5 | How far the tower sits from the middle of the base (drawn centred) |
| Phantom Spirit 120 Vision EVO | One picture and a drawing. The picture on its screen is an example |
| Digital displays | Readings are examples, as in the makers' pictures. Thermalright's screens read from the side, so they stand upright in a case |
| Fuma 3 | Fin count and heights by eye |
| SE-214-XT | Fin count by eye. Pipe ends and top plate are read from the maker's picture from above. The real fan's lights are fixed (ID-Cooling calls them Random Spectrum); here they take any colour |

On a Mini-ITX board in the Lian Li A3-mATX, the deepest single towers (AK500, Fuma 3, NH-D15S) are drawn up to 5 mm into
the rear fan's frame. Whether they touch in the real case is not known; the compatibility check has no figure for it.
