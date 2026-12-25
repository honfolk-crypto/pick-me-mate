# Power supply looks

The 3D view draws every power supply as a unit rather than a plain box. Lengths come from each unit's catalogue entry.
Height and width are the ATX (86 × 150 mm) and SFX (64 × 125 mm) standard sizes.

## Measured units

All sixty-two units, 34 designs, are drawn side by side from pictures measured in mm: the fan side with its real hole pattern and
the fan behind it, the AC end, the cable sockets where they sit, and the print on the long sides.

- `psuLookList.ts` says which catalogue entry gets which design.
- `psuMeasured.ts` holds the designs. Numbers are mm from the top left corner of each side's picture.
- `psuKit.ts` has the shared parts: hole patterns, fan, wire grille, AC socket, switch, cable sockets, screws, print.
- `psuStyles.test.ts` checks that each stays inside its own size and that every unit has a look.

- `psuLabels.ts` has the specification labels, by maker.
- `psuInside.ts` has what shows through the grilles: the filter's coils and capacitors, heatsinks and transformer.

Hole spacing was measured from square-on review photos, so copy the numbers from a photo, not from a neighbour.
The holes are painted at 7 pixels a mm and cut out of the sheet by the picture, so the fan shows through them. The same holes
are drawn three more times within the next millimetre, which gives the sheet its thickness. The casing's edges are folded
over (1 mm), its paint has a fine grain, and each cable socket is a block of wells 6.5 mm deep with a pin in each. The photos
were only measured; none is in the repo. The names and logos are redrawn by eye and remain their owners' trademarks (the
Corsair and MSI dragon outlines are from Simple Icons, CC0).

On its own page each unit is turned so the side with its name faces the viewer and the cable sockets show beside it
(`psuPose` in `psuMeasured.ts`; units whose name is only on the far side are listed there). In a build nothing is turned.

A design can also say: `cut`, long edges cut at 45° (RMe, RMx); `cables.screws`, screws in the cable end; `oFirst`, the
switch's O at its top or left end. Print is left out where a socket or its notch sits. `pressed()` draws marks embossed in the
steel by their lit and shaded edges.

| Design | Units | Measured from |
| --- | --- | --- |
| `corsair-rme` | RM650e, RM750e, RM850e, RM1000e | [Hardware Busters](https://hwbusters.com/psus/), [Corsair](https://www.corsair.com/) |
| `corsair-rmx` | RM750x, RM850x, RM1000x (2024) | [Hardware Busters](https://hwbusters.com/psus/corsair-rm850x-atx-v3-1-psu-review/2/), [KitGuru](https://www.kitguru.net/components/power-supplies/zardon/corsair-rm850x-atx-v3-1-3rd-gen-2024-review/all/1/) |
| `corsair-sf` | SF750, SF850 and SF1000 Platinum | [Hardware Busters](https://hwbusters.com/psus/corsair-sf750-atx-v3-1-psu-review/2/), [KitGuru](https://www.kitguru.net/components/power-supplies/zardon/corsair-sf850-platinum-2024-psu-review/all/1/) |
| `corsair-shift` | RM850x, RM1000x SHIFT | [Hardware Busters](https://hwbusters.com/psus/corsair-rm1000x-shift-atx-v3-1-psu-review/2/) (the 1000W) |
| `corsair-shift-crystal` | HX1000i SHIFT Crystal | [Hardware Busters](https://hwbusters.com/psus/corsair-hx1000i-shift-crystal-1000w-atx-v3-1-psu-review/2/) |
| `corsair-cx` | CX650 | [Corsair](https://www.corsair.com/ww/en/p/psu/cp-9020278-na/cx-series-cx650-650-watt-80-plus-bronze-atx-power-supply-cp-9020278-na) |
| `msi-agl` | MAG A750GL, A850GL PCIE5 | [MSI datasheet](https://storage-asset.msi.com/datasheet/power-supply/au/MAG-A850GL-PCIE5.pdf), [Hardware Busters](https://hwbusters.com/psus/) |
| `msi-a1000gl` | MAG A1000GL PCIE5 | [Tech4Gamers](https://tech4gamers.com) (every side), [MSI datasheet](https://storage-asset.msi.com/datasheet/power-supply/tr/MAG-A1000GL-PCIE5.pdf) |
| `msi-a1000gl-2` | MAG A1000GL PCIE5 II | [MSI datasheet](https://storage-asset.msi.com/datasheet/power-supply/id/MAG-A1000GL-PCIE5-II.pdf) for the sticker and socket end; the rest as the first version |
| `msi-gls` | MAG A1000GLS PCIE5 | [Hardware Busters](https://hwbusters.com/psus/msi-mag-a1000gls-pcie5-atx-v3-1-psu-review/2/), [MSI datasheet](https://storage-asset.msi.com/datasheet/power-supply/es/MAG-A1000GLS-PCIE5.pdf) |
| `msi-bn` | MAG A650BN, A750BN PCIE5 III | [MSI datasheet](https://storage-asset.msi.com/datasheet/power-supply/us/MAG-A750BN-PCIE5-III.pdf) |
| `msi-mpg` | MPG A850G, A1000G PCIE5 | [Tom's Hardware](https://www.tomshardware.com/pc-components/power-supplies/msi-mpg-a1000g-pcie-5-psu-review), [MSI datasheet](https://storage-asset.msi.com/datasheet/power-supply/us/MPG-A850G-PCIE5.pdf) |
| `msi-meg` | MEG Ai1300P PCIE5 | [KitGuru](https://www.kitguru.net/components/power-supplies/zardon/msi-meg-ai1300p-pcie5-power-supply-review/all/1/) |
| `tt-gfa3` | Toughpower GF A3 850W | [Tom's Hardware](https://www.tomshardware.com/pc-components/power-supplies/thermaltake-toughpower-gf-a3-750w-psu-review) (the 750W) |
| `tt-bx1` | Smart BX1 650W | [Computer Lounge](https://computerlounge.co.nz/products/thermaltake-smart-bx1-650w-80-bronze-psu) |
| `asus-tuf` | TUF Gaming 850W Gold | [Tom's Hardware](https://www.tomshardware.com/pc-components/power-supplies/asus-tuf-gaming-850w-gold-power-supply-review) |
| `rog-aura` | ROG Strix 1000W Gold Aura | [ASUS](https://rog.asus.com/au/power-supply-units/rog-strix/rog-strix-1000g-aura-gaming-model) gallery |
| `giga-ud` | UD850GM PG5 V2 | [Hardware Busters](https://hwbusters.com/psus/gigabyte-ud850gm-pg5-v2-850w-atx-v3-1-psu-review/2/) |
| `deepcool-pn` | PN850M | [Hardware Busters](https://hwbusters.com/psus/deepcool-pn850m-atx-v3-1-psu-review/2/) |
| `seasonic-focus` | Focus GX-750, 850, 1000 | [Hardware Busters](https://hwbusters.com/psus/seasonic-focus-gx-850-v4-atx-v3-1-psu-review/2/), [KitGuru](https://www.kitguru.net/components/power-supplies/zardon/seasonic-focus-gx-1000-v4-2024-atx-3-review/all/1/) |
| `seasonic-core` | Core GX-650, 750, 850, 1000 ATX 3.1 | [KitGuru](https://www.kitguru.net/components/power-supplies/zardon/seasonic-core-gx-850-atx-3-review/all/1/), [Tom's Hardware](https://www.tomshardware.com/pc-components/power-supplies/seasonic-core-atx-3-gx-850-power-supply-review) (the ATX 3.0 one) |
| `seasonic-vertex` | Vertex GX-1000, 1200 | [Hardware Busters](https://hwbusters.com/psus/seasonic-vertex-gx-1200-psu-review/2/), [KitGuru](https://www.kitguru.net/components/power-supplies/zardon/seasonic-vertex-gx-1200-psu-review/all/1/) |
| `cm-mwe-gold-v3` | MWE Gold 750, 850 V3 | [Cooler Master](https://www.coolermaster.com/) |
| `cm-mwe-1050` | MWE Gold 1050 V2 | [Cooler Master](https://www.coolermaster.com/au/products/mwe-gold-1050-v2-atx-3-1.html) |
| `cm-v-sfx` | V850 SFX Gold | [TweakTown](https://www.tweaktown.com/reviews/10699/cooler-master-v850-gold-sfx-atx-3-0-80-plus-psu/index.html), [Tom's Hardware](https://www.tomshardware.com/pc-components/power-supplies/cooler-master-v-850-sfx-gold-atx-3-0-power-supply-review) (the ATX 3.0 one) |
| `cm-bronze-v3` | MWE Bronze 650 V3 230V | [Cooler Master](https://www.coolermaster.com/) |
| `bq-pp13` | Pure Power 13 M 750W, 850W, 1000W | [Hardware Busters](https://hwbusters.com/psus/be-quiet-pure-power-13-m-850w-atx-v3-1-psu-review/2/), [be quiet!](https://www.bequiet.com/en/powersupply/5933) |
| `bq-pp12` | Pure Power 12 850W | [OC3D](https://overclock3d.net/reviews/psus/be-quiet-pure-power-12-1000w-psu-review/2/) (the 1000W), [be quiet!](https://www.bequiet.com/en/powersupply/5253) |
| `nzxt-c` | C850, C1000, C1200 Gold | [Hardware Busters](https://hwbusters.com/psus/nzxt-c1000-atx-v3-1-psu-review/2/), [KitGuru](https://www.kitguru.net/components/power-supplies/zardon/nzxt-c1000-atx-3-1-psu-white-review/all/1/) |
| `nzxt-c750-core` | C750 Gold Core | [NZXT](https://nzxt.com/) |
| `lianli-sp` | SP750, SP850 | [Hardware Busters](https://hwbusters.com/psus/lian-li-sp850-sfx-psu-review-high-performance-through-fire/2/), [Lian Li](https://lian-li.com/product/sp850/) |
| `lianli-edge-gold` | EDGE Gold 750, 850, 1000, 1200 | [Hardware Busters](https://hwbusters.com/psus/lian-li-eg1000g-atx-v3-1-psu-review/2/) (the 1000W) |
| `sf-leadex` | Super Flower Leadex III Gold 850W White | [TechPowerUp](https://www.techpowerup.com/review/super-flower-leadex-iii-850-w/) (the black one) |
| `lianli-edge-platinum` | EDGE Platinum V2 1000, 1200, 1350 | [Hardware Busters](https://hwbusters.com/psus/lian-li-eg1000pv2-1000w-atx-v3-1-psu-review/2/) (the 1000W) |

## Units drawn from the standard shape

These have the standard casing, grille, vent, sockets and label, with something of their own (models in `psuStyles.ts`):

| Look | Units | What it shows | Source |
| --- | --- | --- | --- |
| `white` | Any white unit without a design of its own (none now) | White casing and label | Catalogue name |

Two shapes to know about:

- A Corsair SHIFT has its sockets on a long side. With the fan down and the AC end at the back of the case, that is the
  side behind the board, not the one facing the glass. On its part page it stands with the sockets up.
- A Lian Li EDGE is a 134 mm body with a 48 mm ledge, 19 mm thick, on the side away from the fan. The ledge is as wide as
  the body and its sockets face the same way as the fan.

## Best guesses

- The other wattages of the EDGE and SHIFT are drawn with the 1000W's sockets. "EG0750G" and so on, as printed on the EDGE
  units, follow the names in reviews of the 850W V2; only the 1000W's label was seen.
- The SHIFT Crystal's parts inside are the ones seen through its three clear sides, simplified. Its lights are drawn off.
- The ROG Strix Aura's eye is lit in the colours of ASUS's pictures and doesn't follow the build's lighting. The side away
  from its fan wasn't seen.
- **No picture of the AC end was found** for the MAG A1000GL PCIE5 II. It borrows the first A1000GL's. The Smart BX1's was only
  seen at an angle. The Pure Power 12's is straightened from the large picture on
  [be quiet!'s page](https://www.bequiet.com/en-fr/products/pure-power-12-850w), about 1 mm.
- The MWE Gold 1050 V2's AC end and specification label come from Cooler Master's gallery, partly from the
  [white ATX 3.0 version](https://www.coolermaster.com/en-global/products/mwe-gold-1050-v2-atx-3-0-white-version) of the
  same casing.
- One wattage was measured per design. The others in the line have the same sockets here, which isn't confirmed. The SF750
  has one 8-pin socket fewer than the SF850, as in its pictures.
- Where only one long side was seen, the other has a specification label, or the same print on both sides where the
  label is known to be elsewhere.
- Specification labels (`psuLabels.ts`) follow Hardware Busters' straight photos of the Corsair RMe, RMx and SF, MSI A850GL,
  A1000GLS and MPG A1000G, Seasonic Focus and Vertex, NZXT C1000, UD850GM, PN850M, Toughpower GF A3, Lian Li SP850, Lian Li EDGE 1000W and
  HX1000i SHIFT Crystal: layout,
  colours, and the amps and watts of each wattage reviewed there. A wattage nobody read keeps the layout with grey bars for its
  figures. The A1000GL, MEG, Core and C750 use their sister's layout, and its place on the A1000GL, MEG, Core, C750 and
  Toughpower is a guess. The others have a plain label with the usual headings. Warnings, addresses, part and serial numbers
  are marks that only look like print.
- The Pure Power 13 M's label side is taken from the Pure Power 12's, read on a photo of the 1000W. The amps on both are the
  ones be quiet!'s site gives for each wattage.
- Units with fixed cables end in a collar. On the part page the bundle leaves it and fades out (`psuCables.ts`), as in the
  makers' pictures; the number of wires and their bend are typical. In a build only the cut ends show. The collar's place is
  a guess on the MAG BN III and Smart BX1.
- The MSI MPG and MEG slots follow the real angle, width and spacing, but not each slot's length.
- The insides are one of four typical layouts, after TechPowerUp's photos of an open Leadex III, not the unit's own; the SHIFT
  Crystal has its own. Which wells of a socket have cut corners is typical too, not each socket's real keying.
- The white Leadex is measured from the black 2019 one. Super Flower's page for the white PCIe 5.1 version is gone, so its dark
  print, black screws and unchanged sockets are assumed.
- In a small case where the unit stands beside the board (NR200P), its AC end is drawn at the top. In a chamber behind the
  tray, its fan is drawn facing the panel behind the tray.
- The ROG strip's position and the EDGE step's depth (about 32 mm) are read from what the sources say, not measured.
- The insides of the SHIFT Crystal are typical parts, not that unit's layout.
