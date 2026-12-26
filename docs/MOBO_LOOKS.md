# Motherboard looks

Every catalogue board (145) is drawn from its own measurements and wears its own photo: covers, sockets, slots, plugs,
headers, chokes and capacitors sit where they are on the real board, in their real outline.

- **Layouts:** `apps/web/src/lib/moboLayouts.json`, one line per board, explained in `moboLayout.ts`. Millimetres from
  the board's top rear corner: x from the rear I/O edge, y down.
- **Model:** `apps/web/src/lib/moboTraced.ts`. Each part is extruded in its outline to its height. What faces the
  camera wears the photo; the sides are plain, in a colour read from the photo near the cover's edge. A tall part's
  picture is spread or leaning in the photo, and the model takes that back out (`k`, `cam`, `shift`).
- **Small shapes:** `apps/web/src/lib/moboDetail.ts`: hollow power plugs with their pins, header pins, SATA and USB 3
  sockets, rear ports, heatsink fins and the painted underside. Each has the usual shape of its kind, put where the
  layout says. `plugKind` tells what a box is from the size and height the importer gives it. Things of one height and
  colour share a mesh, which keeps each one's floor space (`rows`) for the fit tests.
- **Screw holes** go through the board at the standard places (`boardHoles.ts`).
- **Photos:** `apps/web/public/boards/<board>.webp`, 4 to 7 px per mm (as sharp as the maker's own) with 8 mm of room
  round the board (`boardPhotos.ts` loads one when its board is shown; until then the shapes show in plain colours).
  The photo is its own bump map: grooves, fins, screws and printing catch the light, and the darker lies deeper.
- **Rear ports:** `ports` in the layout, drawn on the board itself by `rearPorts`, and in the case's I/O opening by
  `ioShield` in `caseParts.ts`. 128 boards also have the maker's picture of them, seen straight from behind, in
  `public/boards/rear/` (`rear` in the layout: `plate` with its cover plate, `bare` without). The other 17 (`rearSet`)
  have one put together from the same kinds of port on other boards, on a plain plate. Only the metal that sticks out is
  drawn over it.
- **Lights:** the areas marked `light` in the layout (`moboLight.ts`). Makers photograph boards lit in colours of their
  own: that colour is taken out of the photo, and what shone becomes a mask for the site's moving rainbow. An area that
  reaches past its cover shines from under it, onto the board. `lit` is print on the board itself that lights up
  (the edge of ASUS TUF boards).
- Read headers off the photo at the height of what shows there: the low plastic base (2.5 mm), the rim of a boxed one
  (8 mm, `z: 8` in the research) or, on MSI boards, the frame printed on the board (0). A `caps` entry can carry its
  own radius as a third number. `latch` is the shape of the clip behind a card slot: MSI's is square, ASRock's slim.
- **Slots:** `s` is how long the slot is, not how many lanes it has: many x1 slots are full length. `open`: no clip at
  its end.
- **Test:** `moboTraced.test.ts` (every board has a layout and a photo, its socket sits between the I/O and the memory,
  its first x16 slot matches the catalogue's `pcie`, and nothing leaves the outline or stands over the I/O opening).

`moboStyles.ts` and `moboLookList.ts` are the older look, one per product line. They are used only for a board with
no layout yet, so a new catalogue board still gets drawn.

## Adding a board

1. Find the maker's straight-on photo, straighten it so the board's edges are square, and save it at 4 px per mm with
   8 mm of room round the board as `photos/<board>/top.jpg`.
2. Trace it into `boards/<board>.json` in the same folder (field list: the README in the project files folder
   `motherboard-research/`).
3. Run `python3 tools/boards/layouts.py <folder>`. It writes the layout, the webp, and the board's `pcie`, `sd` and `dim` in
   `parts.json`. A webp that exists already is kept; delete it to make it again.
4. Run `python3 tools/boards/photos.py <folder> <board>` for the sharper photo and the rear picture. It finds the maker's
   full-size pictures on Open Icecat and lays them over yours. Look at the board afterwards, from the front and behind. A board it finds
   no rear picture for gets one from `python3 tools/boards/ports.py`.

**ASRock boards** are the exception: Icecat only has small angled pictures of them. Put the board's pictures in
`tools/boards/asrock-photos.json` (what each field means is in `straight.py`; the rule for them is in `docs/PICTURES.md`), run
`python3 tools/boards/straight.py <folder> <board>` for steps 1 and 4's pictures, and trace it as usual.

## Where the numbers come from

- **Outlines and positions:** measured on the photos, scaled by the board's edges and checked against the ATX
  mounting holes. Straight-on photos are good to about 1 mm.
- **The first slot position** is 162.5 mm below the board's top edge on every size, Mini-ITX too (161 to 164 mm across the
  boards), so `SLOT1_MM` is that. `sd`, the socket to slot distance, is from the same photo; a reviewer's figure
  stays where the two agree within 1.6 mm.
- **Smaller boards** (`dim`): some budget microATX boards are narrower than 244 mm, and the X870E Taichi is 267 mm wide.
- **Photos:** nearly all from Open Icecat, the same source as the site's part pictures (`docs/PICTURES.md`); the rest
  from the maker's product page. 17 ASRock boards wear ASRock's own photos as shops show them (`docs/PICTURES.md`).

## Best guesses (flagged)

- **Heights.** Makers don't publish how tall heatsinks and covers are. The flat covers (M.2, chipset) were measured on
  about 80 boards by matching the maker's angled photos to the straight one; the same way the card slot comes out at
  10.5 mm, and is 11. Thin M.2 covers that could not be measured have the maker's usual height (12.5 to 14 mm). The rear
  port cover and the heatsinks round the processor were judged from side photos and from how far they lean in the picture.
  Nothing is drawn over 43.8 mm, the height of the case's I/O opening.
- **Blurry up close:** the Z890 Pro RS WiFi, and others whose maker has no larger picture on Icecat.
- **ASRock boards:** 17 were measured again in December 2026 on ASRock's straight-on photos, laid flat by the mounting holes
  (most holes land within 0.3 mm, the worst 0.8). Rear ports follow the rear photo. The heights of their covers come from
  angled photos where those were clear; the port covers and heatsinks round the processor are judged by eye, as on other boards.
- **ASRock Z890 Pro RS WiFi** still has no straight-on photo of that exact board (only the white one and the one without WiFi).
  It wears an angled product photo flattened by the mounting holes, with plugs and headers from the layout drawing in the
  manual: allow 2 to 4 mm.
- **AORUS B860 Elite WiFi7 ICE and B860M Elite WiFi6E** are measured from angled photos too.
- **B850M DS3H ICE, Z890 Eagle WiFi7 Plus and PRO B760M-A DDR4 II** borrow their socket, slots and headers from a sister board.
- **Heatsink sides:** every VRM heatsink has the same evenly spaced fins. Most makers cut theirs that way, but how many
  there are, and their spacing, is not measured. The sides of the other covers are plain.
- **Rear plates of 17 boards** (`rearSet`): the ports are the right kinds in the right places, but
  what is printed on the real plate is left out.
- **Underside:** solder joints under the plugs, slots and headers drawn on top, tinned rings round the screw holes, and
  a plain cooler backplate of the usual size. Few makers show this side, so the real one's print and small parts are left out.
- **Pins in small headers** are the standard 2.54 mm apart; how many there are comes from the header's measured size.
