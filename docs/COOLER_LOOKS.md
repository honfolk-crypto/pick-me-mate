# Air cooler looks

The 3D view draws every air cooler in the catalogue (61 entries, 48 designs) from its own measurements: the fin stacks
with their real count and cut-outs, heat pipes, base, top cover and print, wire clips, and the fans it is sold with.

- `apps/web/src/lib/coolerLookList.ts`: which catalogue cooler uses which design, and in which finish. No three.js in
  it, so the parts picker can use it.
- `apps/web/src/lib/coolerMeasured.ts`: the designs (`DESIGNS`, mostly numbers) and the code that builds them.
- `apps/web/src/lib/scene3d.ts`: turns the cooler to the case and adds its fans.
- Tests: `coolerMeasured.test.ts`, and the overlap checks in `scene3d.test.ts`.

## Sources

The project's cooler research (23 Dec 2026): makers' scaled drawings (Thermalright, DeepCool, ARCTIC, be quiet!),
straight-on product pictures (Noctua, Cooler Master), and reviews for the Dark Rock Pro 5, Dark Rock 5 and Fuma 3.
Heights and depths are within about 1 mm where a drawing exists and 2 mm for Noctua. No maker picture is in this
repository. Names on the covers and hubs are redrawn by eye and remain their owners' trademarks.

## How it is laid out

As if the cooler stood on a table with its front fan towards you: x across the fan, y up from the board, z towards you.
In a case that is x up, y towards the glass, z towards the front.

- The overall height runs from the board to the catalogue's `h`, as before, so the 3D view agrees with the case check.
- Fins that would reach over the memory are cut short of it. A front fan slides up over tall memory: by the maker's
  figure where we have one (`rc`), otherwise just clear of it.
- A cooler too tall for the case is squeezed into it; the compatibility check says it doesn't fit.
- The NH-D15S, NH-D15 G2 and Fuma 3 sit to one side of their base, away from the graphics card. They lean less where
  top fans leave no room.
- The NH-L12S and NH-L12Sx77 have the fan under the fins, as Noctua pictures them (70 and 77 mm tall). Over memory too
  tall for that it goes on top. The catalogue keeps Noctua's figures with the fan on top (86 and 93 mm) for the case
  check, which is the safe side.

## Fans

New looks in `fanMeasured.ts`: Thermalright TL-C12W, TL-C12C-X28, TL-K12, TL-K12-X28-R9, TL-H12-X28 / TL-HD13-X28,
TL-H12-X28-R9 and TL-E12B V2, COGAGE CG-T12, Cooler Master's Hyper 212 fan and MF120 Halo2, ID-COOLING's two, be quiet!
Pure Wings 2 and the Dark Rock Elite's front fan, Scythe Kaze Flex II. The rest were there already.

Noctua coolers use Noctua's own fan models (`coolerCadFan`, `noctuaFan` in `cadModels.ts`; see `CAD_MODELS.md`), in the
real beige and brown, or black for chromax.black. Until a model has loaded a plain fan in the same colours is shown.
Not Noctua's own files: the NF-A9 and NF-A9x14 are the NF-A14 and NF-A12x15 scaled down, and the round frames of the
NH-D15 G2 and NH-D12L fans are drawn here round the square fan's blades.

## Best guesses

| Cooler | What is not confirmed |
| --- | --- |
| FROZN A620 PRO SE | No straight-on picture: tower depth, gap and heights follow the Peerless Assassin 120 SE |
| Dark Rock 5 | Only its overall size is published: fins follow the Dark Rock Pro 5 |
| NH-D9L, NH-C14S | Tower depth, and thickness of the fin block |
| NH-U14S, Dark Rock 5 | How far the tower sits from the middle of the base (drawn centred) |
| Phantom Spirit 120 Vision EVO | One picture and a drawing. The picture on its screen is an example |
| Pure Rock 3, Pure Rock Pro 3 | Drawn in silver, as the catalogue names have no "Black" |
| Digital displays | Readings are examples, as in the makers' pictures |
| Fuma 3, SE-214-XT | Fin count and heights by eye |

On a Mini-ITX board in the Lian Li A3-mATX, the deepest single towers (AK500, Fuma 3, NH-D15S) are drawn up to 5 mm into
the rear fan's frame. Whether they touch in the real case is not known; the compatibility check has no figure for it.
