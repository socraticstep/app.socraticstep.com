# Small software renderer to look at generated vehicles without a browser: z-buffer, textures, simple lights.
import os
OUT = os.environ.get('OUT', 'out')
import json, sys, math, numpy as np
from PIL import Image
A = np.asarray(Image.open(OUT + '/atlas.png').convert('RGBA')).astype(np.float32) / 255
P = np.asarray(Image.open(OUT + '/paint.png').convert('L')).astype(np.float32) / 255
def look(eye, at):
    f = np.array(at, float) - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); return r, u, f
def render(D, eye, at, W=640, H=400, fov=34, col=(0.12, 0.25, 0.55), out='o.png'):
    eye = np.array(eye, float); r, u, f = look(eye, at); fl = 1 / math.tan(math.radians(fov) / 2)
    img = np.zeros((H, W, 3), np.float32); img[:] = np.linspace(0.85, 0.6, H)[:, None, None] * np.array([0.82, 0.86, 0.9])
    zb = np.full((H, W), np.inf, np.float32)
    L1 = np.array([0.4, 0.8, 0.45]); L1 /= np.linalg.norm(L1)
    # ground
    def draw(b, mode, alpha=1.0):
        if b is None: return
        pos = np.array(b['p'], np.float32).reshape(-1, 3); nor = np.array(b['n'], np.float32).reshape(-1, 3); uv = np.array(b['u'], np.float32).reshape(-1, 2); idx = np.array(b['i'], np.int64).reshape(-1, 3)
        rel = pos - eye; cx = rel @ r; cy = rel @ u; cz = rel @ f
        sx = (cx / cz * fl * H / 2 + W / 2); sy = (H / 2 - cy / cz * fl * H / 2)
        for t in idx:
            if (cz[t] < 0.1).any(): continue
            x0, x1 = int(max(0, math.floor(sx[t].min()))), int(min(W - 1, math.ceil(sx[t].max()))); y0, y1 = int(max(0, math.floor(sy[t].min()))), int(min(H - 1, math.ceil(sy[t].max())))
            if x0 > x1 or y0 > y1: continue
            a, bb, c = t; den = (sy[bb] - sy[c]) * (sx[a] - sx[c]) + (sx[c] - sx[bb]) * (sy[a] - sy[c])
            if abs(den) < 1e-9: continue
            # back-face cull
            if den > 0: continue
            X, Y = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5)
            w0 = ((sy[bb] - sy[c]) * (X - sx[c]) + (sx[c] - sx[bb]) * (Y - sy[c])) / den; w1 = ((sy[c] - sy[a]) * (X - sx[c]) + (sx[a] - sx[c]) * (Y - sy[c])) / den; w2 = 1 - w0 - w1
            m = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
            if not m.any(): continue
            iz = w0 / cz[a] + w1 / cz[bb] + w2 / cz[c]; z = 1 / iz
            p0, p1, p2 = w0 / cz[a] * z, w1 / cz[bb] * z, w2 / cz[c] * z
            zs = zb[y0:y1 + 1, x0:x1 + 1]; m &= z < zs
            if not m.any(): continue
            n = p0[..., None] * nor[a] + p1[..., None] * nor[bb] + p2[..., None] * nor[c]; n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9
            U = p0 * uv[a, 0] + p1 * uv[bb, 0] + p2 * uv[c, 0]; Vv = p0 * uv[a, 1] + p1 * uv[bb, 1] + p2 * uv[c, 1]
            dif = np.clip(n @ L1, 0, 1) * .75 + .35 + .15 * n[..., 1]
            vdir = -(f)
            if mode == 'a':
                tx = A[np.clip((Vv * 1024).astype(int), 0, 1023), np.clip((U * 1024).astype(int), 0, 1023)]
                m &= tx[..., 3] > .5; c3 = tx[..., :3] * dif[..., None]
            elif mode == 'p':
                sh = P[np.clip((Vv * 256).astype(int), 0, 255), np.clip((U * 256).astype(int), 0, 255)]
                c3 = np.array(col)[None, None] * (sh * dif)[..., None]
                spec = np.clip(n @ (L1 + (-f)) / np.linalg.norm(L1 - f), 0, 1) ** 40 * .6; c3 = c3 + spec[..., None]
            else:
                fr = .15 + .5 * (1 - np.abs(n @ f)) ** 3; c3 = np.array([.05, .07, .09])[None, None] + fr[..., None] * .5
            if not m.any(): continue
            reg = img[y0:y1 + 1, x0:x1 + 1]
            if mode == 'g':
                reg[m] = reg[m] * (1 - .72) + c3[m] * .72
            else:
                reg[m] = c3[m]; zs[m] = z[m]
    for k, mode in (('a', 'a'), ('w', 'a'), ('p', 'p')): draw(D.get(k), mode)
    draw(D.get('g'), 'g')
    Image.fromarray((np.clip(img, 0, 1) ** (1 / 1.1) * 255).astype(np.uint8)).save(out)
if __name__ == '__main__':
    D = json.load(open(sys.argv[1])); name = sys.argv[2]; L = D['L']; H = D['H']
    views = [((L * .9, H * .9, L * .75), 'fq'), ((-L * .85, H * .85, -L * .7), 'rq'), ((0, H * .6, L * 1.35), 's'), ((L * .2, L * 1.6, L * .4), 't')]
    ims = []
    for eye, tag in views:
        fn = f'{OUT}/r_{name}_{tag}.png'; render(D, eye, (0, H * .42, 0), out=fn, col=tuple(D.get('col', (0.12, 0.25, 0.55)))); ims.append(Image.open(fn))
    W, Hh = ims[0].size; S = Image.new('RGB', (W * 2, Hh * 2))
    for i, im in enumerate(ims): S.paste(im, ((i % 2) * W, (i // 2) * Hh))
    S.save(f'{OUT}/r_{name}.png')

def sheet(names, out=OUT + '/sheet.png', views=('fq', 'rq')):
    ims = []
    for nm in names:
        D = json.load(open(f'{OUT}/{nm}.json')); L = max(D['L'], 2.2); H = D['H']
        row = []
        for tag in views:
            eye = (L * .9, H * .9 + .6, L * .75) if tag == 'fq' else (-L * .85, H * .85 + .5, -L * .7) if tag == 'rq' else (0, H * .6, L * 1.35)
            fn = f'{OUT}/s_{nm}_{tag}.png'; render(D, eye, (0, H * .42, 0), W=420, H=260, out=fn, col=tuple(D.get('col', (0.12, 0.25, 0.55)))); row.append(Image.open(fn))
        ims.append(row)
    W, Hh = 420, 260; S = Image.new('RGB', (W * len(views) * 2, Hh * ((len(ims) + 1) // 2)))
    for i, row in enumerate(ims):
        for k, im in enumerate(row): S.paste(im, (((i % 2) * len(views) + k) * W, (i // 2) * Hh))
    S.save(out)
