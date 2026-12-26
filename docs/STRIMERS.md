# Strimers (lit extension cables)

The Cables tab puts a Lian Li Strimer on the motherboard's 24-pin, the processor's 8-pins and the graphics card's cable. They
are extensions the power supply's own cable plugs into, so any power supply takes them. They are saved with the build
(`strimers` in `BuildData`), not parts of the catalogue. The list is in `packages/shared/src/strimers.ts`.

## From the maker

Sizes, number of light guides and LEDs, part numbers and plugs are from Lian Li's pages for the
[Strimer Wireless](https://lian-li.com/product/strimer-wireless/) and
[Strimer Plus V2](https://lian-li.com/product/strimer-plus-v2/), read 26 December 2026. Both come with black and white clips.
The 12V-2x6 Strimer Wireless has a plug that turns a corner; in 3D the band leaves it flat along the card.

## Measured or guessed

- Light guides are 4.65 mm apart: twelve measure 55.8 mm across in the maker's straight-on picture of the 60 mm wide 24-pin.
- The clip's length along the cable (15.6 mm) is read off the same picture. The Plus V2's is a guess.
- The way each cable bends and the hole it goes through are typical, as for the plain cables (`POWER_CABLES.md`). A Strimer is a
  stiff flat band, so it first tries ways that bend in one plane, in line with its plug: an even arch into the tray for the
  motherboard and processor, and for the card a drop into the power supply's cover or a curve under the card. Where parts
  block those it eases over to one side, square at both ends, and only then takes the plain cables' ways. It uses one of the
  case's own openings where one is in line; elsewhere a hole is drawn, which the real case may not have there.
- Only the part in front of the tray is drawn. The far clip and plug are behind it.
- Where a band this wide has no clear way past the other parts, the plain cable is drawn and the Cables tab says so.
- The card's socket is worked out from its chip and power (`powerPlugs` in `gpuLookList.ts`), so the tab asks people to check.
  Cards with a single 8-pin have no Strimer.
- Lights have the fans' choices: off, rainbow or one colour. The real ones have many more effects.

## Prices and pictures

Prices are PLE's, read by hand from its product pages on 26 December 2026. Nothing refreshes them: look again at each `url`,
then change `cents` and `checked`. PLE doesn't list the Plus V2, so it has no price.

Pictures are Lian Li's own (see "Second source" in `PICTURES.md`); the CPU cable's was taken from PLE's page. PLE's pictures of
the GPU 3×8-pin show other models, so that one has a drawing instead.
