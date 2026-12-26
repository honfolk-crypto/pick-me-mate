"""
Makes the pictures the measured boards wear from the makers' full-size photos on Open Icecat:

    pip install numpy opencv-python-headless pillow
    python3 tools/boards/photos.py <research folder> [board ...]

- apps/web/public/boards/<board>.webp: the straight-on photo again, at up to 7 pixels per mm instead of 4, where the
  maker's own picture is that sharp
- apps/web/public/boards/rear/<board>.webp: the rear ports seen straight from behind, 6 pixels per mm, cut to the window
  given by REAR below; see-through round the ports on boards without a plate
- `rear` in moboLayouts.json: which boards have that picture ('plate' or 'bare')

The research folder is the one layouts.py reads (run that first). Its small pictures say which of the maker's to fetch:
the straight-on one is matched to top.jpg by its details, the rear one to the board's measured ports, both to a fraction
of a mm. Downloads are kept in <research folder>/full. Boards Icecat doesn't have keep what they have.
"""
import glob
import io
import json
import os
import sys
import urllib.parse
import urllib.request
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor

import cv2
import numpy as np
from PIL import Image, ImageCms

from layouts import OUT, PHOTOS, ROOT, SIZE, fill_background, write
from straight import SOURCES

ICECAT = 'https://live.icecat.biz/api'
# What a rear picture shows, mm: along the board's edge from y0 to y1, off its face from z0 to z1.
REAR = {'y0': -1.5, 'y1': 158, 'z0': -5, 'z1': 43.5}
REAR_PX = 6
# Sharper than this (px per mm) and the full-size photo is worth its larger file.
WORTH, MOST = 5.4, 7
# Boards whose rear picture isn't the first wide one in the maker's gallery: which one it is.
REAR_AT = {'asus-prime-b650-plus': 6, 'asus-rog-strix-b650-a-gaming-wifi': 7, 'asus-tuf-gaming-b550-plus-wifi-ii': 9}

cv2.setNumThreads(1)


def gallery(part):
    for code in (part.get('mpn') or '').split(','):
        q = urllib.parse.urlencode({'lang': 'EN', 'shopname': 'openIcecat-live', 'Brand': part['brand'], 'ProductCode': code.strip()})
        try:
            d = json.load(urllib.request.urlopen(f'{ICECAT}?{q}', timeout=40))
        except OSError:
            continue
        pics = [g['Pic'] for g in (d.get('data') or {}).get('Gallery') or []]
        if pics:
            return pics
    return []


def load(path):
    """A photo on white, in sRGB, as OpenCV has it."""
    im = Image.open(path)
    icc = im.info.get('icc_profile')
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA')
        white = Image.new('RGBA', im.size, 'white')
        white.alpha_composite(im)
        im = white
    im = im.convert('RGB')
    if icc:
        try:
            im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile('sRGB'), outputMode='RGB')
        except ImageCms.PyCMSError:
            pass
    return cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2BGR)


def match(small, top, n=6000, near=1.2):
    """The perspective that lays one picture of a board over another, and how many details agree on it."""
    sift = cv2.SIFT_create(n)
    grey = lambda a: a if a.ndim == 2 else cv2.cvtColor(a, cv2.COLOR_BGR2GRAY)
    (k, d), (kt, dt) = sift.detectAndCompute(grey(small), None), sift.detectAndCompute(grey(top), None)
    if d is None or len(d) < 20:
        return None, 0
    m = [p for p, q in cv2.BFMatcher().knnMatch(d, dt, k=2) if p.distance < 0.75 * q.distance]
    if len(m) < 20:
        return None, 0
    H, ok = cv2.findHomography(np.float32([k[p.queryIdx].pt for p in m]), np.float32([kt[p.trainIdx].pt for p in m]), cv2.RANSAC, near, maxIters=8000, confidence=0.9999)
    return (H, int(ok.sum())) if H is not None else (None, 0)


def alike(a, b):
    """Whether two laid-over pictures show the same thing: makers also show a board with its heatsinks taken off."""
    blur = lambda q: cv2.GaussianBlur(cv2.resize(q, (260, 320), interpolation=cv2.INTER_AREA), (0, 0), 2).astype('float32')
    return cv2.blur(np.abs(blur(a) - blur(b)), (30, 30))[20:-20, 20:-20].max() < 50


def measured(src, slug):
    """The picture the board was measured on."""
    wide = f'{src}/photos/{slug}/top-wide.jpg'
    return wide if json.load(open(f'{src}/boards/{slug}.json')).get('photoWide') else f'{src}/photos/{slug}/top.jpg'


def pick(src, slug):
    """Which of the maker's pictures is the straight-on one and which the rear one, from the small copies."""
    top = cv2.imread(measured(src, slug), 0)
    best, rear = (0, None), REAR_AT.get(slug)
    for f in sorted(glob.glob(f'{src}/photos/{slug}/maker-[0-9]*.jpg')):
        i = int(f.split('-')[-1][:-4])
        im = cv2.imread(f, 0)
        ys, xs = np.where(im < 235)
        if len(xs) < 100:
            continue
        wide = (np.percentile(xs, 99.8) - np.percentile(xs, 0.2)) / (np.percentile(ys, 99.8) - np.percentile(ys, 0.2))
        if wide >= 3.1 and (rear is None or i < rear) and slug not in REAR_AT:
            rear = i
        H, n = match(im, top, 2000, 2)
        if n > best[0] and alike(cv2.warpPerspective(im, H, top.shape[::-1], borderValue=255), top):
            best = (n, i)
    return best[1], rear


def sharper(path, slug, d, board, w, h, src):
    """The straight-on photo at the full-size picture's own sharpness, or None where that gains little."""
    top, full = cv2.imread(measured(src, slug)), load(path)
    k = min(1, 2200 / max(full.shape[:2]))
    H, n = match(cv2.resize(full, None, fx=k, fy=k, interpolation=cv2.INTER_AREA), top)
    if n < 40:
        return None
    mid = np.float32([[[top.shape[1] / 2, top.shape[0] / 2], [top.shape[1] / 2 + 100, top.shape[0] / 2]]])
    a, b = cv2.perspectiveTransform(mid, np.linalg.inv(H))[0]
    native = float(np.linalg.norm(b - a)) / 25 / k
    if native < (4.3 if slug in SOURCES else WORTH):
        return None
    px = min(native, MOST)
    z = px / 4
    M = np.array([[z, 0, (z - 1) / 2], [0, z, (z - 1) / 2], [0, 0, 1]]) @ H @ np.diag([k, k, 1.0])
    if native > px * 1.3:
        full = cv2.GaussianBlur(full, (0, 0), native / px * 0.4)
    out = cv2.warpPerspective(full, M, (round(top.shape[1] * z), round(top.shape[0] * z)), flags=cv2.INTER_LANCZOS4, borderValue=(255, 255, 255))
    return fill_background(Image.fromarray(cv2.cvtColor(out, cv2.COLOR_BGR2RGB)), d, board, w, h, px)


def square(rgba):
    """Gives a plate back the bright rim that was taken for the white round it, and trims what sticks out."""
    a = rgba[:, :, 3] > 127
    ys, xs = np.where(a.mean(axis=1) > 0.4)[0], np.where(a.mean(axis=0) > 0.4)[0]
    inside = np.zeros_like(a)
    inside[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1] = True
    out = rgba.copy()
    out[inside & ~a, :3] = (205, 207, 210)
    out[:, :, 3] = np.where(inside, 255, 0)
    return out


def rear_view(path, board, slug=None):
    """The rear picture cut to REAR, lined up with the measured ports, and whether it shows a plate or bare ports."""
    a = load(path)
    ys, xs = np.where(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY) < 232)
    (x0, x1), (y0, y1) = np.percentile(xs, [0.1, 99.9]), np.percentile(ys, [0.1, 99.9])
    plate = (x1 - x0) / (y1 - y0) < 3.55
    # ASRock's pictures of bare ports are often a little too wide or narrow: `wide` takes that back out.
    # At 1000 px across: how strongly the picture changes across and down, and where the ports' edges should be.
    W, pad = 1000, 40
    k = W / (x1 - x0)
    H = round((y1 - y0) * k) + 2 * pad
    im = cv2.warpAffine(cv2.GaussianBlur(a, (0, 0), 0.4 / k) if k < 1 else a, np.float32([[k, 0, pad - x0 * k], [0, k, pad - y0 * k]]), (W + 2 * pad, H), flags=cv2.INTER_CUBIC, borderValue=(255,) * 3)
    grey = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
    change = [cv2.GaussianBlur(np.minimum(np.abs(cv2.Sobel(grey, cv2.CV_32F, *way)), 120), (0, 0), 3) for way in ((1, 0), (0, 1))]
    change = [g - g.mean() for g in change]
    P, t = board['ports'], np.linspace(0.15, 0.85, 8)
    edges = [
        np.array([(y, p['z0'] + (p['z1'] - p['z0']) * q) for p in P for y in (p['y'], p['y'] + p['h']) for q in t]),
        np.array([(p['y'] + p['h'] * q, z) for p in P for z in (p['z0'], p['z1']) for q in t]),
    ]

    def score(s, tx, ty, wide=1):
        total = 0
        for g, e in zip(change, edges):
            u, v = (e[:, 0] * s * wide + tx).astype(int), (ty - e[:, 1] * s).astype(int)
            ok = (u >= 0) & (u < g.shape[1]) & (v >= 0) & (v < g.shape[0])
            total += np.where(ok, g[v.clip(0, g.shape[0] - 1), u.clip(0, g.shape[1] - 1)], -30).mean()
        return total

    ours = SOURCES.get(slug, {})
    widths = (0.96, 0.98, 1, 1.02, 1.04, 1.06) if ours and not plate else (1,)
    s0 = W / 165 if plate else W / (max(p['y'] + p['h'] for p in P) - min(p['y'] for p in P))
    scales = np.linspace(s0 * 0.93, s0 * 1.08, 16)
    best = max((score(s, tx, ty, wide), s, tx, ty, wide) for wide in widths for s in scales for tx in range(pad - 80, pad + 110, 4) for ty in range(H - pad - 110, H - pad + 70, 4))
    for step in (2, 1, 0.5):
        for _ in range(12 if ours else 6):
            _, s, tx, ty, wide = best
            tries = [(s + i * step * 0.004 * s0, tx + j * step, ty + l * step, wide + m * step * 0.004) for i in (-1, 0, 1) for j in (-1, 0, 1) for l in (-1, 0, 1) for m in ((-1, 0, 1) if ours else (0,))]
            near = max((score(*t), *t) for t in tries)
            if near[0] <= best[0]:
                break
            best = near
    good, s, tx, ty, wide = best
    if good < (50 if ours else 60):
        return None, None
    z = REAR_PX / s
    M = np.float32([[k * z / wide, 0, (pad - x0 * k - tx) * z / wide - REAR['y0'] * REAR_PX], [0, k * z, (pad - y0 * k - ty) * z + REAR['z1'] * REAR_PX]])
    if 'ends' in ours:
        # Lined up by its middle ports alone: where its first and last port came out, and where the board has them (mm).
        (a0, b0), (a1, b1) = [[(y - REAR['y0']) * REAR_PX for y in pair] for pair in ours['ends']]
        grow = (b1 - b0) / (a1 - a0)
        M[0] = M[0] * grow + np.float32([0, 0, b0 - a0 * grow])
    size = (round((REAR['y1'] - REAR['y0']) * REAR_PX), round((REAR['z1'] - REAR['z0']) * REAR_PX))
    if k * z < 1:
        a = cv2.GaussianBlur(a, (0, 0), 0.4 / (k * z))
    out = cv2.warpAffine(a, M, size, flags=cv2.INTER_CUBIC, borderValue=(255,) * 3)
    # The white round it is see-through, and so is all below the board where there is no plate.
    white = ((out.min(axis=2) >= 244) * 255).astype(np.uint8)
    white = cv2.copyMakeBorder(white, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=255)
    cv2.floodFill(white, None, (0, 0), 128)
    clear = cv2.dilate((white == 128).astype(np.uint8), np.ones((3, 3), np.uint8))[1:-1, 1:-1] > 0
    row = lambda z: round((REAR['z1'] - z) * REAR_PX)
    if plate:
        # A white plate has no edge to stop at; the case's opening is all plate.
        clear[row(41.5):row(-3), round(2 * REAR_PX):round((156.5 - REAR['y0']) * REAR_PX)] = False
        # Round holes for aerials the board is sold without: the picture shows the white behind them.
        n, spots, box, _ = cv2.connectedComponentsWithStats((out.min(axis=2) >= 250).astype(np.uint8))
        for i in range(1, n):
            _, _, wide, high, area = box[i] / REAR_PX
            if 4.5 < wide < 8 and abs(wide - high) < 1 and 0.65 < area / REAR_PX / wide / high < 0.9:
                clear |= cv2.dilate((spots == i).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    else:
        clear[row(0.7):] = True
    rgba = np.dstack([cv2.cvtColor(out, cv2.COLOR_BGR2RGB), np.where(clear, 0, 255).astype(np.uint8)])
    return Image.fromarray(square(rgba) if plate else rgba), 'plate' if plate else 'bare'


def one(job):
    src, slug, part, board, files = job
    d = json.load(open(f'{src}/boards/{slug}.json'))
    w, h = part['specs'].get('dim') or SIZE[part['specs']['ff']]
    said = []
    if files[0]:
        img = sharper(files[0], slug, d, board, w, h, src)
        if img:
            img.save(f'{PHOTOS}/{slug}.webp', quality=76, method=5)
            said.append(f'{img.width}x{img.height}')
    kind = None
    if files[1] and board.get('ports'):
        img, kind = rear_view(files[1], board, slug)
        if img:
            img.save(f'{PHOTOS}/rear/{slug}.webp', quality=80, method=5)
            said.append(kind)
    return slug, kind, said


def main(src, only):
    boards = {p['slug'][5:]: p for p in json.load(open(os.path.join(ROOT, 'packages/shared/data/parts.json'))) if p['category'] == 'mobo'}
    layouts = json.load(open(OUT))
    slugs = [s for s in layouts if (not only or s in only) and 'photo' not in layouts[s]]
    os.makedirs(f'{src}/full', exist_ok=True)
    os.makedirs(f'{PHOTOS}/rear', exist_ok=True)
    with ProcessPoolExecutor() as ex:
        chosen = dict(zip(slugs, ex.map(pick, [src] * len(slugs), slugs)))

    def fetch(slug):
        if slug in SOURCES:  # straight.py has them.
            return [f'{src}/full/{slug}.top', f'{src}/full/{slug}.rear']
        files = []
        pics = None
        for i, name in zip(chosen[slug], ('top', 'rear')):
            to = f'{src}/full/{slug}.{name}'
            if i is not None and not os.path.exists(to):
                pics = gallery(boards[slug]) if pics is None else pics
                # Its order is the one the small copies were saved in.
                if i < len(pics):
                    open(to, 'wb').write(urllib.request.urlopen(pics[i], timeout=60).read())
                elif name == 'rear':
                    to = f'{src}/photos/{slug}/maker-{i}.jpg'
            files.append(to if i is not None and os.path.exists(to) else None)
        return files

    with ThreadPoolExecutor(4) as ex:
        files = dict(zip(slugs, ex.map(fetch, slugs)))
    with ProcessPoolExecutor() as ex:
        for slug, kind, said in ex.map(one, [(src, s, boards[s], layouts[s], files[s]) for s in slugs]):
            print(slug, *said)
            if kind:
                layouts[slug]['rear'] = kind
                layouts[slug].pop('rearSet', None)
    write(OUT, layouts)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
