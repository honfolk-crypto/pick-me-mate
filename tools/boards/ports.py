"""
Puts together the rear picture of the measured boards that have none of their own (photos.py):

    python3 tools/boards/ports.py [board ...]

Each port is cut from another board's rear picture, one with the same kind of port in the same colour, and set where the
layout says this board has it: on a plain plate in the board's own plate colour, or see-through round it on boards sold
with bare ports. Ports are standard parts, so they look alike across makers. What is printed on the real plate is left
out. The layout gets `rear` like the others, and `rearSet` to tell these boards apart.
"""
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image

from layouts import OUT, PHOTOS, write
from photos import REAR, REAR_PX

# Where the picture of each kind of port comes from: the board, and how far down its edge the port starts (mm).
FROM = {
    ('usb-a', '#1a1a1c'): ('asus-prime-b760m-a-wifi-d4', 100.1),
    ('usb-a', '#1f6fd0'): ('msi-mag-b850m-mortar-wifi', 86.4),
    ('usb-a', '#b3202a'): ('msi-mag-z790-tomahawk-wifi', 97.2),
    ('usb-a', '#12a3a0'): ('asus-tuf-gaming-z890-plus-wifi', 92.9),
    ('usb-c', '#1a1a1c'): ('asus-tuf-gaming-b850-plus-wifi', 79.1),
    ('audio', '#1a1a1c'): ('gigabyte-x870e-aorus-master', 143.1),
    ('audio', '#e8788c'): ('msi-pro-h610m-e-ddr4', 142.8),
    ('audio', '#9ccf8f'): ('asus-prime-b650-plus', 145.5),
    ('audio', '#6aa9e0'): ('asus-prime-b760m-a-wifi-d4', 143.2),
    ('audio', '#e39a62'): ('asus-tuf-gaming-b860-plus-wifi', 130.5),
    ('audio', '#b3202a'): ('msi-mag-b650m-mortar-wifi', 140.4),
    ('spdif', '#1a1a1c'): ('msi-meg-z890-ace', 138.1),
    ('button', '#1a1a1c'): ('gigabyte-b650-gaming-x-ax-v2', 110.2),
    ('hdmi', '#1a1a1c'): ('asus-tuf-gaming-b860-plus-wifi', 12.8),
    ('dp', '#1a1a1c'): ('asus-rog-strix-b860-g-gaming-wifi', 12.7),
    ('vga', '#1a1a1c'): ('asus-prime-b650m-a-wifi-ii', 7.7),
    ('dvi', '#1a1a1c'): ('asus-prime-b550m-a-wifi-ii', 24.6),
    ('lan', '#1a1a1c'): ('asus-prime-b860-plus-wifi', 101.8),
    ('lan', '#b3202a'): ('gigabyte-b860m-gaming-x-wifi6e', 103.0),
    ('ps2', '#1a1a1c'): ('msi-pro-h610m-e-ddr4', 68.9),
    ('ps2', '#7b6fc0'): ('gigabyte-b760m-ds3h-ddr4', 5.8),
    ('ps2', '#9ccf8f'): ('msi-pro-a620m-e', 63.2),
    ('wifi', '#c8a878'): ('msi-mag-x870e-tomahawk-wifi', 127.6),
    ('wifi', '#c9a24e'): ('gigabyte-b650-aorus-elite-ax', 22.5),
    ('wifi', '#e6d9b0'): ('asus-rog-strix-z890-f-gaming-wifi', 128.5),
    ('wifi', '#e8e8ea'): ('asus-rog-strix-z890-f-gaming-wifi', 128.5),
    ('wifi', '#1a1a1c'): ('gigabyte-z890-aorus-elite-wifi7', 125.9),
}
ROUND = {'audio', 'wifi', 'button', 'ps2'}
# Metal round a port that is part of it, mm.
RIM = 0.9
SIZE = (round((REAR['y1'] - REAR['y0']) * REAR_PX), round((REAR['z1'] - REAR['z0']) * REAR_PX))


def where(p, grow=0.0):
    """A port's place in a rear picture: left, top, right, bottom in px."""
    return [(p['y'] - grow - REAR['y0']) * REAR_PX, (REAR['z1'] - p['z1'] - grow) * REAR_PX,
            (p['y'] + p['h'] + grow - REAR['y0']) * REAR_PX, (REAR['z1'] - p['z0'] + grow) * REAR_PX]


def port(layouts, p):
    """The picture of a port like this one, rim included, and whether it lies on its side here."""
    slug, y = FROM[p['t'], p.get('c', '#1a1a1c')]
    like = [q for q in layouts[slug]['ports'] if q['t'] == p['t']]
    # The one of this colour, where they are stacked.
    src = min([q for q in like if q.get('c') == p.get('c')] or like, key=lambda q: abs(q['y'] - y))
    a = np.asarray(Image.open(f'{PHOTOS}/rear/{slug}.webp').convert('RGB')).astype(np.float32)
    x0, y0, x1, y1 = where(src, RIM)
    n = 2
    cut = cv2.warpAffine(a, np.float32([[n, 0, -x0 * n], [0, n, -y0 * n]]), (round((x1 - x0) * n), round((y1 - y0) * n)), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    wide = src['h'] >= src['z1'] - src['z0']
    return np.rot90(cut) if wide != (p['h'] >= p['z1'] - p['z0']) and p['h'] != p['z1'] - p['z0'] else cut


def picture(layouts, board, plate):
    rgb = np.empty((SIZE[1], SIZE[0], 3), np.float32)
    shield = board.get('shield', '#c3c5c9')
    rgb[:] = [int(shield[i:i + 2], 16) for i in (1, 3, 5)]
    # The fine grain of painted steel.
    grain = np.random.default_rng(1).normal(0, 3.2, (SIZE[1], SIZE[0])).astype(np.float32)
    rgb += cv2.GaussianBlur(grain, (0, 0), 0.7)[..., None] * 1.6
    alpha = np.zeros((SIZE[1], SIZE[0]), np.float32)
    if plate:
        x0, y0, x1, y1 = where({'y': 0.4, 'h': 156.2, 'z0': -1.9, 'z1': 41.8})
        cv2.rectangle(alpha, (round(x0), round(y0)), (round(x1), round(y1)), 1, -1)
    # Small ports last: a button can sit inside a bigger port's rim.
    for p in sorted(board['ports'], key=lambda p: -p['h'] * (p['z1'] - p['z0'])):
        cut = port(layouts, p)
        x0, y0, x1, y1 = where(p, RIM)
        M = np.float32([[(x1 - x0) / cut.shape[1], 0, x0], [0, (y1 - y0) / cut.shape[0], y0]])
        lay = cv2.warpAffine(cut.copy(), M, SIZE, flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE)
        mask = np.zeros((SIZE[1] * 4, SIZE[0] * 4), np.uint8)
        w, h = p['h'], p['z1'] - p['z0']
        grow = 0.35 if p['t'] in ROUND else 0.7
        u0, v0, u1, v1 = [round(v * 4) for v in where(p, grow)]
        if p['t'] in ROUND and abs(w - h) < 1:
            cv2.circle(mask, ((u0 + u1) // 2, (v0 + v1) // 2), (u1 - u0) // 2, 255, -1)
        else:
            r = int(min(u1 - u0, v1 - v0) * (0.45 if p['t'] in ('usb-c', 'wifi') else 0.06))
            cv2.rectangle(mask, (u0 + r, v0 + r), (u1 - r, v1 - r), 255, -1)
            mask = cv2.dilate(mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))
        m = cv2.resize(mask, SIZE, interpolation=cv2.INTER_AREA).astype(np.float32) / 255
        # A soft shadow where the port sinks into the plate.
        dark = np.clip(cv2.GaussianBlur(m, (0, 0), 2.2) * 1.2, 0, 1) * 0.45
        rgb *= (1 - dark * (1 - m))[..., None]
        rgb = rgb * (1 - m[..., None]) + lay * m[..., None]
        alpha = np.maximum(alpha, m)
    a = (alpha > 0.5) * 255 if not plate else alpha * 255
    return Image.fromarray(np.dstack([rgb.clip(0, 255), a]).astype(np.uint8))


def main(only):
    layouts = json.load(open(OUT))
    for slug, board in layouts.items():
        if 'photo' in board or not board.get('ports') or (only and slug not in only):
            continue
        if board.get('rear') and not board.get('rearSet'):
            continue
        plate = any(c['k'] in ('io', 'other') and c['h'] > 25 and min(x for x, _ in c['p']) <= 4 for c in board['covers'])
        picture(layouts, board, plate).save(f'{PHOTOS}/rear/{slug}.webp', quality=82, method=5)
        board['rear'], board['rearSet'] = 'plate' if plate else 'bare', 1
        print(slug, board['rear'])
    write(OUT, layouts)


if __name__ == '__main__':
    main(sys.argv[1:])
