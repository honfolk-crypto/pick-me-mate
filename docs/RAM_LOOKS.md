# Memory looks

The 3D view draws every memory kit as its line's real stick:

- the circuit board: 144 contacts a side, the key notch where DDR4 or DDR5 has it, the clip notches and holes in both ends,
  memory chips, and the row of small resistors above the contacts;
- the heatspreader as two plates either side of the board, closed along the top, with its raised parts sloping in where the
  real ones do, and grooves, vents and patterns pressed into the surface;
- the names on both faces and on the top edge, laid on the surface itself so they follow every step;
- screws, and the light bar with the colours running along it where the kit has RGB.

Heights come from each kit's catalogue entry (`ht`, from the maker's spec page).

- Which line each kit belongs to: `apps/web/src/lib/ramLookList.ts` (matched on brand and name).
- What each line looks like: `apps/web/src/lib/ramDesigns.ts`. Each design is measured in the pixels of the picture it was
  read off, with the stick's own edges in that picture as its `frame`.
- Drawing: `apps/web/src/lib/ramStyles.ts`. Letters and marks: `apps/web/src/lib/ramLetters.ts`.
- Test: `apps/web/src/lib/ramStyles.test.ts`. Every catalogue kit has a look, every stick stays inside its length, height
  and 7 mm thickness with its contacts no deeper than the slot, and only RGB kits are lit.

To add a line: add its id and rule to `ramLookList.ts` and its design to `ramDesigns.ts`.

## Sources

Read by eye from these pictures; nothing is copied from them. The marks remain their owners' trademarks.

| Lines | Picture |
| --- | --- |
| Trident Z5, Z5 Neo, Trident Z Neo, Ripjaws V, Ripjaws M5, Flare X5 | gskill.com product pages: [Z5](https://www.gskill.com/product/165/374/1692167090), [Z5 Neo](https://www.gskill.com/product/165/390/1661410135), [Z Neo](https://www.gskill.com/product/165/326/1562839473), [Ripjaws V](https://www.gskill.com/product/165/184/1536110676), [M5](https://www.gskill.com/product/165/421/1735193644), [Flare X5](https://www.gskill.com/product/165/396/1673491242) |
| Ripjaws S5 | [LanOC](https://lanoc.org/review/pc-hardware/g-skill-ripjaws-s5-ddr5-6400-2x16?start=1) |
| Viper Venom | [LanOC](https://lanoc.org/review/pc-hardware/viper-gaming-venom-ddr5-rgb?start=1) (the RGB kit) |
| Crucial Pro | [APH Networks](https://aphnetworks.com/reviews/crucial-pro-ddr5-5600-2x16gb/2) |
| Crucial Pro Overclocking | [Windows Central](https://www.windowscentral.com/hardware/cpu-gpu-components/crucial-pro-oc-ddr5-ram-review) |
| Crucial (no heatspreader) | [APH Networks](https://aphnetworks.com/reviews/crucial-ct2k16g56c46u5-ddr5-5600-2x16gb/2) |
| The bare circuit board under every heatspreader | [APH Networks](https://aphnetworks.com/reviews/crucial-pro-ddr5-5600-2x16gb/2) (a Crucial Pro taken apart) |
| Corsair, Kingston FURY, XPG, Lexar, TeamGroup | The makers' pictures already in the catalogue (`apps/web/public/parts`) |

## Best guesses

- Viper Venom's top edge: only the RGB kit was seen, and the catalogue kit has no light. Its face is read off the RGB kit.
- The board under every heatspreader is laid out like the Crucial Pro's; DDR4 boards differ from the key notch only.
- Memory chips are drawn on both sides of every board that has a heatspreader, whatever the kit's size.
- The far side of each stick: the outline is mirrored, as it must be, but the same names are printed there.
- How far each part stands out from the plate, on every line.

## Known limits

- Names are drawn in one squared alphabet close to the makers' lettering, not in each maker's own. FURY and the viper's
  head are drawn by eye; Lexar and crucial use the site's font.
- The light runs through the whole rainbow on every RGB kit.
