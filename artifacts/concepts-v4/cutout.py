"""Cut packshots out of their plain studio background -> trimmed WebP with alpha.
usage: python cutout.py out_dir file[:tol] ..."""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
out = sys.argv[1]
for arg in sys.argv[2:]:
    f, _, tol = arg.partition(':'); tol = float(tol or 22)
    im = Image.open(f).convert('RGBA'); a = np.asarray(im).astype(float)
    rgb = a[..., :3]
    if a[..., 3].min() < 250:            # already has transparency
        alpha = a[..., 3]
    else:
        # background colour = median of the border pixels
        border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
        bg = np.median(border, axis=0)
        near = np.sqrt(((rgb - bg) ** 2).sum(-1)) < tol
        lab, _ = ndimage.label(near)
        edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
        bgmask = np.isin(lab, list(edge))
        bgmask = ndimage.binary_opening(bgmask, iterations=1)
        alpha = np.where(bgmask, 0, 255).astype(float)
        # soften the matte edge by 1px
        alpha = np.asarray(Image.fromarray(alpha.astype('uint8')).filter(ImageFilter.GaussianBlur(0.8))).astype(float)
    solid = alpha > 128
    lab, n = ndimage.label(solid)
    if n > 1:
        sizes = ndimage.sum(solid, lab, range(1, n + 1))
        keep = [i + 1 for i, sz in enumerate(sizes) if sz >= 0.02 * sizes.max()]
        alpha = np.where(ndimage.binary_dilation(np.isin(lab, keep), iterations=2), alpha, 0)
    out_im = Image.fromarray(np.dstack([rgb, alpha]).astype('uint8'), 'RGBA')
    bbox = out_im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
    out_im = out_im.crop(bbox)
    name = f.replace(chr(92), '/').split('/')[-1].rsplit('.', 1)[0]
    out_im.save(f'{out}/{name}.webp', quality=88, method=4)
    print(name, out_im.size)
