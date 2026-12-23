"""
Turns the motherboard research (one traced JSON and one straightened photo per board) into what the site draws from:

    python3 tools/boards/layouts.py <research folder>

- apps/web/src/lib/moboLayouts.json: the numbers the 3D view needs, small and in one file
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

import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
OUT = os.path.join(ROOT, 'apps/web/src/lib/moboLayouts.json')
PHOTOS = os.path.join(ROOT, 'apps/web/public/boards')
SIZE = {'EATX': (277, 305), 'ATX': (244, 305), 'mATX': (244, 244), 'ITX': (170, 170)}
KIND = {'io': 'io', 'vrmTop': 'vrm', 'vrmSide': 'vrm', 'm2': 'm2', 'chipset': 'chipset', 'plate': 'plate'}
# Heights off the board (mm) of plugs and headers, by what the research calls them; 7 for anything else.
HEADER_Z = [('usb3', 9), ('usbc', 7), ('pcie-8pin', 12.6), ('qcode', 3), ('debug', 1), ('button', 5), ('chip', 1.5)]

r1 = lambda v: round(float(v), 1)
pts = lambda p: [[r1(x), r1(y)] for x, y in p]


def cover_colour(c, colour):
    xs, ys = [p[0] for p in c['poly']], [p[1] for p in c['poly']]
    dx, dy = (max(xs) - min(xs)) / 6, (max(ys) - min(ys)) / 6
    return colour(min(xs) + dx, min(ys) + dy, max(xs) - dx, max(ys) - dy, c['h'], 0.9)


def outline(o):
    return o['poly'] if isinstance(o, dict) else o


def reader(img, d, w, h):
    """Reads the colour a part's sides should have: the middle colour of its picture, a shade darker."""
    a = np.asarray(img)
    k = d.get('perspectiveRemoved') or 0
    sx, sy = d.get('photoShiftPerMm') or (0, 0)

    def colour(x0, y0, x1, y1, z, dark=0.8):
        at = lambda x, y: (int(((x - w / 2) / (1 - k * z) + w / 2 + sx * z + 8) * 4), int(((y - h / 2) / (1 - k * z) + h / 2 + sy * z + 8) * 4))
        (u0, v0), (u1, v1) = at(x0, y0), at(x1, y1)
        q = a[max(0, v0):max(0, v1) + 1, max(0, u0):max(0, u1) + 1].reshape(-1, 3)
        return '#' + ''.join(f'{int(v * dark):02x}' for v in np.median(q, axis=0)) if len(q) else '#17181b'

    return colour


def compact(d, w, h, img):
    colour = reader(img, d, w, h)
    covers = []
    for c in d['covers']:
        q = {'k': KIND.get(c['kind'], 'other'), 'p': pts(c['poly']), 'h': r1(c['h']), 'c': cover_colour(c, colour)}
        steps = [{'p': pts(s['poly']), 'h': r1(s['h'])} for s in c.get('steps') or []]
        if steps:
            q['steps'] = steps
        light = c.get('light')
        if light:
            if isinstance(light, dict) or (light and isinstance(light[0][0], (int, float))):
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
            boxes.append([s['x'], s['y'], w + 0.5 - s['x'], sh or 16 * ((s['n'] + 1) // 2), 14 if s['n'] > 1 else 7])
    for q in d.get('headers') or []:
        z = next((z for k, z in HEADER_Z if k in q['t'].lower()), 7)
        boxes.append([q['x'], q['y'], q['w'], q['h'], z])
    for x, y in d.get('chokes') or []:
        boxes.append([x - 4.6, y - 4.6, 9.2, 9.2, 6])
    under = lambda x, y: any(min(p[0] for p in c['p']) < x < max(p[0] for p in c['p']) and min(p[1] for p in c['p']) < y < max(p[1] for p in c['p']) for c in covers)
    rounds = [[x, y, 3.2, 7.6] for x, y in (d.get('caps') or []) + (d.get('goldCaps') or [])]
    if d.get('battery') and not under(*d['battery']):
        rounds.append([*d['battery'], 10, 4.6])
    out = {
        'k': round(d.get('perspectiveRemoved') or 0, 5),
        'pcb': colour(0, 0, w, h, 0, 1) if d.get('pcb') is None else d['pcb'],
        'covers': covers,
        'socket': [r1(v) for v in d['socket']],
        'dimm': [r1(v) for v in d['dimm']],
        'dimmY': [r1(v) for v in d['dimmY']],
        'dimmC': colour(min(d['dimm']), d['dimmY'][0] + 9, max(d['dimm']), d['dimmY'][1] - 9, 4),
        'slots': [{'y': r1(s['y']), 'x': r1(s['x0']), 's': s['size'], **({'a': 1} if s.get('armour') else {'c': colour(s['x0'] + 2, s['y'] - 3, s['x0'] + 22, s['y'] + 3, 11)})} for s in d['slots']],
        'boxes': [[*(r1(v) for v in b), colour(b[0] + 0.8, b[1] + 0.8, b[0] + b[2] - 0.8, b[1] + b[3] - 0.8, b[4])] for b in boxes],
        'rounds': [[r1(v) for v in b] for b in rounds if not under(b[0], b[1])],
    }
    if d.get('photoShiftPerMm'):
        out['shift'] = [round(v, 4) for v in d['photoShiftPerMm']]
    if d.get('io'):
        out['ports'] = [{'t': p.get('t') or p.get('type'), 'y': r1(p['y']), 'h': r1(p['h']), **({'c': p['colour']} if p.get('colour') else {})} for p in d['io'] if 'y' in p and 'h' in p]
    bare = next((m for m in d.get('m2') or [] if not m.get('cover') and 'x' in m), None)
    if bare and bare is d['m2'][0]:
        out['ssd'] = [r1(bare['x']), r1(bare['y'])]
    return out


def set_specs(slug, board, specs):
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
    if 'sd' not in specs:
        new['sd'] = round(slot['y'] - board['socket'][1])
    for k, v in new.items():
        if re.search(rf'"{k}": \d+', part):
            part = re.sub(rf'"{k}": \d+', f'"{k}": {v}', part)
        else:
            part = re.sub(r'( *)("ram": \d+),', rf'\1\2,\n\1"{k}": {v},', part, count=1)
    open(path, 'w').write(text[:at] + part + text[end:])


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
        photo = (d.get('photo') or f'photos/{slug}/top.jpg').split('/')[1]
        img = Image.open(os.path.join(src, 'photos', photo, 'top.jpg')).convert('RGB')
        old[slug] = compact(d, w, h, img)
        set_specs(slug, old[slug], part['specs'])
        if photo != slug:
            old[slug]['photo'] = photo
        to = os.path.join(PHOTOS, photo + '.webp')
        if not os.path.exists(to):
            img.save(to, quality=74, method=5)
    lines = ',\n'.join(f'{json.dumps(k)}:{json.dumps(old[k], separators=(",", ":"))}' for k in sorted(old))
    open(OUT, 'w').write('{\n' + lines + '\n}\n')
    print(f'{len(old)} of {len(boards)} boards measured; missing:', *[s for s in boards if s not in old])


if __name__ == '__main__':
    main(sys.argv[1])
