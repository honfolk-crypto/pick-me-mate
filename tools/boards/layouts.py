"""
Turns the motherboard research (one traced JSON and one straightened photo per board) into what the site draws from:

    python3 tools/boards/layouts.py <research folder>

- apps/web/src/lib/moboLayouts.json: the numbers the 3D view needs, small and in one file
- apps/web/src/lib/moboPlaces.json: the few of them the flat plan needs too
- apps/web/public/boards/<board>.webp: the photo each measured board wears
- packages/shared/data/parts.json: which slot position the first x16 slot is in (`pcie`), and the distance from the
  socket to it (`sd`) where no review's figure is there already

The research folder has boards/<board>.json and photos/<board>/top.jpg; see docs/MOBO_LOOKS.md. Boards whose research
file is missing are left as they are.
"""
import json
import os
import re
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
OUT = os.path.join(ROOT, 'apps/web/src/lib/moboLayouts.json')
PLACES = os.path.join(ROOT, 'apps/web/src/lib/moboPlaces.json')
PHOTOS = os.path.join(ROOT, 'apps/web/public/boards')
SIZE = {'EATX': (277, 305), 'ATX': (244, 305), 'mATX': (244, 244), 'ITX': (170, 170)}
KIND = {'io': 'io', 'vrmTop': 'vrm', 'vrmSide': 'vrm', 'm2': 'm2', 'chipset': 'chipset', 'plate': 'plate'}
# Heights off the board (mm) of plugs and headers, by what the research calls them; 7 for anything else.
HEADER_Z = [('usb3', 9), ('usbc', 6.5), ('hdmi', 5.5), ('pcie-8pin', 12.6), ('qcode', 3), ('debug', 1), ('button', 5), ('chip', 1.5)]

# The sleeve of the audio capacitors: the photo shows only their silver tops.
GOLD = '#b08a3c'

# Nothing stands taller than the opening for the rear I/O.
TOP = 43.8

r1 = lambda v: round(float(v), 1)
pts = lambda p: [[r1(x), r1(y)] for x, y in p]


def margin(d):
    """Room round the board in its photo, mm."""
    return 40 if d.get('photoWide') else 8


def camera(d, w, h):
    """How the photo spreads things that stand off the board: how much per mm of height, and seen from which point."""
    if d.get('photoCamera'):
        x, y, height = d['photoCamera']
        return 1 / height, x, y
    return d.get('perspectiveRemoved') or 0, w / 2, h / 2


def right_edge(img, d, w, h):
    """Many boards step in on the right for the SATA ports. The board's right edge as x, y points, or None if straight."""
    a = np.asarray(img).min(axis=2)
    top = left = margin(d) * 4
    ins = []
    for y in range(int(h)):
        # White background, unbroken from the board's nominal edge inwards.
        row = a[top + y * 4 + 2, left + int(w * 4) - 160:left + int(w * 4) - 2][::-1]
        stop = np.argmax(row < 250) if (row < 250).any() else 0
        ins.append(stop / 4)
    ins = np.array([np.median(ins[max(0, i - 2):i + 3]) for i in range(len(ins))])
    if ins[8:-8].max() < 3:
        return None
    ins[:8], ins[-8:] = ins[8], ins[-9]
    ins[ins < 1.2] = 0

    def simplify(i, j):
        t = np.linspace(ins[i], ins[j], j - i + 1)
        d = np.abs(ins[i:j + 1] - t)
        k = int(d.argmax())
        return [i, j] if d[k] < 1 else simplify(i, i + k)[:-1] + simplify(i + k, j)

    return [[r1(w - ins[i]), float(h if i == len(ins) - 1 else i)] for i in simplify(0, len(ins) - 1)]


def fill_background(img, d, board, w, h, px=4):
    """Paints the white behind the board in the board's colour, so no white rim shows on parts at its edge. `px`: pixels per mm."""
    a = np.asarray(img).copy()
    white = Image.fromarray(((a.min(axis=2) >= 248) * 255).astype('uint8'))
    k, cx, cy = camera(d, w, h)
    sx, sy = board.get('shift', (0, 0))
    draw = ImageDraw.Draw(white)
    m = margin(d)
    dark = []
    for c, seen in zip(d['covers'], board['covers']):
        s = 1 / (1 - k * c['h'])
        at = [(((x - cx) * s + cx + sx * c['h'] + m) * px, ((y - cy) * s + cy + sy * c['h'] + m) * px) for x, y in c['poly']]
        # White that shows through at a dark cover's edge is behind the board too; a light cover may be that white itself.
        if int(seen['c'][1:3], 16) < 0x80:
            dark.append((at, seen['c']))
        else:
            draw.polygon(at, fill=0, outline=0)
    W, H = white.size
    # From every white spot on the picture's rim.
    for x, y in [(x, y) for x in range(0, W, 12) for y in (0, H - 1)] + [(x, y) for y in range(0, H, 12) for x in (0, W - 1)]:
        if white.getpixel((x, y)) == 255:
            ImageDraw.floodfill(white, (x, y), 128)
    bg = np.asarray(white) == 128
    for _ in range(2):
        g = bg.copy()
        g[1:] |= bg[:-1]
        g[:-1] |= bg[1:]
        g[:, 1:] |= bg[:, :-1]
        g[:, :-1] |= bg[:, 1:]
        bg = g
    rgb = lambda c: [int(c[i:i + 2], 16) for i in (1, 3, 5)]
    a[bg] = rgb(board['pcb'])
    for at, c in dark:
        own = Image.new('1', white.size)
        ImageDraw.Draw(own).polygon(at, fill=1, outline=1)
        a[bg & np.asarray(own)] = rgb(c)
    see_through(a, board, m, px)
    return Image.fromarray(a)


def see_through(a, board, m, px):
    """Darkens the holes through the board, which show the photo's white background."""
    hole = np.zeros(a.shape[:2], 'uint8')
    n, label, box, mid = cv2.connectedComponentsWithStats((a.min(axis=2) >= 247).astype('uint8'))
    for i in range(1, n):
        x, y, w, h, size = box[i]
        if not (2.6 * px <= min(w, h) and max(w, h) <= 5.2 * px and abs(w - h) < 0.18 * w and 0.72 < size / (w * h) < 0.86):
            continue
        # The tops of capacitors can be as white.
        if any(np.hypot((r[0] + m) * px - mid[i][0], (r[1] + m) * px - mid[i][1]) < 4 * px for r in board['rounds']):
            continue
        hole[y:y + h, x:x + w] |= label[y:y + h, x:x + w] == i
    hole = cv2.dilate(hole, np.ones((3, 3), 'uint8'))
    a[hole > 0] = (0x1b, 0x1c, 0x1f)


def cover_colour(c, colour):
    """The colour near a cover's own edge (its middle may hold a lit logo), with most of any tint taken out."""
    q = c['poly']
    mx, my = sum(p[0] for p in q) / len(q), sum(p[1] for p in q) / len(q)
    seen = []
    for (x0, y0), (x1, y1) in zip(q, q[1:] + q[:1]):
        for t in (0.25, 0.5, 0.75):
            x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
            x, y = x + (mx - x) * 0.12, y + (my - y) * 0.12
            seen.append(colour(x - 1, y - 1, x + 1, y + 1, c['h'], 0.9))
    r, g, b = np.median([[int(v[i:i + 2], 16) for i in (1, 3, 5)] for v in seen], axis=0)
    grey = (r + g + b) / 3
    return '#' + ''.join(f'{int(grey + (v - grey) * 0.35):02x}' for v in (r, g, b))


def connector(s):
    """How long a slot really is (16, 4 or 1): many x1 slots are built into a full-length one."""
    return s.get('connector') or (16 if 'full-length' in s.get('note', '') else s['size'])


def outline(o):
    return o['poly'] if isinstance(o, dict) else o


def reader(img, d, w, h):
    """Reads the colour a part's sides should have: the middle colour of its picture, a shade darker."""
    a = np.asarray(img)
    k, cx, cy = camera(d, w, h)
    sx, sy = d.get('photoShiftPerMm') or (0, 0)
    m = margin(d)

    def colour(x0, y0, x1, y1, z, dark=0.8, share=50):
        at = lambda x, y: (int(((x - cx) / (1 - k * z) + cx + sx * z + m) * 4), int(((y - cy) / (1 - k * z) + cy + sy * z + m) * 4))
        (u0, v0), (u1, v1) = at(x0, y0), at(x1, y1)
        q = a[max(0, v0):max(0, v1) + 1, max(0, u0):max(0, u1) + 1].reshape(-1, 3)
        return '#' + ''.join(f'{int(v * dark):02x}' for v in np.percentile(q, share, axis=0)) if len(q) else '#17181b'

    return colour


def upright_sata(b, w, h):
    """
    Puts right the SATA plugs that stand up, which the research gives as a corner and a count (8 x 17 mm each, height 9):
    a row along the bottom lies along x, pairs share their 17 mm, and one that reaches past the edge faces out of it.
    """
    dark = int(b['pcb'][1:3], 16) < 0x90
    plugs = [q for q in b['boxes'] if q[4] == 9 and abs(q[2] - 8) < 0.1 and q[3] in (17, 34)]
    for q in plugs:
        x, y = q[:2]
        near = [o for o in plugs if o is not q and abs(o[1] - y) < 1]
        q[3] = 17
        if y + 17 > h or any(14 < abs(o[0] - x) < 20 for o in near):
            q[2:4] = [17 if x + 17 <= w else r1(w - x), min(8, r1(h - y))]
        elif any(4 < o[0] - x < 8 for o in near):
            q[2] = r1(min(o[0] - x for o in near if o[0] > x))
        if x + q[2] > w + 2:
            q[2], q[3], q[4] = r1(w + 0.5 - x), 16, 7
        elif x + q[2] > w:
            q[2] = r1(w - x)
    for q in b['boxes']:
        # Read off the white behind the board.
        if (q in plugs or q[4] == 14) and dark and min(int(q[5][i:i + 2], 16) for i in (1, 3, 5)) > 0x90:
            q[5] = '#1b1b1e'


def power_plugs(b, colour):
    """All power plugs of a board are alike. The 24-pin tells: heatsinks often hang over the others in the photo."""
    lum = lambda q: int(q[5][1:3], 16)
    plugs = [q for q in b['boxes'] if q[4] == 12.6]
    main = next((q for q in plugs if max(q[2:4]) > 50), None)
    if not main:
        return
    if lum(main) > 0x50:
        # White ones: more than half of what shows is their dark pin holes.
        main[5] = colour(main[0] + 0.8, main[1] + 0.8, main[0] + main[2] - 0.8, main[1] + main[3] - 0.8, main[4], share=82)
    for q in plugs:
        if lum(main) > 0x50 or lum(q) > 0x40:
            q[5] = main[5]


def compact(d, w, h, img):
    colour = reader(img, d, w, h)
    edge = right_edge(img, d, w, h)
    edge_at = lambda y: float(np.interp(y, [p[1] for p in edge], [p[0] for p in edge])) if edge else w
    covers = []
    for c in d['covers']:
        q = {'k': KIND.get(c['kind'], 'other'), 'p': pts(c['poly']), 'h': r1(min(c['h'], TOP)), 'c': c.get('side') or cover_colour(c, colour)}
        steps = [{'p': pts(s['poly']), 'h': r1(min(s['h'], TOP))} for s in c.get('steps') or []]
        if steps:
            q['steps'] = steps
        light = c.get('light')
        if light:
            if isinstance(light, dict) or isinstance(light[0], list) and isinstance(light[0][0], (int, float)):
                light = [light]
            q['light'] = [pts(outline(p)) for p in light]
        covers.append(q)
    boxes = []
    for x, y, pins, *way in d.get('eps') or []:
        long = pins / 2 * 4.2 + 1.4
        boxes.append([x, y, 10, long, 12.6] if way and way[0] == 'v' else [x, y, long, 10, 12.6])
    if d.get('atx24'):
        x, y, *way = d['atx24']
        boxes.append([x, y, 52, 10.5, 12.6] if way and way[0] == 'h' else [x, y, 10.5, 52, 12.6])
    for s in d.get('sata') or []:
        up = 'edge' not in s.get('side', 'edge')
        sw, sh = s.get('w'), s.get('h')
        if up:
            boxes.append([s['x'], s['y'], sw or 8, sh or 17 * s['n'], 9])
        elif 'bottom' in s.get('side', ''):
            boxes.append([s['x'], s['y'], sw or 16 * ((s['n'] + 1) // 2), h - s['y'], 14 if s['n'] > 1 else 7])
        else:
            boxes.append([s['x'], s['y'], max(6, edge_at(s['y'] + 8) + 0.5 - s['x']), sh or 16 * ((s['n'] + 1) // 2), 14 if s['n'] > 1 else 7])
    for q in d.get('headers') or []:
        z = q.get('z') or next((z for k, z in HEADER_Z if k in q['t'].lower()), 7)
        boxes.append([q['x'], q['y'], q['w'], q['h'], z])
    for x, y in d.get('chokes') or []:
        boxes.append([x - 4.6, y - 4.6, 9.2, 9.2, 6])
    # Behind a cover, by more than e.
    under = lambda x, y, e=0: any(cv2.pointPolygonTest(np.float32(c['p']), (float(x), float(y)), True) > e for c in covers)
    gold = [q[:2] for q in d.get('goldCaps') or []]
    rounds = [[x, y, *(r or [3.2]), 7.6] for x, y, *r in (d.get('caps') or []) + (d.get('goldCaps') or [])]
    if d.get('battery') and not under(*d['battery']):
        rounds.append([*d['battery'], 10, 4.6])
    out = {
        'k': round(camera(d, w, h)[0], 5),
        'pcb': colour(0, 0, w, h, 0, 1) if d.get('pcb') is None else d['pcb'],
        'covers': covers,
        'socket': [r1(v) for v in d['socket']],
        'dimm': [r1(v) for v in d['dimm']],
        'dimmY': [r1(v) for v in d['dimmY']],
        'dimmC': colour(min(d['dimm']), d['dimmY'][0] + 9, max(d['dimm']), d['dimmY'][1] - 9, 4),
        'slots': [{'y': r1(s['y']), 'x': r1(s['x0']), 's': connector(s), **({} if s.get('clip', True) else {'open': 1}), **({'a': 1} if s.get('armour') else {'c': colour(s['x0'] + 2, s['y'] - 3, s['x0'] + 22, s['y'] + 3, 11)})} for s in d['slots']],
        'boxes': [[*(r1(v) for v in b), colour(b[0] + 0.8, b[1] + 0.8, b[0] + b[2] - 0.8, b[1] + b[3] - 0.8, b[4])] for b in boxes if 1 - b[2] < b[0] < w - 1 and 1 - b[3] < b[1] < h - 1 and min(b[2:4]) > 0.5],
        'rounds': [[*(r1(v) for v in b), GOLD if b[:2] in gold else colour(b[0] - 2, b[1] - 2, b[0] + 2, b[1] + 2, b[3], 0.9)] for b in rounds if not under(b[0], b[1], 1.5)],
    }
    if margin(d) != 8:
        out['m'] = margin(d)
    if edge:
        out['edge'] = edge
    if d.get('photoCamera'):
        out['cam'] = [r1(v) for v in d['photoCamera'][:2]]
    if d.get('boardLight'):
        out['lit'] = [pts(p) for p in d['boardLight']]
    if d.get('photoShiftPerMm'):
        out['shift'] = [round(v, 4) for v in d['photoShiftPerMm']]
    if d.get('io'):
        out['ports'] = [{'t': p['t'], **{k: r1(p[k]) for k in ('y', 'h', 'z0', 'z1')}, **({'c': p['colour']} if p.get('colour') else {})} for p in d['io'] if all(k in p for k in ('y', 'h', 'z0', 'z1'))]
        # Boards without a plate of their own come with a plain steel one to clip into the case.
        out['shield'] = (d.get('ioShield') or {}).get('colour', '#c3c5c9')
    bare = next((m for m in d.get('m2') or [] if not m.get('cover') and 'x' in m), None)
    if bare and bare is d['m2'][0]:
        out['ssd'] = [r1(bare['x']), r1(bare['y'])]
    upright_sata(out, w, h)
    power_plugs(out, colour)
    return out


def set_specs(slug, board, specs, dim):
    """Puts what the fit checks use into parts.json, changing only this board's line of it."""
    slot = next((s for s in board['slots'] if s['s'] == 16), None)
    if not slot:
        return
    path = os.path.join(ROOT, 'packages/shared/data/parts.json')
    text = open(path).read()
    at = text.index(f'"slug": "mobo-{slug}"')
    end = text.index('"slug":', at + 8) if '"slug":' in text[at + 8:] else len(text)
    part = text[at:end]
    new = {} if specs['ff'] == 'ITX' else {'pcie': max(1, round((slot['y'] - 162.5) / 20.32) + 1)}
    # The checks use the distance as drawn; a figure that is there already stays when it is as good as the same.
    sd = slot['y'] - board['socket'][1]
    if abs(specs.get('sd', 0) - sd) > 1.6:
        new['sd'] = round(sd)
    if dim:
        new['dim'] = dim
    for k, v in new.items():
        if k in specs:
            part = re.sub(rf'"{k}": \d+', f'"{k}": {v}', part)
        else:
            part = re.sub(r'( *)("ram": \d+),', rf'\1\2,\n\1"{k}": {v},', part, count=1)
    open(path, 'w').write(text[:at] + part + text[end:])


def place(b):
    """The few positions the flat plan needs, kept apart so that the page doesn't load every layout."""
    slot = next((s for s in b['slots'] if s['s'] == 16), None)
    return {'s': b['socket'], 'r': b['dimm'], 'y': b['dimmY'], **({'x': [slot['x'], slot['y']]} if slot else {})}


def write(path, boards):
    lines = ',\n'.join(f'{json.dumps(k)}:{json.dumps(boards[k], separators=(",", ":"))}' for k in sorted(boards))
    open(path, 'w').write('{\n' + lines + '\n}\n')


def main(src):
    boards = {p['slug'][5:]: p for p in json.load(open(os.path.join(ROOT, 'packages/shared/data/parts.json'))) if p['category'] == 'mobo'}
    old = json.load(open(OUT)) if os.path.exists(OUT) else {}
    read = lambda s: json.load(open(os.path.join(src, 'boards', s + '.json')))
    os.makedirs(PHOTOS, exist_ok=True)
    for slug, part in boards.items():
        if not os.path.exists(os.path.join(src, 'boards', slug + '.json')):
            continue
        d = read(slug)
        twin = d.get('sameAs')
        if twin and 'covers' not in d:
            d = {**read(twin), **d}
        w, h = SIZE[part['specs']['ff']]
        # Some budget microATX boards are smaller than the standard.
        small = 'size' in d and w - d['size'][0] > 3
        if small:
            w, h = d['size']
        photo = (d.get('photo') or f'photos/{slug}/top.jpg').split('/')[1]
        img = Image.open(os.path.join(src, 'photos', photo, 'top-wide.jpg' if d.get('photoWide') else 'top.jpg')).convert('RGB')
        kept = {k: v for k, v in old.get(slug, {}).items() if k in ('rear', 'rearSet')}
        old[slug] = compact(d, w, h, img)
        # The clip at the end of a card slot, by maker.
        latch = {'msi': 'square', 'asrock': 'slim'}.get(slug.split('-')[0])
        if latch:
            old[slug]['latch'] = latch
        old[slug] |= kept  # From photos.py and ports.py.
        set_specs(slug, old[slug], part['specs'], [round(w), round(h)] if small else None)
        if photo != slug:
            old[slug]['photo'] = photo
        to = os.path.join(PHOTOS, photo + '.webp')
        if not os.path.exists(to):
            fill_background(img, d, old[slug], w, h).save(to, quality=74, method=5)
    write(OUT, old)
    write(PLACES, {k: place(b) for k, b in old.items()})
    print(f'{len(old)} of {len(boards)} boards measured; missing:', *[s for s in boards if s not in old])


if __name__ == '__main__':
    main(sys.argv[1])
