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
| Trident Z5, Z5 Neo | gskill.com: [Z5](https://www.gskill.com/product/165/374/1692167090), [Z5 Neo](https://www.gskill.com/product/165/390/1661410135); both sides from KitGuru's Z5 RGB review |
| Trident Z Neo | [gskill.com](https://www.gskill.com/product/165/326/1562839473), Windows Central's review |
| Ripjaws V, M5, Flare X5 | gskill.com: [Ripjaws V](https://www.gskill.com/product/165/184/1536110676), [M5](https://www.gskill.com/product/165/421/1735193644), [Flare X5](https://www.gskill.com/product/165/396/1673491242); the M5's far side from KitGuru; the Ripjaws V's outline, slots and far side from [aphnetworks.com](https://aphnetworks.com), the name on its top edge from TweakTown |
| Ripjaws S5 | [LanOC](https://lanoc.org/review/pc-hardware/g-skill-ripjaws-s5-ddr5-6400-2x16?start=1), Tech4Gamers |
| Kingston FURY Beast, Beast RGB, Renegade | Kingston's own datasheets, which hold square-on pictures: KF560C30BBEK2-32, KF560C30BBEAK2-32, KF432C16BB1K2_32, KF564C32RSK2-32; Tech4Gamers (Renegade) |
| Vengeance RGB, Vengeance (DDR5) | StorageReview, YugaTech |
| Vengeance RGB Pro | Overclock3D |
| Vengeance LPX | Corsair's catalogue picture; the far side's label and the name on the top edge from thepcenthusiast.com |
| Dominator Titanium | Corsair's catalogue picture; the top edge and the far side from [Tom's Hardware](https://www.tomshardware.com/reviews/corsair-dominator-titanium-first-edition-ddr5-6600-c32-2x32gb-review) (the white First Edition) |
| Vulcan Z | TeamGroup's catalogue picture; the name on the top edge from [Tom's Hardware](https://www.tomshardware.com/reviews/t-force-vulcan-z-ddr4-3200-c16-memory-kit,6163.html) |
| Lancer, Lancer Blade RGB | KitGuru, Overclock3D |
| Lexar ARES RGB | LanOC, ThinkComputers |
| T-Force Delta RGB | wccftech, Tech4Gamers |
| Viper Venom | [LanOC](https://lanoc.org/review/pc-hardware/viper-gaming-venom-ddr5-rgb?start=1), ThinkComputers (both the RGB kit) |
| Crucial Pro | [APH Networks](https://aphnetworks.com/reviews/crucial-pro-ddr5-5600-2x16gb/2), and a pair in a board on Newegg Insider |
| Crucial Pro Overclocking | ThinkComputers (both sides, square-on), [Windows Central](https://www.windowscentral.com/hardware/cpu-gpu-components/crucial-pro-oc-ddr5-ram-review) |
| Crucial (no heatspreader) | [funkykit](https://www.funkykit.com/reviews/memory/crucial-32gb-ddr5-5600-memory-kit-review/3/), [APH Networks](https://aphnetworks.com/reviews/crucial-ct2k16g56c46u5-ddr5-5600-2x16gb/2) |
| The bare circuit board under every heatspreader | [APH Networks](https://aphnetworks.com/reviews/crucial-pro-ddr5-5600-2x16gb/2) (a Crucial Pro taken apart) |
| Others | The makers' pictures already in the catalogue (`apps/web/public/parts`) |

## The far side

Most sticks have two plates of the same shape, so the far one is the near one turned about. A design says which way:

- `twin`: the far side reads the same way as the near one, with the light, if any, running through both;
- `twist`: the near plate is high where the far one is low, and the light stands between them;
- neither: the outline is mirrored, as seen from behind.

`back` draws what is printed there, and `sticker` a flat label that bridges raised parts. Small print and codes on the makers'
stickers are drawn as marks that only look like print: no part or serial number is made up.

## Best guesses

- Viper Venom's top edge: only the RGB kit was seen, and the catalogue kit has no light. Its faces are read off the RGB kit.
- The board under every heatspreader is laid out like the Crucial Pro's; DDR4 boards differ from the key notch only.
- Memory chips are drawn on both sides of every board that has a heatspreader, whatever the kit's size.
- Far sides not seen, and drawn with the near side's names: the lines not named above.
- The Dominator Titanium's far side was seen on the white kit without lights; the black RGB one is assumed to be printed the same.
- The Crucial Pro's label is drawn on the far side only; the photo of it shows one side.
- How far each part stands out from the plate, on every line.

## Known limits

- Names are drawn in one squared alphabet close to the makers' lettering, not in each maker's own. FURY and the viper's
  head are drawn by eye; crucial uses the site's font. Lexar's
  is traced from a photo.
- The light runs through the whole rainbow on every RGB kit.
