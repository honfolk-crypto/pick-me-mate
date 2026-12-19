# Motherboard looks

The 3D view draws every motherboard in its line's own look instead of a black slab with three boxes. Every catalogue
board (143) is covered by one of 35 looks.

- Models: `apps/web/src/lib/moboStyles.ts`. Which line each board belongs to, what each look has, and each board's
  slots: `apps/web/src/lib/moboLookList.ts` (matched on brand and name, so a new board in a known line gets its look).
- Test: `apps/web/src/lib/moboStyles.test.ts` (every board has a look, slots sit at real positions with the first x16
  where the graphics card goes, and every board stays inside its own outline and under the I/O shield's height).

## What every board gets

- Circuit board with faint traces and silkscreen, plated mounting holes with standoff screws.
- CPU socket: AM5 and Intel boards get the steel load plate with its window, lever and hinge, the pin field (or the
  CPU's lid when a CPU is picked); AM4 gets the cream PGA socket, lever and the black cooler retention brackets.
- VRM: grey chokes along the top and down the side of the socket, solid capacitors, and the line's heatsinks
  (finned, solid block or bare).
- Rear I/O: a tall shroud, a low cover, or bare port stacks and audio jacks on budget boards.
- CPU power: one 8-pin plug, two on boards built for overclocking.
- Expansion slots in their real sizes (x16 89 mm, x4 39 mm, x1 25 mm), with metal armour where the line has it and
  the x16 retention clip.
- M.2: the first slot between the socket and the graphics slot, the rest in the gaps between slots. Shields, a big
  lower plate, a stacked Mini-ITX heatsink, or bare slots. A picked M.2 drive shows in the first slot when it isn't
  under a shield.
- Chipset cover, CMOS battery, SATA ports (count from the spec page) at the right edge, 24-pin, USB 3 and USB-C
  headers, debug lights, fan headers, the row of headers along the bottom edge, and the audio codec and gold audio
  capacitors.
- Lights only where the line has them (I/O shroud panel, strip or logo; chipset strip). Q-code display and
  power button on high-end boards.

## Sources

Looks come from the maker product photos already in `apps/web/public/parts/` (105 of 143 boards have one). Boards
without a photo take their line's look. Slot sizes and SATA counts were read from each board's maker spec page (the
page in `makerUrl`) for 108 boards; the other 35 use their size's usual slots until their page is read.

| Look | Lines | Checked from photos |
| --- | --- | --- |
| `msi-tomahawk`, `-neon`, `-rgb` | MAG Tomahawk (neon marks on X870/B850/Z890/B860, RGB on B550/X570S) | Black covers, grey panels, tall shroud joined to the VRM sink, big lower plate |
| `msi-mortar`, `-neon`, `-b550` | MAG Mortar | Same as Tomahawk; B550M with a silver I/O cover |
| `msi-pro`, `msi-pro-basic`, `msi-pro-silver` | PRO | Black finned (older), budget bare boards, brushed silver (B840 to Z890) |
| `msi-gaming-plus`, `-white` | Gaming Plus | Black and grey (B650); white with cyan print (B850, B760M) |
| `msi-carbon`, `msi-meg`, `msi-godlike` | MPG Carbon, MEG Ace, Godlike | Lit dragon or dashboard on the shroud, gold lines on MEG |
| `msi-edge` | MPG Edge ITX | White and silver |
| `rog-strix`, `-white`, `-itx`, `rog-hero` | ROG Strix, Strix -A/-G, Strix -I, Crosshair/Maximus Hero | Lit shroud panel, big STRIX plate, white editions |
| `asus-tuf`, `-b550` | TUF Gaming | Dark grey, TUF marks; yellow stripes on B550 |
| `asus-prime`, `-white` | Prime | Dark with white stripes (B550M, B650M); white and silver (newer) |
| `aorus-elite`, `-master`, `-white`, `-itx` | AORUS | Black with grey fins and lit strip; Master/Pro bigger plates; white Pro X and ICE |
| `gb-gaming-x`, `-white`, `gb-eagle`, `gb-ds3h` | Gigabyte GAMING X, EAGLE, DS3H | Grey (white on B860M), silver with cyan, small grey sinks |
| `asrock-steel-legend`, `-pro-rs`, `-taichi`, `-basic` | ASRock | White with camo, black with silver stripes, bronze Taichi, budget bare |

## Best guesses (flagged)

- **Heights:** makers don't publish heatsink heights. Shrouds are drawn 26 to 40 mm, VRM sinks 14 to 30 mm, M.2
  shields 8 mm, chipset covers 10 to 11 mm. Nothing stands over 44 mm (the I/O shield opening).
- **Slot positions:** spec pages give sizes and counts but list slots by where their lanes come from, not top to
  bottom. The first x16 sits at the catalogue's `pcie` position (1 if not checked); further x16 slots are spaced for
  a thick card and short slots fill the gaps. Reading each board's layout picture would make these exact.
- **Spec pages read automatically:** sizes were read by a tool from the maker page. A few look high (some MSI PRO
  boards list five x16 slots) and should be spot-checked.
- **Positions of the small parts** (headers, SATA, audio, battery, mounting holes) are the usual places, not each
  board's own.
- Text on the covers is the line name only; maker logos are left out.
- A top-down cooler (e.g. NH-L9a) sits its fins on top of tall VRM heatsinks rather than through them.
