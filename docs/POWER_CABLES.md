# Power cables

A build with a power supply shows the cables every PC has: the 24-pin into the board, the processor's 8-pin plugs at the
top, and the graphics card's own (one 16-pin, or one to three 8-pins). `apps/web/src/lib/cables.ts` makes them, and
`powerCables` in `scene3d.ts` says where they go.

- **Plugs** sit where the measured board (`docs/MOBO_LOOKS.md`) and the card's own model have their sockets.
- **Wires** are separate sleeves, two rows deep, that leave the plug at its own width and close up into a ribbon.
- **The hole**: each cable goes through one of the case's own openings (`cableHoles`: holes in the tray, cuts in the power
  supply's cover, the HYTE Y70's rubber flaps), past the tray's edge, or in behind a raised cover beside the board.
  Only where the case's model has none in reach, or none with a clear way to it, is a rubber-edged slot drawn. With no fans
  that is about 1 in 8 board and processor cables and 1 in 5 of the card's. A ribbon wider than the opening closes up to fit.
  The rest of the run is behind the tray and isn't drawn.
- **Colour**: white with a white power supply, otherwise black.
- A cable takes the first way that clears the memory, cooler, fans, card, tubes, shroud and glass. If there is none it is
  **left out**, never drawn through a part.

Lit extension cables (Strimers) take the same ways: see `docs/STRIMERS.md`.

`cables.test.ts` builds one PC in each case shape and checks that no wire touches another part.

## Best guesses

- The bend is typical. So is a drawn slot's place: the real case may not have one there. Which of its own openings a builder
  would use is a guess too: the nearest with a clear way.
- Drives, fans and the front panel have no cables yet.
- Boards with their sockets on the back, or without a measured layout, show no board or processor cable.
