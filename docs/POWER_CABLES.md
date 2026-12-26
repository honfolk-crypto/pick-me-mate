# Power cables

A build with a power supply shows the cables every PC has: the 24-pin into the board, the processor's 8-pin plugs at the
top, and the graphics card's own (one 16-pin, or one to three 8-pins). `apps/web/src/lib/cables.ts` makes them, and
`powerCables` in `scene3d.ts` says where they go.

- **Plugs** sit where the measured board (`docs/MOBO_LOOKS.md`) and the card's own model have their sockets.
- **Wires** are separate sleeves, two rows deep, that leave the plug at its own width and close up into a ribbon.
- **The hole**: each cable goes through a rubber-edged slot in the tray, beside or above the board. The rest of the run is
  behind the tray and isn't drawn.
  Where a case has its own opening in a slanted wall beside the board (KING 65 PRO), the 24-pin goes through that.
- **Colour**: white with a white power supply, otherwise black.
- A cable takes the first way that clears the memory, cooler, fans, card, tubes, shroud and glass. If there is none it is
  **left out**, never drawn through a part.

Lit extension cables (Strimers) take the same ways: see `docs/STRIMERS.md`.

`cables.test.ts` builds one PC in each case shape and checks that no wire touches another part.

## Best guesses

- The bend and the place of the holes are typical, not any one case's: real cases have their holes where the maker put
  them.
- Drives, fans and the front panel have no cables yet.
- Boards with their sockets on the back, or without a measured layout, show no board or processor cable.
