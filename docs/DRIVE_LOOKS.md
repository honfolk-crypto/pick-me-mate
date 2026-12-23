# Drive looks

Every drive in the catalogue is drawn as the real one on its part page: 17 SATA drives in six designs and 60 M.2 drives in 22.
In a build, SATA drives sit in the drive cage, which is still a plain box, and M.2 drives lie under the board's shields.

## SATA drives

**Hard drives do not look like their shop pictures.** Makers show a full-colour face. The real drive has a bare steel lid
with a white label and coloured strips, so that is what is drawn.

- `driveLooks.ts` holds the designs: lids, labels, plugs and undersides, in mm from the top left corner of each face.
- `looseParts.ts` has the sizes and calls it. `looseKit.ts` and `labelKit.ts` have the shared tools.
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

### Best guesses

- **BarraCuda 2, 4, 12, 16, 24TB and IronWolf 4TB:** no photo of the real drive was found, so they share the 8TB's lid and
  label with their own capacity and model number. The 12TB and up are sealed drives, so their lid is probably smoother.
- **WD Blue:** newer ones may print "Western Digital" on the top strip. No photo of the 2TB was found.
- **WD drives:** 26.1 mm tall is the standard size, not checked for these models.
- **IronWolf and WD undersides:** the ribs are simplified, and the Red Plus's is the WD Blue's.
- **Red Plus:** three round seals are drawn dark, as in the photo. That may be a reflection.

## M.2 drives

A real board outline with the screw's gold half ring, contacts and notch, the chips, and each line's own label with the right
capacity on it where the maker prints one.

- `m2LookList.ts` lists the lines. `m2Looks.ts` holds the labels, in mm with the screw end at the left.
- A drive not on the list gets its name in plain type, and `partModel.test.ts` fails until it has a look.

| Line | Measured from |
| --- | --- |
| Samsung 990 EVO Plus, 990 PRO, 9100 PRO | maker's pictures |
| Crucial P3 Plus | [LanOC](https://lanoc.org/review/storage/crucial-p3-plus-2tb), front, back and chips |
| Crucial P310, P510, T500 | Tom's Hardware ([P310](https://www.tomshardware.com/pc-components/ssds/crucial-p310-2280-ssd-review), [P510](https://www.tomshardware.com/pc-components/ssds/the-crucial-p510-2tb-ssd-review), [T500](https://www.tomshardware.com/reviews/crucial-2tb-t500-ssd-review)), front and back |
| Crucial T710 | [ServeTheHome](https://www.servethehome.com/crucial-t710-2tb-pcie-gen5-nvme-ssd-review/), front and back |
| Crucial T705 | no picture without a heatsink, see below |
| Kingston NV3, KC3000, FURY Renegade | maker's pictures |
| WD_BLACK SN850X, SN8100, SN7100, WD Blue SN5000 | maker's pictures |
| Lexar NM790, TEAMGROUP MP44, Corsair MP700 ELITE | maker's pictures |
| SK hynix Platinum P41 | [StorageReview](https://www.storagereview.com/review/sk-hynix-platinum-p41-ssd-review), front and back |
| Seagate FireCuda 530R, with and without heatsink | maker's pictures, [data sheet](https://www.seagate.com/) size for the heatsink |

### Best guesses

- **Crucial T705:** only the heatsink version was found in pictures. Ours gets the T500's label with the T705's name.
- **Chips under the labels and the small parts round them** are typical, not counted off each board. Backs not seen in a
  picture (all but Crucial's and the P41's) are left bare.
- **SN850X and SN8100:** the maker's pictures show no capacity, so none is printed.
- **Kingston NV3 4TB:** the real one has a darker board. It is drawn like the others.
- **FireCuda heatsink:** the sides were not seen; they are drawn smooth.
