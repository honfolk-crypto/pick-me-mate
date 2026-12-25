# Riser cables and GPU brackets

A graphics card that stands upright behind the glass is joined to the motherboard by a riser cable. It either comes with the
case or is sold separately with a bracket. Both are drawn in the 3D view.

## Riser cables

`apps/web/src/lib/riser.ts` draws the plug in the motherboard's slot, the flat ribbons, and the slot the card pushes into.
`riserCurve()` picks the bend: of the ways that stay clear of the board, its heatsinks and the back of the card, the one
nearest the cable's real length. `caseRiser()` lists the cases whose own cable is known from photos:

| Case | Cable | Source |
|---|---|---|
| HYTE Y40, Y60, Y70 | three black ribbons, down from under the bar over the slot | HYTE's pictures and reviewers' photos |
| Lian Li SUP 01 | five ribbons in the case's colour, from under the cover into the tray's opening | Lian Li's pictures and CAD |

These show even before a card or board is picked for the HYTE cases, since they are fixed in the case. Small sandwich cases
(A4-H2O, Terra, Era 2, Mood, Q58, TR100, Ridge, H2 Flow, Ncore 100) draw their own risers with the case. Any other
upright card gets a plain black ribbon cable, 200 mm long.

## Bracket kits

The list is in `packages/shared/src/gpuKits.ts`, the models in `apps/web/src/lib/gpuKitModels.ts`. Each comes in black and white.

| Kit | Maker's numbers used | Read from the maker's pictures |
|---|---|---|
| [Phanteks Premium Vertical GPU Bracket Gen5](https://phanteks.com/product/premium-vertical-gpu-bracket-gen5-black/) | 220 mm Gen5 cable, seven slots, cards to 365 mm | shape, 28 mm forward |
| [Lian Li 4 Slots Vertical GPU Kit (VG4v4)](https://lian-li.com/product/multi-direction-vertical-gpu-bracket/) | 200 mm Gen5 cable, six slots, cards four slots thick, 31 mm forward, bracket 168.6 x 147.5 x 234.9 mm | shape |
| [Cooler Master Vertical Graphics Card Holder Kit V3](https://www.coolermaster.com/en-global/products/vertical-gpu-holder-kit-v3) | 165 mm Gen4 cable, four slots, cards three slots thick, 249 x 148.1 x 141.8 mm closed | shape, 30 mm forward |
| [NZXT Vertical GPU Mounting Kit PCIe 5.0](https://nzxt.com/products/vertical-gpu-mounting-kit-pcie-5-0) | 175 mm Gen5 cable, five slots | shape, 25 mm forward |

A kit is offered where the catalogue records a vertical mount without its own riser (`gm` with `riser: 0`) and the case has
enough card slots. If the case's maker names one of these kits, that one is used until another is picked. Kits carry no price
and are not part of the total: they aren't in the parts catalogue.

## Guesses and limits

- Where a kit holds the card is worked out the same way for all four: its back 78 mm off the motherboard, its lower edge at the
  seventh slot, or just above the power supply cover or floor fans if those are higher. The kits can be moved a slot or two; ours don't.
- They are drawn straight. The tilted positions of the Phanteks and Lian Li kits are not.
- Not drawn: Lian Li's extra arm that screws to the motherboard, the cables of the light strips, Cooler Master's rubber pads and
  the lettering behind the card (cut through the plate on Cooler Master's, embossed on Phanteks').
- Cases with no vertical mount in the catalogue are not offered a kit. Some of them do take one, if the bars between their
  slots come out, but the catalogue doesn't say which.
- Corsair's and Montech's kits are missing: their sites refuse automated visits.
- Makers' pictures and manuals were used for measuring only.
