# Graphics card looks

The 3D view draws every graphics card as the real thing in its line's own look: a shaped shroud with deep round fan
wells, swept blades, a heatsink of separate fins with heat pipes, a slotted backplate with screws, the circuit board
with its gold slot contacts, detailed power sockets, a slot bracket with display outputs, and the lights where the card
has them. Sizes (length, height, thickness) and fan counts come from each card's catalogue entry, from the maker's spec
page. A maker's height takes in the slot contacts (checked against ASUS's straight-on pictures of the TUF and Astral), so
the shroud itself starts about 10 mm above the bottom.

- Models: `apps/web/src/lib/gpuStyles.ts` (the card and its bracket), `gpuShrouds.ts` (each line's front: outline, panels,
  facets, lines, light bars), `gpuShapes.ts` (shape helpers), `gpuBadges.ts` (logos on the fan hubs), `gpuFans.ts`
  (each line's blades), `gpuBacks.ts` (each line's backplate, and the names and marks on its top edge), `gpuTops.ts` (how
  far each line's shroud wraps down its top edge). Which line each card belongs to, its fans, plugs and
  edge lights: `gpuLookList.ts` (matched on brand and name, so a new card in a known line gets its look).
- Test: `apps/web/src/lib/gpuStyles.test.ts` (every catalogue card has a look and its own backplate, stays inside its size, leaves its fans open
  to the front, stays under 60,000 triangles, has lights only when the catalogue says it does, and gets the right power
  plugs for the checked cards).
- Lights follow the catalogue's `led`: a card the catalogue lists without lighting shows dull lenses.
- Fan openings must stay clear of each other: panels are cut 2.9 mm outside each opening, so keep fans 8 mm apart.

## Sources

The shape of each line's front follows the makers' own product pictures already on the site (`apps/web/public/parts/`),
looked at by eye, so panel positions are close but not measured. Sapphire's come from the straight-on pictures on its
own product pages, ZOTAC SOLID's from the pictures in the maker's brochure, and the Intel Limited Edition's from KitGuru's
photos. Other details come from reviews
that describe the card in words:

| Look | Cards | Source | Checked | Best guesses |
| --- | --- | --- | --- | --- |
| `fe` | NVIDIA Founders Edition | [LanOC RTX 5080 FE](https://lanoc.org/review/video-cards/nvidia-rtx-5080-founders-edition?start=2) | Thin bronze grey frame round two bays that meet in an X, satin black plates between them and round both long edges, 7 blade fans with rings, white light round each bay's tip, lit name at the far end of the top edge, two long grooves beside the 12V-2x6, slot bracket without vents | The socket is drawn flat; the real one is set at a slant. 5070 FE follows the 5080's photos |
| `asus-tuf` | ASUS TUF Gaming | [LanOC TUF RTX 5070 Ti](https://lanoc.org/review/video-cards/asus-tuf-gaming-rtx-5070-ti-oc?start=2), [TechPowerUp](https://techpowerup.com/review/asus-geforce-rtx-5070-ti-tuf-oc/4.html) | Warm dark grey plates with silver corners, closed ends on the top edge with a raised name plate between them and the lit TUF logo, 16-pin or 8-pin on the edge; grooved backplate, with AMD RADEON across on the RX 9070 and a flat plate on the RX 9060 XT (HWCooling) | Blade count |
| `asus-prime` | ASUS Prime | [LanOC Prime RTX 5070 Ti](https://lanoc.org/review/video-cards/asus-prime-rtx-5070-ti?start=2) | Flat plastic, white accent lines, 11 blades joined by a ring, no lights, recessed 16-pin, blow-through | |
| `asus-dual`, `asus-dual-silver` | ASUS Dual | Maker pictures | RTX 5050: plain black. RTX 5060, 5060 Ti and 5070: gloss black with silver panels round the lower half of the fans | |
| `rog-astral` | ROG Astral | [OC3D Astral RTX 5080](https://overclock3d.net/reviews/gpu_displays/asus-rog-rtx-5080-astral-review/2/), [HWCooling](https://www.hwcooling.net/en/asus-rog-astral-geforce-rtx-5080-oc-ed-brutalism-in-pc/2/) | Three front fans with chrome rings, a fourth fan on the back over the cut-out, a light bar along the whole top edge over a chrome REPUBLIC OF GAMERS strip, black fins | |
| `msi-gaming` | MSI Gaming Trio / Gaming | [HWCooling Gaming Trio RTX 5070 Ti](https://www.hwcooling.net/en/msi-geforce-rtx-5070-ti-gaming-trio-oc-plus-review-for-picky-users/2/) | Matt grey ends, brown see-through plates over and under the middle fan with three lit slashes, black brushed back with a foil dragon over the cut-out; two fan card: grey with moulded slashes | Slash colours |
| `msi-ventus` | MSI Ventus, Shadow (`msi-shadow`) | Club386 (Ventus 3X RTX 5070 Ti), HWCooling (Ventus 2X RTX 5060) | Silver plates with black between them, silver fan rings, names on the backplate's fold, dragon shield on the back, no lights | The 2X PLUS back and top edge follow the short 2X |
| `msi-suprim` | MSI Suprim | [HWCooling Suprim RTX 5080](https://www.hwcooling.net/en/msi-geforce-rtx-5080-suprim-soc-review-top-of-the-line/2/) | Slate frame with a warm silver blade across the middle that folds over the top edge, RGB near the fans, lit SUPRIM and gem, the gem also on the middle hub | |
| `msi-vanguard` | MSI Vanguard | [LanOC Vanguard RTX 5080](https://lanoc.org/review/video-cards/msi-rtx-5080-vanguard-soc-launch-edition?start=2), [HWCooling](https://www.hwcooling.net/en/msi-geforce-rtx-5070-ti-16g-vanguard-soc-review/2/) | Black and carbon bands between warm dark metal panels, claw-like fins by the first fan and ribs at the far corner, dull gold dragons in a ring on the hubs, a lit name plate over the fins, warm silver backplate with the dragon running off its top | |
| `sapphire-pulse` | Sapphire Pulse RX 9000 | [Pulse RX 9070 XT](https://www.sapphiretech.com/en/consumer/pulse-radeon-rx-9070-xt-16g-gddr6), [LanOC](https://lanoc.org/review/video-cards/sapphire-rx-9070-xt-pulse?start=2), HWCooling's [RX 9070](https://www.hwcooling.net/en/sapphire-pulse-amd-radeon-rx-9070-16gb-better-pay-more/2/) for that card's own back and top edge | Dark grey with red lines and louvres, 7-blade ringed fans, silver hubs with PULSE in a red ring, a ribbed block on the top edge, no lights, 8-pin plugs on the edge, big cut-out | |
| `sapphire-pulse-7` | Sapphire Pulse RX 7000 | the maker's pages in the catalogue | Two fans: grey rails round a black panel with red outlined bars. Three fans (RX 7900): slate with thin red lines. Dark hubs with PULSE in a red ring | Blade count |
| `sapphire-pure` | Sapphire Pure | [Pure RX 9070 XT](https://www.sapphiretech.com/en/consumer/pure-radeon-rx-9070-xt-16g-gddr6), [HWCooling](https://www.hwcooling.net/en/?p=226726) | White Pulse cooler with grey seams, PURE on white hubs, white backplate | |
| `sapphire-nitro`, `sapphire-nitro-96` | Sapphire Nitro+ RX 9000, RX 9060 XT | [Nitro+ RX 9070 XT](https://www.sapphiretech.com/en/consumer/nitro-radeon-rx-9070-xt-16g-gddr6), [TechPowerUp](https://techpowerup.com/review/sapphire-radeon-rx-9070-xt-nitro/4.html) | Warm grey perforated metal, plain silver hubs with the fox on the middle one, RGB behind a grille on the top edge with the fox and RADEON on plates, backplate cover hiding the power plug; the RX 9060 XT has a plainer backplate and one 8-pin showing under an arch (HWCooling) | |
| `sapphire-nitro-7`, `sapphire-nitro-79` | Sapphire Nitro+ RX 7000 | [OC3D RX 7900 XTX](https://overclock3d.net/reviews/gpu_displays/sapphire_rx_7900_xtx_nitro_review/2/), [OC3D RX 7800 XT](https://overclock3d.net/reviews/gpu_displays/sapphire_rx_7800_xt_nitro_review/2/), Club386's RX 7900 XTX and RX 7800 XT photos for the backs | One smooth silver grey plate; 11 blades with a sharp bend, middle fan mirrored; one long light with RADEON and the fox above the open fins; black bracket with woven slots | Exact slot pattern of the bracket |
| `gb-low` | Gigabyte RTX 5060 OC Low Profile | [ServeTheHome review](https://www.servethehome.com/gigabyte-geforce-rtx-5060-oc-low-profile-8g-mini-review/) | Plain black, three small seven blade fans with GIGABYTE on the hubs, knurled hollows between them; no backplate, so the bare board shows with its pale edge; flat top cover with a silver name plate; ribbed far end with the copper pipe tips above it and the one 8-pin facing out of it | |
| `gb-windforce` | Gigabyte WINDFORCE | [The FPS Review RTX 5080 WINDFORCE](https://www.thefpsreview.com/2026/04/27/gigabyte-geforce-rtx-5080-windforce-sff-16g-video-card-review/) | White stripes, cut-out at the end | Broad ribbed blades; ribs crossing two gaps, outlined plates with four slashes in the others; silver GIGABYTE plate on the top edge; no lights. The two fan front is from maker pictures |
| `gb-eagle` | Gigabyte EAGLE | HWCooling's RTX 5060 Ti EAGLE photos, maker pictures of the 5070 Ti, [The FPS Review](https://www.thefpsreview.com/2025/07/10/gigabyte-geforce-rtx-5070-eagle-oc-ice-sff-12g-video-card-review/) | Blue EAGLE in a dotted patch | Rounded, grained corners split by a slit, blue EAGLE on a dark band and black GIGABYTE on silver hubs, silver name plate and LED strip on the top edge, 16-pin. Where the strip sits on the three fan card is a guess |
| `gb-gaming` | Gigabyte GAMING (OC) | [HWCooling GAMING OC RX 9070 XT](https://www.hwcooling.net/en/radeon-rx-9070-xt-gaming-oc-gigabytes-affordable-choice/2/), [RTX 5070](https://www.hwcooling.net/en/gigabyte-geforce-rtx-5070-gaming-oc-review-quiet-on-cue/), [RX 9060 XT](https://www.hwcooling.net/en/gigabyte-rx-9060-xt-gaming-oc-review-right-on-target/2/), [RTX 5080](https://www.hwcooling.net/en/gigabyte-geforce-rtx-5080-gaming-oc-review-the-sweet-spot/2/) for the biggest GeForce cards | Speckled grey green black with a darker woven band above the fans, small blue grey top corners, dark blue hubs, seven broad blades (eleven slim ones on the RX 9060 XT, nine with short lights behind them on the biggest GeForce cards), slanted ribs and a slot above the fans, a plate that slides along the top edge with an ARGB strip under it, three 8-pin set in; GeForce, RX 9070 and RX 9060 XT each have their own backplate | |
| `aorus`, `aorus-elite` | AORUS Master, Elite | Maker pictures, [Pokde RX 9070 XT Elite](https://pokde.net/review/gigabyte-aorus-radeon-rx-9070-xt-elite-review) | Lit fan rings; the Elite has brushed wedges under the fans, a ribbed triangle at the bracket end, RADEON and AORUS on the top edge and three 8-pin | Edge light; the Master's side screen isn't drawn. Master front and edge from OC3D's and HWCooling's RTX 5080 photos |
| `zotac-solid` | ZOTAC SOLID | [ThinkComputers SOLID OC](https://thinkcomputers.org/zotac-gaming-geforce-rtx-5070-solid-oc-graphics-card-review/2/), The PC Enthusiast's RTX 5070 Solid review | Grey metal cut with slanted slits, ringed fans, tan hubs with the white horns, tan strip on the top edge, lit logo the only light, 12VHPWR mid-card, cut-out | |
| `zotac-amp`, `zotac-twin` | ZOTAC AMP, Twin Edge | [TechPowerUp RTX 5060 Ti AMP](https://www.techpowerup.com/review/zotac-geforce-rtx-5060-ti-amp-16-gb/) photos | AMP: warm grey ribbed front, tan hubs with white horns, gold printing on the back | Twin Edge: the AMP's shapes in plain greys; the White Edition has gold hubs and lines |
| `pny`, `pny-slim`, `pny-argb` | PNY | Maker pictures | Satin grey round the middle fan, glossy black over the outer ones, ribs in the gaps; outlined PNY plate on the top edge; two-tone two-fan Slim, redrawn from PNY's straight-on pictures | On the EPIC-X the ribs, the arcs round the outer fans and the name are lit |
| `xfx-swift` | XFX Swift | [TechPowerUp Swift RX 9060 XT](https://www.techpowerup.com/review/xfx-radeon-rx-9060-xt-swift-oc-16-gb/4.html) | Mostly black soft plastic, lit XFX logo at the end of the top edge, big cut-out | |
| `xfx-quicksilver`, `xfx-mercury` | XFX | XFX's own pictures | | Black fronts with long facets, XFX's moulded name and a wide gap in the backplate round the plugs; Mercury's light runs along the top edge |
| `asrock-steel-legend` | ASRock Steel Legend | [LanOC Steel Legend RX 9070 XT](https://lanoc.org/review/video-cards/asrock-rx-9070-xt-steel-legend?start=2) | Light grey and white split at an angle, see-through ringed fans lit from the hub, a framed lit sign held by two screws on the top edge, the backplate folding over that edge, printed white backplate with cut-outs, black 8-pin sockets | The Arc card's back is the Radeon's with its own name |
| `asrock-challenger`, `asrock-taichi` | ASRock | Club386 (Arc B570) and LanOC (RX 9060 XT) for the Challenger, Club386's Taichi review for its top edge and back | Challenger: light bar along the top edge's front by the bracket, name plate, striped back that differs between Arc and Radeon. Taichi: satin plates reaching in from the corners as an X, black panels with gold traces, a clear lit middle fan that is a mirror image, a black glass arrow with a lit outline and name on the top edge (Club386); back from [ocinside.de](https://www.ocinside.de)'s RX 7900 XTX Taichi photos, with slanted slots over the fins and the plug set down in a gap | The Taichi's blade count; the RX 9070 XT Taichi follows the RX 7900 XTX's back and end |
| `intel-le` | Intel Arc Limited Edition | [KitGuru B580 LE](https://kitguru.net/components/graphic-cards/dominic-moass/intel-arc-b580-limited-edition-review/2), [OC3D B580 LE](https://overclock3d.net/reviews/gpu_displays/intel-arc-b580-gpu-review/2/) | All matte black, soft raised squares round the fans, a slim window along the top edge with "intel ARC" printed beside the 8-pin, cut-out in the back | |

## Fans and fronts

`gpuFans.ts` holds each line's fan: number of blades, how far they sweep, how wide they are at the hub and tip, whether a
ring joins the tips, the hub's size and whether the middle fan is a mirror image spinning the other way (ASUS Prime and
TUF, Gigabyte, AORUS and others). These were counted and measured on straight-on photos. The fronts of the TUF, Prime,
Dual, Astral, PNY, MSI Ventus, Gigabyte, AORUS, Sapphire Pulse and Pure, XFX, Challenger and Steel Legend were redrawn over
photos of the real card (`photo()` in `gpuShrouds.ts` turns photo positions into millimetres). The photos came from the
makers' own pages (ASUS, PNY, XFX, Gigabyte), LanOC, OC3D and ThinkComputers. As with the backs, we only looked at them.

## Power plugs

Cards checked in a review use what the review says. The rest follow the usual rule: GeForce cards of 240 W or more a
16-pin, under that one 8-pin; Arc one 8-pin; Radeon up to 160 W one 8-pin, under 320 W two, more three. Nitro+ and
Taichi Radeon cards use a 16-pin (hidden under the cover on the Nitro+).

## Fan badges

`gpuBadges.ts` draws the mark on each fan's hub, fan by fan, as in the makers' pictures (TUF: wings, ASUS, wings; Gaming
Trio: dragon on black, silver, black). The ASUS, ROG and MSI dragon outlines come from [Simple Icons](https://simpleicons.org)
(CC0; the marks remain their owners' trademarks). TUF, PNY, XFX, AORUS, Taichi, Steel Legend and Gigabyte's G are redrawn
by eye, as are Sapphire's PULSE, PURE and fox and ZOTAC's horns. A hub is marked only where a picture shows a mark: the
Founders Edition, Intel, Suprim and the outer Nitro+ hubs are bare metal on the real cards. The Vanguard uses the standard MSI dragon in place of its own dragon head, and
the Suprim's faint etching is left out.

## Backplates and top edges

`gpuBacks.ts` draws each line's backplate over a straight-on photo: positions are the photo's own pixels, with the
bracket on the left and the slot contacts at the top, and `box` is the plate in that photo. The card model turns them into
cut-outs, slots, the sprung bracket behind the chip, screws and printing. Where a line's two-fan card has another plate it
is drawn from its own photo (`from`). The photos are the "The Card" pages of TechPowerUp's reviews and the makers' own
product pages (PNY, Sapphire Pure, ASUS Dual, XFX, Gigabyte, MSI Shadow). We only looked at them: none is stored here, and
nothing is copied from another site's 3D models.

ASUS and PNY sell one name with different coolers from chip to chip, so their backs, plug places and top edges are drawn
chip by chip from the makers' own pages (`chips`, and `gap` by chip). A chip without its own entry uses the line's general
one. PNY's single fan card has its own back from PNY's pictures. The Gigabyte Gaming RTX 5070 Ti and 5090 follow the 5080.

Sapphire's site (its pictures too) and TechPowerUp ask automated tools to stay away, so don't fetch from them: for
Sapphire use HWCooling, OC3D, Club386 and LanOC.

The Nitro+ RX 9070 is drawn with the clip-on cover it ships with, which hides the power plug. Its cable
leaves the edge that faces the motherboard, near the far end, and goes straight back to the tray (HWCooling's photos), so it
can't be seen past the card and no cable is drawn.

The top edges were drawn from photos taken at an angle (OC3D: Astral, Suprim, Nitro+ RX 9070 XT, AORUS Master RTX 5080,
and MSI's stand at CES 2025; ThinkComputers: Gaming Trio RTX 5070 Ti), so the names and the open part over the fins are placed to within
a few millimetres. The Founders Edition is the one look missing from
`gpuTops.ts`: its edge is built with the rest of its frame (`founders()` in `gpuStyles.ts`). Where the AORUS Master's edge display sits along
the band is a guess. The bracket's air
holes come in a few kinds (`ventsFor`): rounded bars, PNY's triangles, ASRock's slanted slots, the Nitro+ RX 7000's woven
slots, and none on the Founders Edition.

## Far ends

The end that faces the front glass is in `gpuEnds.ts`, one entry per line, read off reviewers' end-on photos (mostly HWCooling). PNY's three fan cards, XFX, Steel Legend and Challenger stop short there and show the heatsink. The Nitro+ RX 7000 (HWCooling's RX 7800 XT) is closed: its backplate bends round the end to a seam, with two screws. The Taichi (ocinside.de, Club386), PNY's slim cards (PNY's own pictures) and the Gigabyte low profile (ServeTheHome) show the heatsink's end plates and pipe tips (`sink`). The AORUS Master stays plain, as no clear photo of its end was found.

## The power cable in a build

`powerCables()` in `scene3d.ts` brings the card's cable up from below, as builders route it: out of the case's own opening
nearest the socket (the tray, or the power supply's cover, as recorded in `CaseKit.cableHoles` while the case is drawn), under
the card and up past its edge to the socket. Openings behind the board, too small for the cable, meant for a fan or along the
glass don't count. Where none is clear a hole is drawn beside or below the board, or in the cover. Only when nothing below is
clear (fans in every place, glass close to the card, an upright card) does it come from above the card, and with no way at all
it is left out.

## Under the fins

Fins darken a little way in, as they shade each other in a real stack. Backplate windows look through them to the heat pipes and the fan. Over the board the fins stand clear, so chokes, capacitors and two bent pipes show from the top edge, as in the straight-on photos. The order of those small parts is a general one, not each board's own.

## Known limits

- Small board parts, heat pipes and the number of fins are generic, not each card's own. Lettering is in a plain typeface
  close to the maker's, not its own.
- A rainbow light runs in one spread of colours along the card; a maker's own light patterns aren't copied.
- Display outputs are the usual set (three DisplayPort, one HDMI; fewer on low cards), not each card's list.
- White cards (White Edition, Pure, Steel Legend) are drawn a little under full white so their edges show.
