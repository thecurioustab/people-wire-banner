"""Background removal for solid/gradient-backdrop portraits (PIL + numpy only).

1. Model the backdrop as a smooth quadratic gradient per channel, fitted to the border.
2. Candidate background = pixels within T of that model.
3. Background = candidates connected to the chosen borders (flood fill), so look-alike
   colours inside the figure (and clothing touching the bottom edge) are kept.
4. Feather the edge and un-mix the backdrop colour from edge pixels (no halo).
usage: python cutout.py SRC OUT T SEEDS(tlrb subset) [SIZE]
"""
import sys
import numpy as np
from PIL import Image

src, out, T, seeds = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
size = int(sys.argv[5]) if len(sys.argv) > 5 else 640
close_r = int(sys.argv[6]) if len(sys.argv) > 6 else 2   # seal gaps/gashes in the outline
choke = int(sys.argv[7]) if len(sys.argv) > 7 else 1     # pull the edge in to drop colour fringes
open_r = int(sys.argv[8]) if len(sys.argv) > 8 else 1    # strip protrusions of misread backdrop
T_low = float(sys.argv[9]) if len(sys.argv) > 9 else None  # tighter threshold below `split` (clothing close to backdrop)
split = float(sys.argv[10]) if len(sys.argv) > 10 else 0.75

im = Image.open(src).convert("RGB").resize((size, size), Image.LANCZOS)
a = np.asarray(im).astype(np.float32)
H, W, _ = a.shape
yy, xx = np.mgrid[0:H, 0:W]
xn, yn = xx / W - 0.5, yy / H - 0.5

def feats(x, y):
    return np.stack([np.ones_like(x), x, y, x * x, y * y, x * y], -1)

band = 8
border = np.zeros((H, W), bool)
if "t" in seeds: border[:band] = True
if "b" in seeds: border[-band:] = True
if "l" in seeds: border[:, :band] = True
if "r" in seeds: border[:, -band:] = True

# robust fit of the backdrop gradient
sel = border.copy()
for _ in range(3):
    F = feats(xn[sel], yn[sel])
    coef = np.linalg.lstsq(F, a[sel], rcond=None)[0]
    bg = feats(xn, yn) @ coef
    res = np.linalg.norm(a - bg, axis=-1)
    sel = border & (res < max(12.0, np.percentile(res[border], 80)))

d = np.linalg.norm(a - bg, axis=-1)
Tmap = np.full((H, W), T, np.float32)
if T_low is not None:
    t = np.clip((yy / H - split) / 0.04, 0, 1)  # ~4% blend between the two thresholds
    Tmap = T + (T_low - T) * t
cand = d < Tmap

def dilate(m):
    n = m.copy()
    n[1:] |= m[:-1]; n[:-1] |= m[1:]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]
    return n

m = cand & border
while True:
    n = dilate(m) & cand
    if n.sum() == m.sum():
        break
    m = n
bgmask = m
fg = ~bgmask

# drop tiny foreground specks that are not part of the figure: keep the largest component
lab = np.zeros((H, W), np.int32)
# cheap: flood from the centre-bottom of the image (the figure always touches it)
seed = np.zeros((H, W), bool)
seed[int(H * 0.55):, int(W * 0.4):int(W * 0.6)] = True
k = seed & fg
while True:
    n = dilate(k) & fg
    if n.sum() == k.sum():
        break
    k = n
fg = k

def erode(m):
    return ~dilate(~m)

# opening: strip thin protrusions of misread backdrop from the outline
for _ in range(open_r): fg = erode(fg)
for _ in range(open_r): fg = dilate(fg)
# closing: seal thin gashes where the backdrop leaked in
for _ in range(close_r): fg = dilate(fg)
for _ in range(close_r): fg = erode(fg)
# choke
for _ in range(choke): fg = erode(fg)

# feathered alpha: soft ramp on d across a thin band around the edge
alpha = fg.astype(np.float32)
edge = dilate(dilate(fg)) & ~fg  # 2px outside
ramp = np.clip((d - Tmap * 0.45) / (Tmap * 0.9), 0, 1)
alpha = np.where(edge, ramp * 0.9, alpha)
# 3x3 box blur once for anti-aliasing
p = np.pad(alpha, 1, mode="edge")
alpha = sum(p[dy:dy + H, dx:dx + W] for dy in range(3) for dx in range(3)) / 9.0
alpha = np.where(fg & ~dilate(~fg), 1.0, alpha)  # solid interior

# un-mix the backdrop from semi-transparent edge pixels
ae = np.clip(alpha, 1e-3, 1)[..., None]
col = np.clip((a - (1 - ae) * bg) / ae, 0, 255)
col = np.where(alpha[..., None] > 0.98, a, col)

# edge bleed: recolour the outer ~3px of the figure from colours just inside it,
# so no backdrop colour (spill) survives on hair tips, ears and collars
inner = fg.copy()
for _ in range(3): inner = erode(inner)
known = inner.copy()
cfill = np.where(known[..., None], a, 0).astype(np.float32)
for _ in range(6):
    acc = np.zeros_like(cfill); cnt = np.zeros((H, W), np.float32)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        sk = np.roll(known, (dy, dx), (0, 1)); sc = np.roll(cfill, (dy, dx), (0, 1))
        acc += np.where(sk[..., None], sc, 0); cnt += sk
    new = (~known) & (cnt > 0)
    cfill = np.where(new[..., None], acc / np.maximum(cnt, 1)[..., None], cfill)
    known = known | new
band_px = (alpha > 0) & ~inner
col = np.where(band_px[..., None] & known[..., None], cfill, col)

rgba = np.dstack([col, alpha * 255]).astype(np.uint8)
Image.fromarray(rgba, "RGBA").save(out)
print(out, "fg%%=%.1f" % (100 * fg.mean()))
