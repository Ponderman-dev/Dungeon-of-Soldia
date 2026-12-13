import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
S = int(sys.argv[1]) if len(sys.argv) > 1 else 9
src = np.asarray(Image.open('src.png').convert('RGB')).astype(float)
g = nd.binary_closing(np.load('gold_raw.npy'), iterations=1)
lab, n = nd.label(g, structure=np.ones((3, 3)))
KEEP = [16, 33, 34, 44, 20, 3, 5, 12, 79, 45, 6, 7, 8, 23, 24, 28]
m = np.isin(lab, KEEP)
m = nd.binary_fill_holes(m) & ~(nd.binary_fill_holes(m) & ~m & (nd.binary_opening(nd.binary_fill_holes(m) & ~m, iterations=6)))  # fill only small holes (rubies, specks)
ys, xs = np.nonzero(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
H, W = -(-(y1 - y0) // S), -(-(x1 - x0) // S)
pad = np.zeros((H * S, W * S), bool); pad[:y1 - y0, :x1 - x0] = m[y0:y1, x0:x1]
col = np.zeros((H * S, W * S, 3)); col[:y1 - y0, :x1 - x0] = src[y0:y1, x0:x1]
cov = pad.reshape(H, S, W, S).mean((1, 3))
lum = (col @ [0.3, 0.55, 0.15]) * pad
lsum = lum.reshape(H, S, W, S).sum((1, 3)); csum = pad.reshape(H, S, W, S).sum((1, 3))
L = np.where(csum > 0, lsum / np.maximum(csum, 1), 0)
let = cov >= 0.45
# clean the mask: drop lone px, fill lone holes
nb = nd.convolve(let.astype(int), np.ones((3, 3), int), mode='constant') - let
let = (let & (nb >= 2)) | (~let & (nb >= 6))
q = np.quantile(L[let], [0.07, 0.2, 0.38, 0.6, 0.82, 0.95])
lev = np.digitize(L, q)
# orphan levels: a px whose level no 4-neighbour shares -> the median of its neighbours
for _ in range(2):
    out = lev.copy()
    for y in range(1, H - 1):
        for x in range(1, W - 1):
            if not let[y, x]: continue
            nbs = [lev[y + dy, x + dx] for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)) if let[y + dy, x + dx]]
            if nbs and lev[y, x] not in nbs: out[y, x] = int(np.median(nbs))
    lev = out
np.savez(f'trace{S}.npz', let=let, lev=lev)
print(W, 'x', H)
