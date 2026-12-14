"""Two hand fixes to the bottle pictures. Run after scripts/refresh-bottles.py.

1524262  Jack's Abby: the cutout kept a white patch of studio floor under the can; clear it.
1702297  Rare Character: the shop's photograph shows two bottles cut off at both sides. Save the right-hand one,
         which is nearly whole, as a thumbnail for the homepage's bottler list.
"""
from collections import deque
import numpy as np
from PIL import Image

B = 'assets/img/bottles/'


def clear_floor(path, rows, light=150):
    im = Image.open(path).convert('RGBA')
    a = np.array(im)
    h, w = a.shape[:2]
    floor = (a[..., :3].min(2) > light) & (a[..., :3].max(2).astype(int) - a[..., :3].min(2) < 30)
    seen = np.zeros((h, w), bool)
    q = deque((h - 1, x) for x in range(w))
    for y, x in q:
        seen[y, x] = True
    while q:
        y, x = q.popleft()
        for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if h - rows <= ny < h and 0 <= nx < w and not seen[ny, nx] and (floor[ny, nx] or a[ny, nx, 3] < 200):
                seen[ny, nx] = True
                q.append((ny, nx))
    a[seen, 3] = 0
    return Image.fromarray(a)


can = clear_floor(B + '1524262.webp', 90)
can.save(B + '1524262.webp', quality=90, method=6)
can.resize((round(can.width * 480 / can.height), 480), Image.LANCZOS).save(B + 'card/1524262.webp', quality=88, method=6)

one = Image.open(B + '1702297.webp').convert('RGBA').crop((421, 0, 904, 1753))
one.resize((round(483 * 336 / 1753), 336), Image.LANCZOS).save('assets/img/shop/rare-character-one.webp', quality=88, method=6)
