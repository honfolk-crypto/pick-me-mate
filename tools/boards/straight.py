"""
Fetches ASRock's own straight-on and rear photos of the boards in asrock-photos.json, and straightens them:

    python3 tools/boards/straight.py <research folder> [board ...]

ASRock's site refuses scripts and Icecat only has its small angled pictures, so these are ASRock's product photos as
its resellers show them (docs/PICTURES.md, "ASRock boards"). For each board the file has the page, both pictures, and
`mm`: which spot of the board each pixel of the straight-on one shows (x = a·px + b·py + c, then y the same way), from
fitting the mounting holes. Writes photos/<board>/top.jpg for layouts.py and full/<board>.top and .rear for photos.py.
"""
import json
import os
import sys
import urllib.request

import cv2
import numpy as np

from layouts import ROOT, SIZE

SOURCES = json.load(open(os.path.join(ROOT, 'tools/boards/asrock-photos.json')))
AGENT = {'User-Agent': 'PickMeMatePictures/1.0'}


def on_board(slug, px=4, room=8):
    """The transform that lays the straight-on photo out at `px` per mm with `room` mm round the board."""
    return np.array([[px, 0, room * px], [0, px, room * px]]) @ np.vstack([np.reshape(SOURCES[slug]['mm'], (2, 3)), [0, 0, 1]])


def main(src, only):
    from photos import load

    parts = {p['slug'][5:]: p for p in json.load(open(os.path.join(ROOT, 'packages/shared/data/parts.json'))) if p['category'] == 'mobo'}
    os.makedirs(f'{src}/full', exist_ok=True)
    for slug, q in SOURCES.items():
        if only and slug not in only:
            continue
        for name in ('top', 'rear'):
            to = f'{src}/full/{slug}.{name}'
            if not os.path.exists(to):
                open(to, 'wb').write(urllib.request.urlopen(urllib.request.Request(q[name], headers=AGENT), timeout=60).read())
        w, h = parts[slug]['specs'].get('dim') or SIZE[parts[slug]['specs']['ff']]
        full, M = load(f'{src}/full/{slug}.top'), on_board(slug)
        if M[0, 0] < 0.8:
            full = cv2.GaussianBlur(full, (0, 0), 0.4 / M[0, 0])
        out = cv2.warpAffine(full, M, (round((w + 16) * 4), round((h + 16) * 4)), flags=cv2.INTER_CUBIC, borderValue=(255, 255, 255))
        os.makedirs(f'{src}/photos/{slug}', exist_ok=True)
        cv2.imwrite(f'{src}/photos/{slug}/top.jpg', out, [cv2.IMWRITE_JPEG_QUALITY, 95])


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
