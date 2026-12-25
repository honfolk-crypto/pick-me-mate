/**
 * Fractal Design's Era 2, a 19 litre Mini-ITX case: one aluminium shell, each of its four sides folded along a slanted
 * crease and drawn in at the corners, under a slotted walnut lid. It lifts off a black frame whose motherboard hangs
 * upside down on one side of a sliding wall, with the graphics card on the other. Read from the scale drawings in
 * Fractal's manual (the holes in the sides one by one) and its straight-on photos; see docs/CASE_LOOKS.md. The wall is
 * drawn in the middle one of its three places. All sizes in mm.
 */
import * as THREE from 'three';
import type { TrayDetails } from './caseDetails';
import type { CaseKit, Hole, Rect } from './caseKit';
import { ports } from './caseParts';
import type { CaseStyle } from './caseStyle';
import { fractalMark, sandwichRiser } from './caseTerra';

type Pt = [number, number];
type Side = 'front' | 'back' | 'side' | 'far';
const D = 366;
const W = 165;
const H = 314;
/** The frame's back panel, from the back of the shell. */
const RX = 20;
/** The manual draws the frame on its own: where that drawing's corner lies in the case, from the back and from the top. */
const [FX, FY] = [18.2, 16.1];
/** A place on the frame, as the motherboard reads (turned over). */
const at = (x: number, y: number): Pt => [x + FX, H - FY - y];
const box = (x0: number, y0: number, x1: number, y1: number): Rect => [x0 + FX, H - FY - y1, x1 + FX, H - FY - y0];

/** The holes in each side panel, by size (mm across the countersink), as tenths of a mm: across from the left edge, then down. */
const HOLES: [number, string][] = [
  [3.0, '2032,1047 2291,1047 1513,1048 1643,1048 1772,1048 1902,1048 2841,1048 2164,1049 2423,1050 2561,1052 2693,1052 1806,1085 1936,1088 2323,1096 2075,1100 2821,2522 2694,2524 981,2526 1126,2528 1920,2528 2055,2528 2569,2528 2958,2528 1266,2529 2179,2529 2311,2529 2440,2529 1666,2530 1404,2531 1536,2533 1795,2533'],
  [3.19, '1563,1091 1693,1093 2212,1111 2868,1118 2470,1121 1855,1127 2604,1130 2739,1133 1985,1134 2121,1150 2369,1152 1619,2460 2001,2462 2506,2465 1104,2467 2256,2467 965,2468 1499,2471 1882,2473 1241,2478 2648,2480 2774,2480 1378,2481 2142,2484 1761,2486 2911,2489 2403,2490'],
  [3.44, '1613,1133 1743,1137 1905,1175 2266,1175 2034,1184 2516,1186 2899,1186 2647,1197 2172,1203 2780,1208 2416,1212 2084,1234 2565,1250 2222,1256 1547,2346 1191,2364 2168,2369 2413,2374 1693,2383 1584,2403 1954,2405 1081,2407 946,2411 1466,2412 2212,2418 2459,2419 1842,2420 1347,2422 1220,2424 2602,2437 1730,2438 2728,2438 2107,2440 2359,2443 2865,2450'],
  [3.64, '1664,1175 1792,1181 1955,1222 2315,1231 2933,1253 2692,1263 2822,1275 1054,2347 1913,2353 1431,2354 927,2355 1315,2362 1802,2366 2063,2390 2555,2393 2314,2396 2681,2397 2819,2411'],
  [3.98, '397,1047 498,1047 598,1047 700,1047 800,1047 901,1047 1001,1047 1102,1047 1203,1047 1249,1087 1150,1089 850,1090 950,1090 1050,1090 448,1091 549,1091 649,1091 750,1091 1295,1126 1198,1129 1000,1131 1100,1131 900,1132 397,1133 800,1133 499,1134 599,1134 700,1134 1341,1164 1246,1169 1149,1172 1049,1173 950,1174 851,1175 448,1176 550,1176 650,1176 751,1176 1387,1204 1294,1211 1198,1214 1100,1215 1000,1216 397,1217 901,1217 1714,1217 802,1218 500,1219 601,1219 702,1219 1842,1225 1434,1243 1342,1251 1247,1255 1149,1257 1050,1259 1764,1260 449,1261 951,1261 852,1262 551,1263 652,1263 753,1263 2005,1269 1892,1270 2465,1271 1480,1281 2135,1283 2365,1287 1390,1291 1296,1296 1199,1299 1101,1301 1814,1302 397,1303 1001,1303 903,1304 500,1305 602,1305 803,1305 703,1306 2273,1308 1943,1313 2614,1313 2057,1316 2970,1318 1526,1321 2740,1327 2515,1329 1439,1331 2186,1333 1345,1337 1248,1341 2867,1341 2416,1342 1150,1343 1864,1344 1052,1345 449,1346 953,1347 552,1348 653,1348 754,1348 854,1348 1993,1357 1572,1360 2324,1360 2108,1362 1487,1373 2666,1374 1394,1379 2237,1382 3011,1382 1298,1383 1200,1385 1914,1386 2568,1386 397,1387 1102,1387 500,1389 1004,1389 2790,1389 905,1390 603,1391 705,1391 805,1391 2468,1395 1618,1398 2043,1400 2914,1406 2159,1408 2376,1411 1535,1413 1443,1421 1347,1425 1250,1428 1964,1429 2289,1430 449,1431 1153,1431 552,1433 1055,1433 2719,1433 956,1434 655,1435 756,1435 856,1435 1665,1438 2621,1442 3054,1442 2094,1443 2521,1449 2842,1450 1583,1453 2210,1454 2428,1461 1493,1462 1397,1466 2965,1468 1300,1470 2014,1471 397,1472 1204,1473 500,1475 1105,1476 1711,1476 603,1477 907,1477 1006,1477 807,1478 2342,1478 706,1479 2144,1487 2774,1492 1631,1495 2675,1496 2262,1499 3100,1500 2574,1501 1542,1503 1446,1508 2896,1509 1350,1511 2481,1511 2064,1513 448,1515 1254,1515 1757,1515 552,1518 1157,1518 1057,1519 655,1520 957,1520 858,1521 758,1522 2395,1526 3018,1528 2194,1531 1679,1535 1590,1545 2314,1545 2830,1548 1496,1551 2730,1551 1400,1553 2629,1553 1803,1554 2115,1555 397,1557 1304,1557 3150,1557 500,1558 2535,1560 603,1561 1207,1561 1108,1562 706,1563 1008,1563 909,1564 810,1565 2952,1566 2448,1572 2245,1574 1727,1575 3074,1585 1640,1586 2366,1590 1546,1592 1849,1593 1450,1596 447,1599 2166,1599 1354,1601 551,1602 2684,1603 2786,1603 2888,1603 1258,1604 655,1605 1059,1606 1158,1606 759,1607 960,1608 861,1609 2589,1609 3202,1610 1776,1615 2295,1616 2501,1619 3010,1621 1688,1627 1895,1632 1596,1634 2418,1635 1500,1638 3131,1640 496,1641 2215,1641 397,1642 1405,1643 602,1645 1308,1646 706,1648 1210,1648 1110,1649 810,1650 1011,1651 913,1653 2741,1653 2844,1654 1824,1657 2645,1657 2947,1657 2346,1660 3256,1663 2555,1666 1737,1668 1942,1671 3069,1674 1645,1675 2470,1679 1551,1680 443,1681 546,1683 2266,1683 1455,1685 653,1688 1359,1689 1261,1691 759,1692 1161,1692 3191,1693 861,1694 1062,1694 964,1696 1872,1697 2798,1701 2398,1703 2700,1703 2902,1704 3008,1708 1786,1710 1988,1710 2609,1711 3313,1711 1695,1718 488,1720 1600,1722 2523,1723 595,1725 2316,1725 3130,1726 1505,1727 704,1732 1409,1732 1311,1734 1212,1735 809,1736 1113,1737 1920,1737 912,1738 1015,1740 3252,1744 2449,1746 2034,1749 2855,1749 2756,1750 1835,1752 2961,1753 2663,1757 1744,1760 3069,1760 533,1761 1650,1766 2366,1768 2575,1769 643,1770 1555,1771 1459,1776 753,1778 3191,1778 1262,1779 1361,1779 1967,1779 859,1781 1162,1781 962,1783 1065,1785 2080,1787 2499,1788 1885,1793 3313,1796 2812,1797 2912,1797 1793,1802 2717,1802 575,1803 3020,1803 1699,1808 2416,1810 3130,1811 2628,1813 689,1815 1605,1815 2015,1819 1509,1820 1410,1823 801,1825 1311,1825 2126,1827 1212,1828 907,1829 1010,1830 3252,1830 1114,1832 2550,1832 1933,1835 1842,1844 2867,1844 2969,1845 616,1846 2771,1848 1748,1851 2466,1852 3078,1852 2682,1857 1654,1858 2063,1860 734,1862 3191,1863 1558,1864 2173,1866 1459,1868 1359,1870 847,1873 1260,1874 2601,1875 954,1877 1058,1878 1982,1878 1162,1879 3313,1881 1891,1888 655,1892 2923,1892 2516,1894 2825,1894 3027,1894 1797,1895 2112,1900 2734,1901 3136,1901 1703,1903 2219,1904 1607,1909 776,1911 1507,1914 3252,1914 1407,1917 2652,1917 2030,1919 1308,1921 891,1922 1000,1926 1104,1927 1210,1927 1940,1931 2567,1937 693,1939 1845,1939 2979,1939 2880,1940 2159,1942 3084,1943 2265,1944 2787,1946 1751,1948 3195,1951 1655,1955 1555,1960 2703,1960 818,1961 2078,1961 1454,1963 3313,1965 1354,1969 934,1973 1988,1974 1150,1976 1255,1976 1045,1977 2617,1979 1893,1983 2207,1983 2311,1983 2934,1986 3034,1986 728,1987 2840,1991 3141,1991 1799,1993 3254,2001 1702,2002 2753,2004 2126,2005 1602,2007 1500,2011 857,2012 2036,2017 1399,2018 2357,2021 2667,2021 2254,2023 977,2026 1300,2026 1194,2027 1942,2027 1088,2028 2988,2031 3090,2032 2892,2035 762,2036 1846,2039 3198,2039 2804,2046 2174,2047 1749,2048 3313,2051 1649,2055 1546,2061 2084,2061 2403,2061 2717,2063 2302,2064 894,2065 1444,2067 1989,2072 3042,2076 1344,2077 1016,2079 1237,2079 2945,2079 3146,2079 1129,2082 1893,2085 794,2087 3256,2087 2223,2089 2855,2089 1795,2096 2450,2100 1694,2104 2131,2105 2349,2106 2767,2106 1590,2110 1488,2118 2036,2118 931,2119 3096,2122 2997,2123 3202,2126 1386,2129 1941,2131 1278,2132 2271,2132 2907,2132 1054,2134 1169,2135 3313,2135 824,2138 2496,2138 1841,2143 2397,2147 2817,2148 2179,2149 1739,2152 1634,2160 2083,2164 3050,2168 3151,2169 1531,2170 2957,2174 3257,2174 964,2175 2318,2175 1987,2177 2542,2177 1429,2182 1319,2186 2445,2188 1092,2190 2867,2190 853,2191 1208,2191 1888,2191 2227,2193 1783,2202 2130,2209 1677,2211 3102,2213 3205,2214 2588,2217 3008,2218 2366,2219 3313,2221 1573,2222 2032,2226 996,2231 2492,2231 2917,2232 1469,2236 2274,2238 1932,2240 1357,2241 879,2245 1126,2247 1245,2247 1828,2252 2176,2255 2634,2255 3155,2257 3259,2260 3059,2261 1720,2262 2413,2262 2539,2272 2078,2273 1613,2275 2967,2275 2321,2284 1026,2289 1977,2289 1508,2291 2681,2294 1395,2297 904,2300 2223,2301 3208,2301 1871,2302 3110,2303 1280,2304 1159,2305 2460,2305 3313,2305 2586,2313 1762,2314 3018,2317 2123,2321 2367,2328 1654,2329 2727,2334 2020,2339 3260,2345 3161,2346 2268,2348 2508,2348 2633,2355 3068,2359 2773,2372 3211,2390 3313,2391 3118,2401 3262,2432 3168,2444 3313,2475 3218,2486 3268,2529'],
];

export const ERA2_TRAY: TrayDetails = {
  open: [
    { r: box(23, 83.2, 158.6, 223), rad: 5 },
    ...[[88.8, 107.9], [120, 149.1], [153.9, 183.1]].map(([a, b]): { r: Rect; rad: number } => ({ r: box(172.6, a!, 192.2, b!), rad: 1.7 })),
    { r: box(200.4, 120, 314.8, 183.1), rad: 3 },
  ],
  cuts: [
    ...[80.6, 111.8, 187.9].map((y): { r: Rect; rad: number } => ({ r: box(172.6, y, 192.2, y + 3.4), rad: 1.7 })),
    ...[111.8, 187.9].flatMap((y) => [[242.7, 262.8], [305.8, 318.5]].map(([a, b]): { r: Rect; rad: number } => ({ r: box(a!, y, b!, y + 3.4), rad: 1.7 }))),
  ],
};

/** How far a corner is drawn in, down its height: deepest a quarter of the way down on one side of it, three quarters on the other. */
const DIP: Pt[] = [[0, 0], [2.9, 0.2], [7, 1.2], [13.4, 2.6], [20, 3.7], [30, 4.8], [37, 5.3], [49, 5.8], [63, 6.1], [85, 6.2], [100, 6], [117, 5.7], [139, 5.2], [164, 4.5], [178, 4.1], [205, 3.2], [230, 2.4], [257, 1.1], [277, 0.4], [287.2, 0]];
/** Where the folded part ends, over an upright band down to the feet. */
const FOLD = 287.2;
const R = 12;
const dip = (v: number) => {
  const i = DIP.findIndex(([y]) => y >= v);
  if (i < 1) return 0;
  const [[a, p], [b, q]] = [DIP[i - 1]!, DIP[i]!];
  return p + ((q - p) * (v - a)) / (b - a);
};
const wide = (f: Side) => (f === 'front' || f === 'back' ? W : D);
/** The side panels are drawn in by up to 6 mm, the front and back by up to 4. */
const deep = (f: Side) => (f === 'front' || f === 'back' ? 0.63 : 1);
/** The crease: from the top left corner to the bottom right one. */
const crease = (f: Side, v: number) => R + (wide(f) - 2 * R) * Math.min(0.985, Math.max(0.015, v / FOLD));
/** How far a side stands in at (u, v). */
function inset(f: Side, u: number, v: number): number {
  const c = crease(f, v);
  return deep(f) * (u < c ? (dip(v) * (c - u)) / (c - R) : (dip(FOLD - v) * (u - c)) / (wide(f) - R - c));
}
/** A point of a side, d out of it, in the case's own frame [from the back, down, from the far side]. */
const spot = (f: Side, u: number, v: number, d: number): [number, number, number] =>
  f === 'front' ? [D + d, v, W - u] : f === 'back' ? [-d, v, u] : f === 'side' ? [u, v, W + d] : [D - u, v, -d];
const steps = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

/** Part of a folded side: each half shaded on its own, so the crease shows. */
function folded(k: CaseKit, f: Side, [u0, v0, u1, v1]: Rect, m: THREE.Material) {
  const vs = steps(v0, v1, Math.max(1, Math.round((v1 - v0) / 7)));
  const half = (left: boolean) => {
    const rows = vs.map((v) => {
      const c = Math.min(u1, Math.max(u0, crease(f, v)));
      return steps(left ? u0 : c, left ? c : u1, 5).map((u) => spot(f, u, v, -inset(f, u, v)));
    });
    // Nothing to draw where the crease passes by.
    const run = vs.map((v) => (left ? crease(f, v) > u0 + 0.01 : crease(f, v) < u1 - 0.01));
    const a = Math.max(0, run.indexOf(true) - 1);
    const b = Math.min(rows.length - 1, run.lastIndexOf(true) + 1);
    if (run.includes(true) && b > a) k.skin(rows.slice(a, b + 1), m);
  };
  half(true);
  half(false);
}

/** The holed part of a side panel, cut hole by hole; the same for both, so made once. */
let holed: { pos: number[]; nor: number[] } | null = null;
const BAND: Pt = [99, 259];
function holedBand() {
  if (holed) return holed;
  const pos: number[] = [];
  const nor: number[] = [];
  const f = 'side';
  const vs = steps(BAND[0], BAND[1], 20);
  for (const left of [true, false]) {
    const s = new THREE.Shape([...vs.map((v) => new THREE.Vector2(crease(f, v), v)), ...[...vs].reverse().map((v) => new THREE.Vector2(left ? R : D - R, v))]);
    for (const [d, list] of HOLES)
      for (const p of list.split(' ')) {
        const [x, y] = p.split(',').map((q) => Number(q) / 10) as Pt;
        if (x < crease(f, y) !== left) continue;
        const h = Array.from({ length: 10 }, (_, i) => new THREE.Vector2(x + (Math.cos((i * Math.PI) / 5) * d) / 2, y + (Math.sin((i * Math.PI) / 5) * d) / 2));
        s.holes.push(new THREE.Path(h));
      }
    const g = new THREE.ShapeGeometry(s);
    const p = g.attributes.position as THREE.BufferAttribute;
    const ix = g.index!;
    const e = left ? -0.5 : 0.5;
    for (let i = 0; i < ix.count; i += 3) {
      const t = [0, 1, 2].map((j): Pt => [p.getX(ix.getX(i + j)), p.getY(ix.getX(i + j))]);
      const [a, b, c] = t as [Pt, Pt, Pt];
      // v runs down, so a triangle that turns the usual way here faces in.
      const order = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0 ? [a, c, b] : [a, b, c];
      for (const [u, v] of order) {
        pos.push(u, -v, -inset(f, u, v));
        const n = new THREE.Vector3((inset(f, u + e, v) - inset(f, u, v)) / e, inset(f, u + e, v) - inset(f, u + e, v + 1), 1).normalize();
        nor.push(n.x, n.y, n.z);
      }
    }
    g.dispose();
  }
  return (holed = { pos, nor });
}

/** Where a side panel ends over the feet: the arch between them. */
const ARCH: Pt[] = [[32, 308.4], [39.3, 305.2], [47.4, 297.1], [51.3, 293.9], [56.5, 290.8], [62.7, 289.2], [69, 288.8], [296.6, 288.8], [303.2, 289.4], [309.5, 291.8], [315.5, 295.7], [323.6, 303.6], [330.2, 307.5], [334, 308.4]];

export const ERA2: CaseStyle = {
  front1: 339,
  inner: '#1b1c1f',
  // The frame's back panel, as the motherboard reads. The wall carries the graphics card's bracket.
  back: {
    slots: 0,
    vent: { k: 'round', p: 6 },
    covers: null,
    mat: 'inner',
    outline: [[15, 46], [150, 46], [150, 281], [15, 281]],
    // The card stands behind the tray: its slots are on the other side of the ports.
    cuts: [{ r: [17.5, 72, 72.2, 203.4], rad: 3 }],
  },
  tray: {
    outline: [
      at(8.8, 70.2), at(8.8, 237.1), at(178.4, 237.1), at(178.4, 201), at(179.7, 197.1), at(320.4, 197.1), at(320.4, 107), at(203.4, 107), at(200.4, 104), at(200.4, 73.2), at(197.4, 70.2),
    ],
  },
  front(k) {
    const { m } = k;
    folded(k, 'front', [R, 0, W - R, FOLD], skinOf(k));
    // The band under the fold, round the strip of buttons and sockets.
    k.plate('front', [[R, FOLD], [W - R, FOLD], [W - R, 308.4], [131.1, 308.4], [131.1, 298.5], [129.6, 295], [126.1, 293.5], [43.7, 293.5], [40.2, 295], [38.7, 298.5], [38.7, 308.4], [R, 308.4]], -1.6, 0, m.shell);
    k.plate('front', [39.3, 294.1, 130.5, 308.4], -1.4, -0.4, m.dark, [], 4.5);
    k.plate('front', [41, 297.5, 57.1, 306.5], -0.4, 0.1, m.rubber, [], 4.2);
    k.box('front', [44.6, 301.6, 53.5, 302.4], 0.1, 0.2, m.logo);
    ports(k, 'front', 'u', 302, [['jack', 66.6], ['c', 81.1], ['usb', 99.3], ['usb', 119.1]], -0.4);
  },
  top(k) {
    const { m } = k;
    // The walnut lid lies inside the shell's rim: 14 slots, two lines at the back where it is pressed to open, the name at the front.
    const slots = Array.from({ length: 14 }, (_, i): Hole => {
      const z = 15.8 + i * 10.26;
      return { r: [17, z - 2, D - 17, z + 2], rad: 2 };
    });
    k.plate('top', [3.2, 3.2, D - 3.2, W - 3.2], -7, -0.8, m.wood, slots, 9.5);
    k.box('top', [8.8, 70, 9.3, 95], -0.8, -0.7, m.dark);
    k.box('top', [6.6, 75, 7.1, 90], -0.8, -0.7, m.dark);
    fractalMark(k, 'top', 355, W - 18.5, 5.2, -0.8, '#2a1c14', true);
    k.text('top', 'Fractal', 357.6, W - 32.5, 3.6, -0.65, { weight: 600, spacing: 0, color: '#2a1c14', turn: Math.PI / 2 });
    // The fan bracket under it, 24 mm down in the middle, with its own slots for the screws.
    const rows = [20, 30, 135, 145];
    const cuts: Hole[] = rows.flatMap((z) => [21.9, 79.7, 137.5, 195.3, 253.1].map((x): Hole => ({ r: [x + FX, z - 2.5, x + 52.8 + FX, z + 2.5], rad: 2.5 })));
    k.plate('top', [FX, 12, 329 + FX, 153], -26.8, -25.9, m.inner, [...cuts, { r: [18.9 + FX, 41.2, 159.8 + FX, 123.9], rad: 3 }, { r: [170 + FX, 41.2, 309 + FX, 123.9], rad: 3 }, { r: [4 + FX, 68, 13.4 + FX, 97], rad: 1 }, { r: [314.4 + FX, 68, 323 + FX, 97], rad: 1 }]);
    const lip: Pt[] = [[0, 0], [329, 0], [329, 17.8], [317.3, 17.8], [310, 10], [19.4, 10], [12, 17.8], [0, 17.8]];
    for (const f of ['side', 'far'] as const) k.plate(f, lip.map(([x, y]): Pt => [f === 'side' ? x + FX : D - x - FX, y + FY]), -13, -12, m.inner);
    k.box('back', [12, FY, 153, FY + 17.8], RX - FX - 1, RX - FX, m.inner);
    k.box('front', [12, FY, 153, FY + 17.8], 329 + FX - D - 1, 329 + FX - D, m.inner);
  },
  bottom(k) {
    const { m } = k;
    const lift = H - k.floor;
    // The frame's floor carries two fans; under it a dust filter, then the foot, open in three rows of long slots.
    const slots: Hole[] = [30, 135].flatMap((z) => [[57, 72], [162.5, 177.5], [191.5, 206.5], [297, 312]].map(([a, b]): Hole => ({ r: [a!, z - 2.25, b!, z + 2.25], rad: 2.25 })));
    k.plate('bottom', [FX, 14, 329 + FX, 151], -6.2, -5, m.inner, [...slots, { r: [55.5, 40.6, 177.5, 124.4], rad: 5 }, { r: [192.7, 40.6, 314.7, 124.4], rad: 5 }]);
    k.mesh('bottom', [50, 26, 318, 139], -3, { k: 'square', p: 1.6, open: 0.55 }, [], 0, m.dark as THREE.MeshStandardMaterial);
    const rows = Array.from({ length: 13 }, (_, i) => 26 + i * 9.4);
    k.plate('bottom', [30, 6, 336, W - 6], -1.6, 0, m.rubber, rows.flatMap((z) => [[56, 137], [142, 222], [227, 308]].map(([a, b]): Hole => ({ r: [a!, z - 2.6, b!, z + 2.6], rad: 2.6 }))));
    // Its two ends stand on the desk.
    for (const [a, b, c, d] of [[5, 40, 1, 32], [326, 361, 334, 365]] as [number, number, number, number][]) {
      k.taper('bottom', [a, 5, b, W - 5], [Math.max(a, c), 5, Math.min(b, d), W - 5], -1, lift - 5.4, m.rubber);
      k.plate('bottom', [c, 0.6, d + (c < 9 ? 10 : 0), W - 0.6], lift - 5.4, lift - 1.4, m.rubber, [], 9);
      for (const z of [18, W - 18]) k.plate('bottom', [c + 7, z - 12, d - 5, z + 12], lift - 1.4, lift, m.dark, [], 3);
    }
  },
  sides(k, _L, { open }) {
    const { m } = k;
    const skin = skinOf(k);
    // The corners, rounder where the sides stand full.
    const next: Record<Side, Side> = { front: 'far', far: 'back', back: 'side', side: 'front' };
    for (const f of ['front', 'far', 'back', 'side'] as const) {
      const g = next[f];
      const rows = [...steps(0, FOLD, 40), 308.4].map((v) => {
        const [i, j] = v > FOLD ? [0, 0] : [inset(f, wide(f) - R, v), inset(g, R, v)];
        return steps(0, Math.PI / 2, 8).map((q) => spot(f, wide(f) - R + (R - j) * Math.sin(q), v, -(R - (R - i) * Math.cos(q))));
      });
      k.skin(rows, skin);
    }
    for (const f of ['side', 'far'] as const) {
      if (open) continue;
      folded(k, f, [R, 0, D - R, BAND[0]], skin);
      folded(k, f, [R, BAND[1], D - R, FOLD], skin);
      const h = holedBand();
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(h.pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(h.nor, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((h.pos.length / 3) * 2), 2));
      k.put(f, g, skin);
      k.plate(f, [[R, FOLD], [D - R, FOLD], [D - R, 308.4], ...[...ARCH].reverse(), [R, 308.4]], -1.6, 0, m.shell);
      fractalMark(k, f, 36.5, 228.5, 26.2, -inset(f, 41, 241) + 0.05, k.shade(-0.22));
    }
    // The back, round its opening, whose edges reach in to the frame.
    const [a, t, b, l] = [16, 42, 149, 268];
    for (const r of [[R, 0, W - R, t], [R, t, a, l], [b, t, W - R, l], [R, l, W - R, FOLD]] as Rect[]) folded(k, 'back', r, skin);
    for (const [u, v, x, y] of [[a, t, 1, 1], [b, t, -1, 1], [b, l, -1, -1], [a, l, 1, -1]] as [number, number, number, number][]) {
      const bow = steps(0, Math.PI / 2, 6).map((q): Pt => [u + x * 10 * (1 - Math.sin(q)), v + y * 10 * (1 - Math.cos(q))]);
      const d = RX - inset('back', u + x * 4, v + y * 4);
      k.plate('back', [[u, v], ...bow], d - 2, d - 0.1, m.shell);
    }
    const [d0, d1] = [2, RX - 4];
    k.box('back', [a, t - 1.4, b, t], d0, d1, m.shell);
    k.box('back', [a, l, b, l + 1.4], d0, d1, m.shell);
    k.box('back', [a - 1.4, t, a, l], d0, d1, m.shell);
    k.box('back', [b, t, b + 1.4, l], d0, d1, m.shell);
    // The latch that lets the shell go, with a way out for cables.
    k.plate('back', [[R, FOLD], [W - R, FOLD], [W - R, 308.4], [119, 308.4], [119, 301], [116, 297.6], [48, 297.6], [45, 301], [45, 308.4], [R, 308.4]], RX - 1.6, RX, m.shell);
    k.box('back', [16, 288, 149, 288.5], RX, RX + 0.1, m.dark);
    for (const u of [16, 148.6]) k.box('back', [u, 288, u + 0.4, 308.4], RX, RX + 0.1, m.dark);
    k.box('back', [45, 297.6, 119, 308.4], RX - 9, RX - 8, m.dark);
    k.plate('back', [28.4, 298.6, 33, 302.4], RX, RX + 0.15, m.logo, [], 0.5);
    k.ring('back', 30.7, 298.4, 1.4, 0.3, RX + 0.1, m.logo);
  },
  inside(k) {
    const { m } = k;
    // Its lower end sits on the wall's foot; the card's slot lies 85 mm over the desk.
    sandwichRiser(k, 10.9, 24.6, 14);
    // The frame's front panel, with a long window for the graphics card's end, and its wings on both ends.
    const win: Hole = { r: [21.7, FY + 41.5, 87, FY + 189], rad: 11 };
    const f0 = 329 + FX - D - 9;
    k.plate('front', [14, FY + 17, 151, FY + 252], f0, f0 + 1.2, m.inner, [win, { r: [73.5, FY + 18, 91.5, FY + 27], rad: 2 }]);
    for (const [v0, v1] of [[42, 108.5], [130, 179]] as Pt[]) k.plate('front', [93, FY + v0, 141, FY + v1], f0 + 1.2, f0 + 1.6, m.inner, [], 5);
    k.plate('front', [26, FY + 200, 141, FY + 246], f0 + 1.2, f0 + 1.8, m.inner, [], 5);
    k.plate('front', [74.5, FY + 201, 91, FY + 225], f0 + 1.8, f0 + 5, m.rubber, [], 3);
    for (const v of [121.3, 191.3]) screw(k, 'front', 107, FY + v, f0 + 1.2);
    for (const u of [36, 128.5]) screw(k, 'front', u, FY + 240, f0 + 1.8);
    // The frame's uprights, at each end of both sides, and the rails along its foot.
    const rail: Pt[] = [[0, 253], [17, 253], [31, 252.3], [148, 252.3], [156, 257.1], [172, 257.1], [180, 252.3], [298, 252.3], [303, 260.6], [317, 260.6], [321, 253], [329, 253], [329, 270.6], [0, 270.6]];
    for (const f of ['side', 'far'] as const) {
      const u = (x: number) => (f === 'side' ? x + FX : D - x - FX);
      const r = (x0: number, y0: number, x1: number, y1: number): Rect => [Math.min(u(x0), u(x1)), y0 + FY, Math.max(u(x0), u(x1)), y1 + FY];
      k.box(f, r(0.5, 17.8, 8.8, 253), -15, -14, m.inner);
      k.box(f, r(320.4, 17.8, 329, 253), -15, -14, m.inner);
      k.plate(f, r(-4, 35.3, 7.2, 236), -14, -11.5, m.inner, [], 3);
      k.plate(f, r(322, 35.3, 333.2, 236), -14, -11.5, m.inner, [], 3);
      for (const x of [3.6, 326]) (screw(k, f, u(x), FY + 136.5, -11.5), screw(k, f, u(x + 2), FY + 12, -12));
      k.plate(f, rail.map(([x, y]): Pt => [u(x), y + FY]), -13.5, -12.3, m.inner, [36.8, 126.3, 188.8, 278.3].map((x): Hole => ({ r: r(x, 264.7, x + 14.2, 268), rad: 1.2 })));
    }
    // The cradle the power supply hangs in: a curved lip under its fan, and one along the wall.
    const arc = steps(0, 1, 10).map((q): Pt => [204 + q * 92, 201 + 13 * Math.sin(q * Math.PI)]);
    k.plate('far', [[185, 201], ...arc, [311, 201], [311, 217], [185, 217]].map(([x, y]): Pt => [D - x! - FX, y! + FY]), -11.6, -10.6, m.inner);
    k.plate('tray', box(185, 200, 311, 217), 9, 10, m.inner);
    k.box('far', [D - 312 - FX, FY + 201, D - 310.8 - FX, FY + 217], -76, -10.6, m.inner);
    // The power socket at the back, its lead inside, and the plug under the power supply.
    k.plate('back', [[100.5, 88], [108, 71.5], [133, 71.5], [140.5, 80], [140.5, 85], [133, 94.5], [108, 94.5]], 0, 1.8, m.rubber, [{ pts: [[107, 78], [111, 74], [130, 74], [134, 78], [134, 91.5], [107, 91.5]] }]);
    k.box('back', [107, 74, 134, 91.5], -16, -14, m.dark);
    for (const [u, v] of [[120.4, 86], [113.4, 81.5], [127.4, 81.5]] as Pt[]) k.box('back', [u - 0.7, v - 2.4, u + 0.7, v + 2.4], -14, -1, m.metal);
    for (const [u, v] of [[103, 90.5], [138, 77.5], [70, FY + 57.6], [96.7, FY + 239]] as Pt[]) screw(k, 'back', u, v, 0.4);
    const z = 45 - k.trayZ;
    k.box('tray', box(9, 60, 40, 77), z - 12, z + 12, m.rubber);
    k.box('tray', box(40, 64, 50, 73), z - 7, z + 7, m.rubber);
    k.box('tray', box(262, 219.5, 292, 236), 30, 54, m.rubber);
    k.box('tray', box(210, 226, 262, 233.5), 38, 45.5, m.rubber);
  },
};

/** The shell's paint, seen from inside too. */
const both = new WeakMap<CaseKit, THREE.Material>();
function skinOf(k: CaseKit): THREE.Material {
  let m = both.get(k);
  if (!m) {
    m = k.reg.mat(k.m.shell.clone());
    m.side = THREE.DoubleSide;
    both.set(k, m);
  }
  return m;
}
function screw(k: CaseKit, f: 'front' | 'back' | 'side' | 'far', u: number, v: number, d: number) {
  k.disc(f, u, v, 3.2, d, d + 1.4, k.m.inner, 2.7);
  k.disc(f, u, v, 1.3, d + 1.4, d + 1.5, k.m.dark);
}
