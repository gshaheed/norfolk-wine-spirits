#!/usr/bin/env python
"""Light the spirit inside each lineup bottle, and leave the label, cap and bare glass alone.

Run:  python -X utf8 scripts/make-liquid-light.py [--debug DIR]

Reads assets/img/stage/<id>.webp and writes assets/img/stage/<id>-lit.webp: the photograph's own liquid pixels, exposed as
if a light stood behind the bottle, transparent everywhere else. The page lays it over the photograph of the selected
bottle. Nothing is drawn or repainted, and the photographs themselves are not changed. A pixel counts as liquid when it sits
between the fill line and the glass foot, is amber or gold (hue and saturation window per bottle), and belongs to a large
connected area. Label areas are cut out by hand-read polygons, given as fractions of the image.
"""
import argparse
import os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STAGE = os.path.join(ROOT, 'assets', 'img', 'stage')

# gain: how much light comes through. rich: added saturation. gold: how far bright areas turn golden. top, bottom: the fill line and the foot (fractions of height). hue: degrees. sat: least saturation. cut: label polygons.
SPECS = {
    '1698280': dict(gold=0.5, gain=2.2, rich=1.2, top=.30, bottom=.955, hue=(2, 38), sat=.45, cut=[
        [(.49, .39), (1, .59), (.49, .81), (0, .59)], [(.04, .44), (.97, .44), (.97, .73), (.04, .73)], [(.12, .805), (.9, .805), (.9, .96), (.12, .96)]]),
    '1595255': dict(gain=2.2, rich=1.35, top=.228, bottom=.955, hue=(28, 62), sat=.22, cut=[[(0, .44), (1, .44), (1, .765), (0, .765)], [(0, .785), (1, .785), (1, .905), (0, .905)]]),
    'gm-speymalt-19': dict(gold=0.75, gain=3.0, rich=1.0, top=.245, bottom=.95, hue=(2, 42), sat=.5, cut=[
        [(.26, .42), (.3, .37), (.4, .35), (.6, .35), (.71, .38), (.76, .43), (.72, .48), (.6, .505), (.4, .505), (.28, .47)],
        [(.19, .52), (.87, .52), (.87, .7), (.76, .7), (.76, .88), (.31, .88), (.31, .7), (.19, .7)]]),
    'new-riff-17918': dict(gold=0.4, gain=2.6, rich=1.2, top=.56, bottom=.865, hue=(2, 34), sat=.4, cut=[]),
    '1595256': dict(gain=2.2, rich=1.35, top=.24, bottom=.955, hue=(34, 66), sat=.22, cut=[[(0, .585), (1, .585), (1, .905), (0, .905)]]),
    '1562567': dict(gold=0.45, gain=3.2, top=.295, bottom=.915, hue=(-14, 28), sat=.42, cut=[[(.19, .405), (.75, .405), (.75, .735), (.19, .735)], [(.15, .735), (.72, .735), (.72, .875), (.15, .875)], [(.68, .29), (1, .29), (1, .8), (.83, .8), (.83, .44), (.68, .4)]]),
}


def build(pid, spec):
    im = Image.open(os.path.join(STAGE, pid + '.webp')).convert('RGBA')
    w, h = im.size
    a = np.array(im).astype(float)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3] / 255
    hi, lo = a[..., :3].max(-1), a[..., :3].min(-1)
    d = np.maximum(hi - lo, 1)
    hue = np.where(hi == r, (g - b) / d * 60, 999)
    sat = np.where(hi > 0, (hi - lo) / np.maximum(hi, 1), 0)
    m = (al > .6) & (hue >= spec['hue'][0]) & (hue <= spec['hue'][1]) & (sat >= spec['sat'])
    yy = np.arange(h)[:, None] / h
    m &= (yy >= spec['top']) & (yy <= spec['bottom'])
    cut = Image.new('L', (w, h), 0)
    dr = ImageDraw.Draw(cut)
    for poly in spec['cut']:
        dr.polygon([(x * w, y * h) for x, y in poly], fill=255)
    m &= np.array(cut) == 0
    m = ndi.binary_opening(m, iterations=2)
    lab, n = ndi.label(ndi.binary_closing(m, iterations=6))
    if n:
        size = ndi.sum(np.ones_like(lab), lab, range(1, n + 1))
        m = np.isin(lab, [i + 1 for i, s in enumerate(size) if s > w * h * .004])
    m &= (al > .6) & (np.array(cut) == 0)
    soft = ndi.gaussian_filter(m.astype(float), w * .012) * al
    # Exposure: strongest low in the shoulder, easing towards the foot and the edges. The film-like curve keeps the hue
    # and lets bright areas turn golden instead of clipping.
    xx = np.arange(w)[None, :] / w
    spot = np.exp(-(((xx - .5) / .42) ** 2) - (((yy - spec.get('spot', .42)) / .34) ** 2))
    gain = spec['gain'] * (.6 + .7 * spot)
    p = a[..., :3] / 255
    top = np.maximum(p.max(-1), .01)
    lifted = (1 - np.exp(-top * gain)) / (1 - np.exp(-spec['gain'] * 1.3))
    relit = p * (lifted / top)[..., None]
    grey = relit.max(-1, keepdims=True)
    relit = grey - (grey - relit) * spec.get('rich', 1.12)
    # Strong light through a dark spirit turns gold before it turns white: mix in a per-channel exposure.
    film = (1 - np.exp(-p * gain[..., None])) / (1 - np.exp(-spec['gain'] * 1.3))
    relit += (film - relit) * spec.get('gold', 0)
    out = Image.fromarray((np.clip(relit, 0, 1) * 255).astype('uint8')).convert('RGBA')
    out.putalpha(Image.fromarray((np.clip(soft, 0, 1) * 255).astype('uint8')))
    return im, out, float(m.mean())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--debug')
    args = ap.parse_args()
    for pid, spec in SPECS.items():
        im, out, share = build(pid, spec)
        out.save(os.path.join(STAGE, pid + '-lit.webp'), quality=84, method=6)
        print(pid, out.size, f'{share:.2f} of the image is liquid')
        if args.debug:
            view = Image.new('RGBA', im.size, (40, 29, 20, 255))
            view.alpha_composite(im)
            view.alpha_composite(out)
            view.convert('RGB').save(os.path.join(args.debug, pid + '-lit.png'))


if __name__ == '__main__':
    main()
