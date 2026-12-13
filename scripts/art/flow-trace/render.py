import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
S = sys.argv[1]
SIG = float(sys.argv[2]) if len(sys.argv) > 2 else 1.2
HOLE = 10
z = np.load(f'trace{S}.npz'); let, lev = z['let'], z['lev']
GOLD = ['#4a1420', '#7c2a1c', '#b0521a', '#de8a22', '#f6b630', '#ffdc64', '#fff6cc']
DARK = '#1c1226'
STONE = ['#2a2632', '#3c3846', '#55505f', '#77727f']    # backing: base, mid, rim light
P = 6
H, W = let.shape[0] + 2 * P, let.shape[1] + 2 * P
L = np.zeros((H, W), bool); L[P:-P, P:-P] = let
V = np.zeros((H, W), int); V[P:-P, P:-P] = lev
# fill small gaps inside the letters (trace noise), keep real counters (bigger than HOLE px)
holes = nd.binary_fill_holes(L) & ~L
hl, hn = nd.label(holes)
for i, a_ in enumerate(nd.sum(holes, hl, range(1, hn + 1))):
    if a_ <= HOLE: L[hl == i + 1] = True
# smooth the outline a touch (majority vote), never changing more than single px bumps
for _ in range(2):
    nb = nd.convolve(L.astype(int), np.ones((3, 3), int), mode='constant') - L
    L = (L & (nb >= 3)) | (~L & (nb >= 6))
Lf = L.astype(float)
# interior: the traced light, blurred, 3 bands (2..4)
sm = nd.gaussian_filter(V * Lf, SIG) / np.maximum(nd.gaussian_filter(Lf, SIG), 1e-6)
qs = np.quantile(sm[L], [0.3, 0.7])
V = np.digitize(sm, qs) + 3
# carved bevel from the shape itself: the px within 2 of an edge take the light of the way that edge faces
dist = nd.distance_transform_edt(L)
bl = nd.gaussian_filter(Lf, 1.3)
gy, gx = np.gradient(bl)
nrm = np.hypot(gx, gy) + 1e-6
lit = (gx * 0.6 + gy * 0.8) / nrm               # >0: the edge faces up-left (light comes from up-left)
bev = L & (dist <= 2.0)
V[bev & (lit > 0.35)] = 5
V[bev & (lit < -0.35)] = 1
V[bev & (lit < -0.35) & (dist <= 1)] = 0
V[L & (dist <= 1) & (lit > 0.35)] = 6
img = np.zeros((H, W, 4), np.uint8)
def put(m, c):
    c = c.lstrip('#'); img[m, :3] = [int(c[i:i + 2], 16) for i in (0, 2, 4)]; img[m, 3] = 255
k8 = np.ones((3, 3), bool)
back = nd.binary_dilation(nd.binary_closing(L, structure=k8, iterations=3), structure=k8, iterations=3)
back = nd.binary_fill_holes(back)
put(back, STONE[1])
inner = nd.binary_erosion(back, structure=k8, iterations=1)
up = back & ~np.roll(back, 1, 0)                         # top edges of the backing: rim light
put(back & ~nd.binary_erosion(back, iterations=1) & np.roll(~back, 1, 0) | up, STONE[3])
put(back & np.roll(~back, -1, 0), STONE[0])              # bottom rim darker
put(nd.binary_dilation(L, structure=k8) & ~L, DARK)      # ink line around the letters
for i, c in enumerate(GOLD): put(L & (V == i), c)
put(nd.binary_dilation(back, structure=k8) & ~back, DARK)
Image.fromarray(img).save(f'logo{S}.png')
bg = Image.open('../bg.png').convert('RGB')
lg = Image.fromarray(img).resize((W * 2, H * 2), Image.NEAREST)
im = bg.copy(); im.paste(lg, (195 - W, 440 - H), lg); im.save(f'title{S}.png')
im.crop((0, 300, 390, 580)).resize((780, 560), Image.NEAREST).save(f'zoom{S}.png')
print(W, H, 'screen', W * 2, H * 2)
