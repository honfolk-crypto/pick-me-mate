# Processor looks

All 109 processors are drawn as the real part on their part page. Every processor of a socket shares one body, so there
are four bodies and the printing that goes on each. In a build the processor is hidden under the cooler, so the build view
only draws its outline.

- `cpuLooks.ts` holds the bodies (`BODIES`: board, lid steps, small parts) and the printing, in mm from the top left corner
  with the text upright. `looseParts.ts` calls it.
- A new processor on one of these sockets needs nothing: its text comes from its name and part number. A new socket needs a body.
- `partModel.test.ts` checks the sizes.

| Socket | Processors | Measured from |
| --- | --- | --- |
| AM5 | 32 | 9800X3D ([Club386](https://club386.com/amd-ryzen-7-9800x3d-review)), 7800X3D (picture on our site) |
| AM4 | 17 | 5800X3D ([TechSpot](https://www.techspot.com/photos/article/2449-amd-ryzen-5800x3D/)), 5900X (picture on our site) |
| LGA1700 | 46 | 14900K ([Club386](https://www.club386.com/intel-core-ultra-9-285k-vs-intel-core-i9-14900k/)) |
| LGA1851 | 14 | 285K ([Club386](https://www.club386.com/intel-core-ultra-9-285k-review/)) |

Positions are good to about 0.5 mm. The photos were only measured; none is in the repo. Names and logos are redrawn by eye
and remain their owners' trademarks. Batch codes are X's and 0's, and the square codes hold nothing.

## Best guesses

- **Printing on the other processors.** It was only seen on the six above; the rest follow the same layout with their own name.
  Models with built-in graphics may carry an extra line, and older Intel ones may be laid out differently.
- **The number on AMD chips** (100-000001084) is worked out from the boxed part number, 100-100001084WOF. The rule holds for all four AMD chips seen.
- **AMD undersides.** No picture was looked at, so the contacts and pins are an even grid with a typical gap, not a count.
- **Intel undersides** are the same for both sockets; the two photos do not say which processor is which.
- **Lid thickness** was not measured: 4.4 mm for the whole processor is typical.
- "Made in" and "Diffused in" lines are left out, because they differ from chip to chip.
