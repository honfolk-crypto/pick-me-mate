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
| AM5 | 32 | 9800X3D ([Club386](https://club386.com/amd-ryzen-7-9800x3d-review)), 7800X3D (picture on our site), 7900X and 7950X ([LanOC](https://lanoc.org/review/cpus/8587-amd-ryzen-9-7900x-and-7950x)) |
| AM4 | 17 | 5800X3D ([TechSpot](https://www.techspot.com/photos/article/2449-amd-ryzen-5800x3D/)), 5900X (picture on our site) |
| LGA1700 | 46 | 14900K ([Club386](https://www.club386.com/intel-core-ultra-9-285k-vs-intel-core-i9-14900k/)) |
| LGA1851 | 14 | 285K ([Club386](https://www.club386.com/intel-core-ultra-9-285k-review/)) |

Positions are good to about 0.5 mm. The photos were only measured; none is in the repo. Names and logos are redrawn by eye
and remain their owners' trademarks. Batch codes are X's and 0's, and the square codes hold nothing.

## AMD undersides

Measured from [Lowyat.NET](https://www.lowyat.net/2022/285413/amd-ryzen-9-7950x-review-the-one-with-the-raw-unbridled-performance)
(a 7950X beside an AM4 processor) and LanOC. Counting the rows in the photos gives exactly the sockets' own numbers, 1,718 pads and
1,331 pins, and the test keeps it so. Pin length (3 mm) is a guess.

## Best guesses

- **Printing on the other processors.** It was only seen on the eight above; the rest follow the same layout with their own name.
  AM5 has two layouts: a wide RYZEN on the 7000 series, a small one on the 9800X3D. The 8000 series is taken to follow the first
  and the other 9000 ones the second. Models with built-in graphics may carry an extra line, and older Intel ones may be laid out differently.
- **The number on AMD chips** (100-000001084) is worked out from the boxed part number, 100-100001084WOF. The rule holds for all six AMD chips seen.
- **Intel undersides** are the same for both sockets; the two photos do not say which processor is which.
- **Lid thickness** was not measured: 4.4 mm for the whole processor is typical.
- "Made in" and "Diffused in" lines are left out, because they differ from chip to chip.
