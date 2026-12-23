# Drive looks

The 17 SATA drives in the catalogue, in six designs, are drawn as the real ones on their part pages. In a build they sit in
the drive cage, which is still a plain box.

**Hard drives do not look like their shop pictures.** Makers show a full-colour face. The real drive has a bare steel lid
with a white label and coloured strips, so that is what is drawn.

- `driveLooks.ts` holds the designs: lids, labels, plugs and undersides, in mm from the top left corner of each face.
- `looseParts.ts` has the sizes and calls it. `looseKit.ts` has the shared tools.
- `partModel.test.ts` checks each against its real size. Hard drives stand on end, the way their labels read.

| Design | Drives | Measured from |
| --- | --- | --- |
| Seagate BarraCuda | 2, 4, 8, 12, 16, 24TB | [Tom's Hardware](https://www.tomshardware.com/reviews/seagate-barracuda-8tb-hdd-review) (the 8TB) |
| Seagate IronWolf | 4, 8TB | [TechRadar](https://www.techradar.com/pro/seagate-ironwolf-8tb-nas-drive-review) (the 8TB) |
| WD Red Plus | 4TB | [TechRadar](https://www.techradar.com/pro/wd-red-plus-4tb-internal-nas-hdd-review) |
| WD Blue | 1, 2TB | [iFixit](https://ts.ifixit.com/Guide/WD+Blue+Hard+Drive+Teardown/159818) (a 1TB made in 2015) |
| Samsung 870 EVO | 500GB, 1, 2, 4TB | [StorageReview](https://www.storagereview.com/review/samsung-870-evo-ssd-review), [Samsung data sheet](https://download.semiconductor.samsung.com/resources/data-sheet/Samsung_SSD_870_EVO_Data_Sheet_Rev1.1_230509_10129500053000.pdf) |
| Crucial MX500 | 1, 2TB | [ocinside](https://www.ocinside.de/review/crucial_mx500_1tb_ssd/3/) |

The photos were only measured; none is in the repo. Names and logos are redrawn by eye and remain their owners' trademarks.
Bar codes, square codes and small print are stand-ins: they hold no serial numbers and cannot be read.

## Best guesses

- **BarraCuda 2, 4, 12, 16, 24TB and IronWolf 4TB:** no photo of the real drive was found, so they share the 8TB's lid and
  label with their own capacity and model number. The 12TB and up are sealed drives, so their lid is probably smoother.
- **WD Blue:** newer ones may print "Western Digital" on the top strip. No photo of the 2TB was found.
- **WD drives:** 26.1 mm tall is the standard size, not checked for these models.
- **IronWolf and WD undersides:** the ribs are simplified, and the Red Plus's is the WD Blue's.
- **Red Plus:** three round seals are drawn dark, as in the photo. That may be a reflection.
