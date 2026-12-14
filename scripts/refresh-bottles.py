#!/usr/bin/env python
"""Replace small thumbnail-derived bottle cutouts with cutouts made from the shop's own full-size originals.

Run:  python -X utf8 scripts/refresh-bottles.py [--only ID ...] [--out DIR] [--sheet DIR] [--no-data]

Inputs: artifacts/research/photo-sourcing/originals/<id>.<ext> (Git-ignored; downloaded one at a time, read-only,
from the address in CATALOG[i].imageSource with any trailing -WIDTHxHEIGHT resize suffix removed).

Method (no drawing, generation or repainting; only the photograph's own pixels), same as make-stage-images.py:
  flood fill from the border, fill holes, keep the substantial pieces, smooth the edge, erode ~1 px, remove light
  fringe, decontaminate the edge ring. Originals that already carry transparency keep their own alpha.
  Crop tight (2 px margin), at most 900 px tall, never upscale, WebP quality 86.

Then, for each id written to the real bottle folder: rebuild its 480 px card derivative (as make-card-images.py does)
and edit only that id's entry (w, h, tint, dram) in assets/data/bottles.js, so every other entry is untouched.
Rerunning scripts/build-data.py afterwards keeps the new sizes because it reads them from the files.
Ids listed in KEEP_OLD were tried and the old cutout was kept (see the reason).
"""
import argparse
import importlib.util
import json
import os
import re
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOT = os.path.join(ROOT, 'assets', 'img', 'bottles')
ORIG = os.path.join(ROOT, 'artifacts', 'research', 'photo-sourcing', 'originals')
DATA = os.path.join(ROOT, 'assets', 'data', 'bottles.js')

spec_ = importlib.util.spec_from_file_location('stage', os.path.join(ROOT, 'scripts', 'make-stage-images.py'))
stage = importlib.util.module_from_spec(spec_)
spec_.loader.exec_module(stage)

MAX_H = 900
MARGIN = 2

# id: dict(file=<original name>, tol=<backdrop tolerance>, defringe=<bool>, erode=<px>)
SPECS = {}


def _add(ids, **kw):
    for i in ids.split():
        SPECS[i] = dict(kw)


_add('1556774 1535597 1567134 1457691 22513 11897 11950 1626104 1517643 1897991 1459596 1491291 14608 1524262',
     tol=10, defringe=True)
_add('11898', tol=6, span=21, defringe=False)
_add('1558916', tol=4, span=15, defringe=False, erode=1)
_add('1699190', alpha=True)
_add('1625663 13297 13626 13679 13681 13685 13686 14103 1549893 1497601 1655859', tol=10, defringe=True)

# id: reason the old cutout stays (nothing written)
KEEP_OLD = {
    'clauzots-graves-blanc': 'the shop original is only 300 px and carries a retailer watermark; no gain over the old cutout',
}


def find_original(pid):
    for n in os.listdir(ORIG):
        if os.path.splitext(n)[0] == pid:
            return os.path.join(ORIG, n)
    raise FileNotFoundError(pid)


def mask_from_alpha(a):
    m = a > 40
    m = ndi.binary_fill_holes(m)
    lab, n = ndi.label(m)
    sizes = ndi.sum(m, lab, range(1, n + 1))
    keep = [i + 1 for i, s in enumerate(sizes) if s >= 0.02 * sizes.max()]
    return np.isin(lab, keep)


def build(pid, spec):
    im = Image.open(find_original(pid))
    if spec.get('alpha'):
        rgba = np.array(im.convert('RGBA'))
        rgb = rgba[..., :3].astype(float)
        alpha = rgba[..., 3].astype(float) / 255
        mask = mask_from_alpha(rgba[..., 3])
        alpha = np.where(mask, alpha, 0)
    else:
        rgb = np.array(im.convert('RGB')).astype(float)
        pad = 6
        ring = np.concatenate([rgb[:3].reshape(-1, 3), rgb[-3:].reshape(-1, 3), rgb[:, :3].reshape(-1, 3), rgb[:, -3:].reshape(-1, 3)])
        padc = np.median(ring, 0)
        rgb = np.pad(rgb, ((pad, pad), (pad, pad), (0, 0)), mode='constant')
        edge = np.ones(rgb.shape[:2], bool)
        edge[pad:-pad, pad:-pad] = False
        rgb[edge] = padc
        mask = stage.segment(rgb, spec['tol'], False, span=spec.get('span'), erode=spec.get('erode', 1))
        if spec.get('defringe'):
            mask = stage.defringe(rgb, mask)
        rgb = stage.decontaminate(rgb, mask)
        a = ndi.gaussian_filter(mask.astype(float), 0.7)
        a = np.clip((a - 0.15) / 0.7, 0, 1)
        alpha = a * (mask | ndi.binary_dilation(mask, stage.disk(1)))
    ys, xs = np.where(mask)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    H, W = mask.shape
    y0 = max(y0 - MARGIN, 0); x0 = max(x0 - MARGIN, 0)
    y1 = min(y1 + MARGIN + 1, H); x1 = min(x1 + MARGIN + 1, W)
    rgba = np.dstack([np.clip(rgb, 0, 255), np.clip(alpha, 0, 1) * 255]).astype(np.uint8)[y0:y1, x0:x1]
    out = Image.fromarray(rgba, 'RGBA')
    if out.height > MAX_H:
        w = max(1, round(out.width * MAX_H / out.height))
        out = out.convert('RGBa').resize((w, MAX_H), Image.LANCZOS).convert('RGBA')
    return out


def card(im, path):
    if im.height <= 480:
        im.save(path, 'WEBP', quality=82, method=6)
    else:
        w = max(1, round(im.width * 480 / im.height))
        im.resize((w, 480), Image.LANCZOS).save(path, 'WEBP', quality=82, method=6)


def entry(pid, im):
    """Same w, h, tint and dram as build-data.py."""
    paper = np.array([243, 234, 220])
    a = np.asarray(im.convert('RGBA')).astype(float)
    m = a[..., 3] > 200
    c = a[..., :3][m].mean(0) if m.any() else paper
    tint = paper + (c - paper) * .16
    hx = lambda v: '#%02x%02x%02x' % tuple(int(round(x)) for x in v)
    return {'kind': 'cutout', 'src': f'assets/img/bottles/{pid}.webp', 'w': im.width, 'h': im.height,
            'tint': hx(tint), 'dram': [int(x) for x in np.clip(c * 1.08, 0, 255)]}


def update_data(entries):
    txt = open(DATA, encoding='utf-8').read()
    head = txt[:txt.index('{')]
    d = json.loads(txt[txt.index('{'):txt.rindex('}') + 1])
    for pid, e in entries.items():
        d[pid] = e
    open(DATA, 'w', encoding='utf-8').write(head + json.dumps(d, separators=(',', ':')) + ';\n')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', nargs='*')
    ap.add_argument('--out', default=BOT, help='folder for the cutouts (default: the real bottle folder)')
    ap.add_argument('--no-data', action='store_true')
    args = ap.parse_args()
    real = os.path.abspath(args.out) == os.path.abspath(BOT)
    os.makedirs(args.out, exist_ok=True)
    entries = {}
    for pid, spec in SPECS.items():
        if args.only and pid not in args.only:
            continue
        if pid in KEEP_OLD:
            continue
        im = build(pid, spec)
        im.save(os.path.join(args.out, pid + '.webp'), 'WEBP', quality=86, method=6, exact=True)
        if real:
            card(im, os.path.join(BOT, 'card', pid + '.webp'))
            entries[pid] = entry(pid, im)
        print(f'{pid}: {im.width}x{im.height}')
    if real and entries and not args.no_data:
        update_data(entries)
        print('updated', len(entries), 'entries in assets/data/bottles.js')


if __name__ == '__main__':
    sys.exit(main())
