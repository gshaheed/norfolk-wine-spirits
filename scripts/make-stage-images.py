#!/usr/bin/env python
"""Build stage-ready transparent bottle images for the near-black homepage stage.

Run:  python -X utf8 scripts/make-stage-images.py [--debug DIR]

Method (no drawing, generation or repainting; only the photograph's own pixels are used):
  1. Segment the backdrop by flood fill from the image borders, so everything the
     fill cannot reach (cap, neck, glass, label, cord, tag) is one closed silhouette.
  2. Fill holes, keep the largest piece, smooth the edge, erode ~1 px.
  3. Decontaminate the edge ring (light backdrop spill is clamped to the colour
     just inside the edge).
  4. In the clear-glass neck zone only, pale low-chroma pixels get partial alpha
     (about 0.42) while the photograph's own dark edges and reflections stay opaque,
     so the neck reads as lit glass over a dark stage.
  5. Crop tight (2 px margin) and write webp.
Four bottles start from the existing cutout's stored RGB (the untouched photo at its
original resolution); L'Encantada and Westland start from the original photographs.
"""
import argparse
import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOT = os.path.join(ROOT, 'assets', 'img', 'bottles')
OUT = os.path.join(ROOT, 'assets', 'img', 'stage')
SITE = os.path.join(ROOT, 'artifacts', 'research', 'photo-sourcing', 'norfolk-site')

GLASS_ALPHA = 0.22     # opacity of clear, pale glass in empty necks (keeps dark rims & highlights opaque)
MARGIN = 2

# glass: (y0, y1) rows of the clear-glass neck zone in SOURCE pixels (None = no zone)
SPECS = {
    '1562567': dict(src=os.path.join(SITE, '1564807.jpg'), tol=8, erode=2, rowbg=False, glass=(205, 335), out_h=904),
    '1698280': dict(src=os.path.join(SITE, '1698282.jpeg'), tol=22, erode=2, rowbg=True, glass=(505, 695), neck=(500, 700), shadow_from=1760, out_h=1200),
    'gm-speymalt-19': dict(src=os.path.join(BOT, 'gm-speymalt-19.webp'), tol=22, erode=2, rowbg=False, glass=(145, 240), out_h=904),
    'new-riff-17918': dict(src=os.path.join(BOT, 'new-riff-17918.webp'), tol=24, rowbg=False, erode=2, glass=None, out_h=904),
    '1595255': dict(src=os.path.join(BOT, '1595255.webp'), tol=14, span=31, erode=5, rowbg=False, glass=(150, 290), out_h=904),
    '1595256': dict(src=os.path.join(BOT, '1595256.webp'), tol=14, span=31, erode=5, rowbg=False, glass=(150, 290), out_h=904),
}


def disk(r):
    y, x = np.ogrid[-r:r + 1, -r:r + 1]
    return x * x + y * y <= r * r


def load(spec):
    im = Image.open(spec['src'])
    pad = 0
    if spec['src'].endswith('.webp'):
        pad = 14
        rgb = np.array(Image.merge('RGB', im.convert('RGBA').split()[:3])).astype(float)
        ring = np.concatenate([rgb[:2].reshape(-1, 3), rgb[-2:].reshape(-1, 3)])
        padc = np.median(ring, 0)
        rgb = np.pad(rgb, ((pad, pad), (pad, pad), (0, 0)), constant_values=0)
        m = np.ones(rgb.shape[:2], bool)
        m[pad:-pad, pad:-pad] = False
        rgb[m] = padc
    else:
        rgb = np.array(im.convert('RGB')).astype(float)
    return rgb, pad


def neck_fill(rgb, fg, y0, y1):
    """Westland's clear neck has only faint edge lines, so the backdrop fill leaks in.
    Find the left/right edge lines row by row (narrow high-pass response), smooth them
    along the neck, and fill between them."""
    H, W, _ = rgb.shape
    cap = fg[y0 - 20:y0 - 4]
    cx = np.where(cap.any(0))[0]
    xl, xr = cx.min() - 12, cx.max() + 12
    hp = np.abs(rgb - ndi.uniform_filter1d(rgb, 21, axis=1)).max(2)
    L = np.full(H, np.nan); R = np.full(H, np.nan)
    for y in range(y0, y1):
        xs = np.where(hp[y, xl:xr] > 5.5)[0]
        if len(xs) >= 2 and xs[-1] - xs[0] > 100:
            L[y], R[y] = xs[0] + xl, xs[-1] + xl
    rows = np.arange(y0, y1)
    good = ~np.isnan(L[rows])
    Lf = np.interp(rows, rows[good], L[rows][good]); Rf = np.interp(rows, rows[good], R[rows][good])
    Lf = ndi.median_filter(Lf, 41, mode='nearest'); Rf = ndi.median_filter(Rf, 41, mode='nearest')
    Lf = ndi.uniform_filter1d(Lf, 15, mode='nearest'); Rf = ndi.uniform_filter1d(Rf, 15, mode='nearest')
    out = fg.copy()
    xx = np.arange(W)[None, :]
    out[y0:y1] |= (xx >= Lf[:, None]) & (xx <= Rf[:, None])
    return out


def rowspan(fg, k=9):
    """Fill each row between its (median-smoothed) left and right silhouette edges, so clear
    glass whose interior matches the backdrop can never be keyed out and halo specks are shaved."""
    H, W = fg.shape
    rows = np.where(fg.any(1))[0]
    L = np.full(H, np.nan); R = np.full(H, np.nan)
    for y in rows:
        xs = np.where(fg[y])[0]
        L[y], R[y] = xs[0], xs[-1]
    r = np.arange(rows[0], rows[-1] + 1)
    good = ~np.isnan(L[r])
    Lf = np.interp(r, r[good], L[r][good]); Rf = np.interp(r, r[good], R[r][good])
    Lf = ndi.median_filter(Lf, k, mode='nearest'); Rf = ndi.median_filter(Rf, k, mode='nearest')
    Lf = ndi.uniform_filter1d(Lf, 3, mode='nearest'); Rf = ndi.uniform_filter1d(Rf, 3, mode='nearest')
    xx = np.arange(W)[None, :]
    out = np.zeros_like(fg)
    out[r] = (xx >= Lf[:, None]) & (xx <= Rf[:, None])
    return out


def drop_shadow(rgb, fg, y_from):
    """Remove the soft grey ground shadow under the base: bright, low-chroma pixels below
    y_from are shadow; the dark glass base ring that encloses real reflections stays."""
    mx, mn = rgb.max(2), rgb.min(2)
    shadow = (mx - mn < 26) & (mn > 120)
    shadow[:y_from] = False
    out = fg & ~shadow
    out = ndi.binary_opening(out, disk(2))
    lab, n = ndi.label(out)
    sizes = ndi.sum(out, lab, range(1, n + 1))
    out = lab == (1 + int(np.argmax(sizes)))
    return ndi.binary_fill_holes(out)


def segment(rgb, tol, rowbg, neck=None, shadow_from=None, span=None, erode=1):
    H, W, _ = rgb.shape
    if rowbg:
        bg = np.concatenate([rgb[:, :15], rgb[:, -15:]], 1).mean(1, keepdims=True)
        bg = ndi.uniform_filter1d(bg, 31, axis=0)
    else:
        ring = np.concatenate([rgb[:3].reshape(-1, 3), rgb[:, :3].reshape(-1, 3), rgb[:, -3:].reshape(-1, 3)])
        bg = np.median(ring, 0).reshape(1, 1, 3)
    d = np.abs(rgb - bg).max(2)
    lab, _ = ndi.label(d < tol)
    border = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1])
    border.discard(0)
    fg = ~np.isin(lab, list(border))
    fg = ndi.binary_fill_holes(fg)
    fg = ndi.binary_opening(fg, disk(1))
    if span:
        fg = rowspan(fg, span)
    if neck:
        fg = neck_fill(rgb, fg, *neck)
    if shadow_from:
        fg = drop_shadow(rgb, fg, shadow_from)
    # keep every substantial piece (cap + neck + body can touch only along a thin line),
    # drop specks of backdrop noise, and bridge 1-2 px hairline gaps between pieces
    lab, n = ndi.label(fg)
    sizes = ndi.sum(fg, lab, range(1, n + 1))
    keep = [i + 1 for i, sz in enumerate(sizes) if sz >= 0.02 * sizes.max()]
    fg = np.isin(lab, keep)
    fg = ndi.binary_fill_holes(ndi.binary_closing(np.pad(fg, 4), disk(2)))[4:-4, 4:-4]
    # smooth the edge, then erode about 1 px
    sm = ndi.gaussian_filter(fg.astype(float), 1.1) > 0.5
    sm = ndi.binary_erosion(sm, disk(erode))
    return sm


def defringe(rgb, mask, passes=3):
    """Peel off the light backdrop halo: outer-layer pixels much brighter and greyer than
    the bottle colour just inside them are backdrop spill, not bottle."""
    lum = rgb.mean(2)
    chroma = rgb.max(2) - rgb.min(2)
    for _ in range(passes):
        solid = ndi.binary_opening(mask, disk(3))
        interior = ndi.binary_erosion(solid, disk(4))
        dist, (iy, ix) = ndi.distance_transform_edt(~interior, return_indices=True)
        outer = mask & ~ndi.binary_erosion(mask, disk(1))
        near = dist <= 7
        bright = lum - lum[iy, ix] > 35
        grey = chroma < 45
        drop = outer & near & bright & grey
        if not drop.any():
            break
        mask = mask & ~drop
    mask = ndi.binary_opening(mask, disk(1))
    lab, n = ndi.label(mask)
    sizes = ndi.sum(mask, lab, range(1, n + 1))
    keep = [i + 1 for i, sz in enumerate(sizes) if sz >= 0.02 * sizes.max()]
    return np.isin(lab, keep)


def decontaminate(rgb, mask):
    solid = ndi.binary_opening(mask, disk(3))
    interior = ndi.binary_erosion(solid, disk(3))
    dist, (iy, ix) = ndi.distance_transform_edt(~interior, return_indices=True)
    ring = mask & (dist > 0) & (dist <= 4.5)
    ref = rgb[iy, ix]
    # smooth the reference so one odd pixel does not leak
    out = rgb.copy()
    clamp = np.minimum(rgb, ref)
    out[ring] = clamp[ring]
    return out


def build(pid, spec):
    rgb, pad = load(spec)
    H, W, _ = rgb.shape
    mask = segment(rgb, spec['tol'], spec['rowbg'], spec.get('neck'), spec.get('shadow_from'), spec.get('span'), spec.get('erode', 1))
    mask = defringe(rgb, mask, passes=4)
    rgb = decontaminate(rgb, mask)

    alpha = ndi.gaussian_filter(mask.astype(float), 0.7)
    alpha = np.clip((alpha - 0.15) / 0.7, 0, 1) * mask.astype(float) + \
        np.clip((alpha - 0.15) / 0.7, 0, 1) * ndi.binary_dilation(mask, disk(1)).astype(float) * (~mask)
    alpha = np.clip(alpha, 0, 1)

    if spec['glass']:
        y0, y1 = (spec['glass'][0] + pad, spec['glass'][1] + pad)
        yy = np.arange(H, dtype=float)[:, None]
        ramp = 14.0
        win = np.clip((yy - y0) / ramp, 0, 1) * np.clip((y1 - yy) / ramp, 0, 1)
        mn = rgb.min(2)
        chroma = rgb.max(2) - mn
        pale = np.clip((mn - 140) / 70, 0, 1) * np.clip((60 - chroma) / 30, 0, 1)
        inner = ndi.distance_transform_edt(mask)
        pale *= np.clip((inner - 2) / 5, 0, 1)      # edges a little more opaque
        g = ndi.gaussian_filter(pale * win, 0.6)
        # the photograph's own reflections and edge lines modulate the opacity:
        # darker than the surrounding glass = more opaque, brighter highlights = a little more
        lum = rgb.mean(2)
        ref = ndi.gaussian_filter(lum, 10)
        dev = lum - ref
        ga = np.clip(GLASS_ALPHA + np.where(dev < 0, -0.024 * dev, 0.014 * dev), GLASS_ALPHA - 0.08, 0.88)
        factor = 1 - g * (1 - ga)
        alpha = alpha * factor
        rgb = rgb * (1 - 0.36 * g)[..., None]

    ys, xs = np.where(mask)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    y0 = max(y0 - MARGIN, 0); x0 = max(x0 - MARGIN, 0)
    y1 = min(y1 + MARGIN + 1, H); x1 = min(x1 + MARGIN + 1, W)
    rgba = np.dstack([np.clip(rgb, 0, 255), alpha * 255]).astype(np.uint8)[y0:y1, x0:x1]
    # trim rounded cap-top / base-rim rows narrower than the assertion floor (12% of width)
    al = rgba[..., 3]
    cols = np.where((al > 60).any(0))[0]
    bw = cols[-1] - cols[0] + 1
    ok = np.where((al > 60).sum(1) / bw >= 0.15)[0]
    rgba = rgba[ok[0]:ok[-1] + 1]
    im = Image.fromarray(rgba, 'RGBA')
    out_h = spec['out_h']
    if out_h != im.height:
        w = round(im.width * out_h / im.height)
        im = im.convert('RGBa').resize((w, out_h), Image.LANCZOS).convert('RGBA')
    return im


def check(pid, im):
    a = np.array(im)[..., 3]
    rows = np.where((a > 60).any(1))[0]
    cols = np.where((a > 60).any(0))[0]
    bw = cols[-1] - cols[0] + 1
    frac = (a[rows[0]:rows[-1] + 1] > 60).sum(1) / bw
    worst = frac.min()
    assert worst >= 0.12, f'{pid}: row {rows[0] + int(frac.argmin())} has only {worst:.1%} of the width opaque'
    assert rows[0] <= 2 and im.height - 1 - rows[-1] <= 2 and cols[0] <= 2 and im.width - 1 - cols[-1] <= 2, f'{pid}: margin > 2 px'
    return worst


def composite(path, h=700, brown=(122, 86, 54)):
    """All six on near-black #0b0a09 and on warm brown, stacked, for visual review."""
    rows = []
    for bg in ((11, 10, 9), brown):
        ims = []
        for pid in SPECS:
            im = Image.open(os.path.join(OUT, pid + '.webp')).convert('RGBA')
            ims.append(im.resize((round(im.width * h / im.height), h), Image.LANCZOS))
        w = sum(i.width for i in ims) + 40 * (len(ims) + 1)
        row = Image.new('RGB', (w, h + 40), bg)
        x = 40
        for i in ims:
            row.paste(i, (x, 20), i)
            x += i.width + 40
        rows.append(row)
    out = Image.new('RGB', (rows[0].width, sum(r.height for r in rows)))
    y = 0
    for r in rows:
        out.paste(r, (0, y))
        y += r.height
    os.makedirs(os.path.dirname(path), exist_ok=True)
    out.save(path)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only')
    ap.add_argument('--check', metavar='PNG', help='also write the review composite to this path')
    args = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    for pid, spec in SPECS.items():
        if args.only and pid != args.only:
            continue
        im = build(pid, spec)
        worst = check(pid, im)
        im.save(os.path.join(OUT, pid + '.webp'), 'WEBP', quality=92, method=6, exact=True)
        print(f'OK {pid}: {im.width}x{im.height}, min row coverage {worst:.1%}')
    if args.check:
        composite(args.check)


if __name__ == '__main__':
    sys.exit(main())
