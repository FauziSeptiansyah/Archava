import bpy, numpy as np, math
from mathutils import Vector, Matrix

def buat_mesh(nama, v, f, mat, warna=None, halus=False):
    me = bpy.data.meshes.new(nama)
    v = np.asarray(v, np.float32); f = np.asarray(f, np.int32); k = f.shape[1]
    me.vertices.add(len(v)); me.vertices.foreach_set("co", v.ravel())
    me.loops.add(f.size); me.loops.foreach_set("vertex_index", f.ravel())
    me.polygons.add(len(f)); me.polygons.foreach_set("loop_start", np.arange(0, f.size, k, dtype=np.int32))
    me.update(calc_edges=True)
    if halus: me.polygons.foreach_set("use_smooth", np.ones(len(f), bool))
    if warna is not None:
        a = me.attributes.new("acak", "FLOAT", "FACE"); a.data.foreach_set("value", np.asarray(warna, np.float32))
    me.materials.append(mat); me.validate(); return me

def tabung(p, r, sisi):
    """p: (n,3), r: (n,) -> verteks & sisi"""
    n = len(p); t = np.gradient(p, axis=0); t /= np.linalg.norm(t, axis=1)[:, None] + 1e-9
    a = np.cross(t, [0.31, 0.95, 0.05]); a /= np.linalg.norm(a, axis=1)[:, None] + 1e-9; b = np.cross(t, a)
    th = np.linspace(0, 2 * math.pi, sisi, endpoint=False)
    v = (p[:, None] + r[:, None, None] * (a[:, None] * np.cos(th)[None, :, None] + b[:, None] * np.sin(th)[None, :, None])).reshape(-1, 3)
    i = np.arange(n - 1)[:, None] * sisi; j = np.arange(sisi)[None]
    f = np.stack([i + j, i + (j + 1) % sisi, i + sisi + (j + 1) % sisi, i + sisi + j], -1).reshape(-1, 4)
    return v, f

def daun(pos, arah, panjang, lebar, rng, lipat=0.25):
    """Tiap daun = 2 segi tiga x 2 sisi tulang daun, sedikit terlipat dan melengkung."""
    n = len(pos); d = arah / (np.linalg.norm(arah, axis=1)[:, None] + 1e-9)
    up = np.tile([0, 0, 1.0], (n, 1)) + rng.normal(0, 0.55, (n, 3))
    s = np.cross(d, up); s /= np.linalg.norm(s, axis=1)[:, None] + 1e-9; nn = np.cross(s, d)
    L = (panjang * rng.uniform(0.7, 1.2, n))[:, None]; W = (lebar * rng.uniform(0.75, 1.15, n))[:, None]
    p0 = pos; m = pos + d * L * 0.45 - nn * L * 0.02; t = pos + d * L - nn * L * 0.16
    l = pos + d * L * 0.42 + s * W * 0.5 + nn * W * lipat; r = pos + d * L * 0.42 - s * W * 0.5 + nn * W * lipat
    v = np.stack([p0, m, t, l, r], 1).reshape(-1, 3); b = (np.arange(n) * 5)[:, None]
    f = np.concatenate([b + [[0, 1, 3]], b + [[3, 1, 2]], b + [[0, 4, 1]], b + [[4, 2, 1]]], 1).reshape(-1, 3)
    return v, f, np.repeat(rng.random(n), 4)

def pohon(nama, seed, tinggi, mk, md, sebar=1.0, daun_p=0.085, daun_l=0.04, per=34, batang=0.3, jml=(7, 6, 5, 5)):
    rng = np.random.default_rng(seed); V, F, off = [], [], 0; LP, LD = [], []
    def cabang(p, d, L, r, lv):
        nonlocal off
        n = [9, 7, 6, 5, 4][lv]; pts = [np.array(p, float)]; d = np.array(d, float); d /= np.linalg.norm(d)
        for i in range(n - 1):
            d = d + rng.normal(0, [0.05, 0.13, 0.17, 0.2, 0.22][lv], 3) + np.array([0, 0, [0.03, 0.05, 0.03, 0.0, -0.03][lv]]); d /= np.linalg.norm(d)
            pts.append(pts[-1] + d * L / (n - 1))
        pts = np.array(pts); rr = r * np.linspace(1, [0.55, 0.4, 0.35, 0.3, 0.3][lv], n)
        if lv == 0: rr[0] *= 1.5; rr[1] *= 1.12
        v, f = tabung(pts, rr, [12, 8, 5, 4, 3][lv]); V.append(v); F.append(f + off); off += len(v)
        if lv >= 3:
            k = per if lv == 4 else per // 2; u = rng.uniform(0.15, 1, k) * (n - 1); i0 = np.minimum(u.astype(int), n - 2); fr = (u - i0)[:, None]
            pp = pts[i0] * (1 - fr) + pts[i0 + 1] * fr; LP.append(pp + rng.normal(0, 0.03, (k, 3)))
            dd = d * 0.5 + rng.normal(0, 0.7, (k, 3)); dd[:, 2] += 0.05; LD.append(dd)
        if lv == 4: return
        m = jml[lv]
        for c in range(m):
            u = (rng.uniform(batang / 0.75, 1) if lv == 0 else rng.uniform(0.28, 1)) if c < m - 1 else 1.0
            i = min(int(u * (n - 1)), n - 2); q = pts[i] + (pts[i + 1] - pts[i]) * (u * (n - 1) - i)
            az = c * 2.4 + rng.uniform(-0.5, 0.5); t = pts[i + 1] - pts[i]; t /= np.linalg.norm(t)
            a = np.cross(t, [0.3, 0.9, 0.1]); a /= np.linalg.norm(a); b = np.cross(t, a)
            sd = [0.95, 0.85, 0.85, 0.9][lv] * rng.uniform(0.75, 1.15) * sebar
            nd = t * math.cos(sd) + (a * math.cos(az) + b * math.sin(az)) * math.sin(sd)
            cabang(q, nd, L * [0.62, 0.58, 0.62, 0.72][lv] * rng.uniform(0.75, 1.15) * (1.15 - 0.35 * u if lv == 0 else 1), rr[i] * [0.62, 0.6, 0.6, 0.6][lv], lv + 1)
    cabang([0, 0, -0.1], [0.04, 0.02, 1], tinggi * 0.62, tinggi * 0.022, 0)
    kay = buat_mesh(nama + "_k", np.concatenate(V), np.concatenate(F), mk, halus=True)
    lp, ld = np.concatenate(LP), np.concatenate(LD); v, f, w = daun(lp, ld, daun_p, daun_l, rng)
    return [kay, buat_mesh(nama + "_d", v, f, md, w)]

def palem(nama, seed, tinggi, mk, md):
    rng = np.random.default_rng(seed); n = 26; z = np.linspace(-0.1, tinggi, n); ln = rng.uniform(-0.5, 0.5, 2)
    pts = np.stack([ln[0] * (z / tinggi) ** 2, ln[1] * (z / tinggi) ** 2, z], 1)
    r = 0.17 - 0.05 * z / tinggi + 0.012 * (np.arange(n) % 2) + 0.1 * np.exp(-z * 2.5)
    v, f = tabung(pts, r, 14); kay = buat_mesh(nama + "_k", v, f, mk, halus=True); V, F, W, off = [], [], [], 0
    for i in range(34):
        az = i * 2.39996 + rng.uniform(-0.1, 0.1); el = 1.35 - (i / 34) ** 0.8 * 1.75; L = rng.uniform(2.3, 2.9); m = 46
        s = np.linspace(0, 1, m); e = el - s * rng.uniform(1.1, 1.5); dx = np.cumsum(np.cos(e)) * L / m; dz = np.cumsum(np.sin(e)) * L / m
        c = np.array([math.cos(az), math.sin(az), 0]); q = np.array([-c[1], c[0], 0]); rb = pts[-1] + dx[:, None] * c + dz[:, None] * np.array([0, 0, 1.0])
        T = np.cos(e)[:, None] * c + np.sin(e)[:, None] * np.array([0, 0, 1.0]); N = -np.sin(e)[:, None] * c + np.cos(e)[:, None] * np.array([0, 0, 1.0])
        vv, ff = tabung(rb, 0.016 * (1.15 - s), 4); V.append(vv); F.append(np.concatenate([ff[:, [0, 1, 2]], ff[:, [0, 2, 3]]]) + off); W.append(np.full(len(ff) * 2, 0.95)); off += len(vv)
        ll = 0.72 * np.sin(np.pi * (0.1 + 0.84 * s)) ** 0.7
        for sg in (-1, 1):
            for j in range(4, m):
                d = q * sg * 0.85 + T[j] * 0.6 + N[j] * (0.22 + rng.normal(0, 0.1)); d /= np.linalg.norm(d); l = ll[j]; w = 0.017
                a = rb[j]; md_ = a + d * l * 0.5; tp = a + d * l * 0.95 + np.array([0, 0, -0.3 * l]); o = T[j] * w
                V.append(np.array([a - o * 0.5, a + o * 0.5, md_ - o, md_ + o, tp])); F.append(np.array([[0, 1, 3], [0, 3, 2], [2, 3, 4]]) + off); W.append(np.full(3, rng.random() * 0.6 + (0.3 if i > 28 else 0))); off += 5
    return [kay, buat_mesh(nama + "_d", np.concatenate(V), np.concatenate(F), md, np.concatenate(W))]

def pagar(nama, seed, p, l, t, md, n=9000):
    rng = np.random.default_rng(seed); s = np.array([p, l, t]); q = rng.uniform(-0.5, 0.5, (n, 3)); ar = np.array([l * t, p * t, p * l * 0.6]); ax = rng.choice(3, n, p=ar / ar.sum()); sg = np.where(ax == 2, 1, rng.choice([-1, 1], n))
    q[np.arange(n), ax] = 0.5 * sg; no = np.zeros((n, 3)); no[np.arange(n), ax] = sg; pos = q * s + np.array([0, 0, t / 2]) - no * rng.uniform(0, 0.09, n)[:, None] + no * 0.02
    v, f, w = daun(pos, no * 0.8 + rng.normal(0, 0.6, (n, 3)), 0.055, 0.032, rng); return buat_mesh(nama, v, f, md, w)

def rumpun(nama, seed, md, n=90, tinggi=0.8, lebar=0.018, rebah=0.6):
    rng = np.random.default_rng(seed); V, F, W = [], [], []
    for i in range(n):
        az = rng.uniform(0, 6.283); h = tinggi * rng.uniform(0.6, 1.1); c = np.array([math.cos(az), math.sin(az), 0]); q = np.array([-c[1], c[0], 0]); r = rng.uniform(0.2, 1) * rebah
        t = np.linspace(0, 1, 6)[:, None]; b = c * rng.uniform(0, 0.08) + c * h * r * t ** 1.8 + np.array([0, 0, h]) * (t - 0.35 * r * t ** 2.6); w = lebar * (1 - t ** 2.2) + 0.001
        V.append(np.stack([b - q * w / 2, b + q * w / 2], 1).reshape(-1, 3)); k = np.arange(5)[:, None] * 2; F.append(np.concatenate([k, k + 1, k + 3, k + 2], 1) + i * 12); W.append(np.full(5, rng.random()))
    return buat_mesh(nama, np.concatenate(V), np.concatenate(F), md, np.concatenate(W))

def karpet_rumput(nama, seed, md, sisi=0.5, n=1500):
    rng = np.random.default_rng(seed); p = np.concatenate([rng.uniform(-sisi / 2, sisi / 2, (n, 2)), np.zeros((n, 1))], 1); az = rng.uniform(0, 6.283, n); h = rng.uniform(0.03, 0.062, n); w = rng.uniform(0.0025, 0.0045, n)
    c = np.stack([np.cos(az), np.sin(az), 0 * az], 1); q = np.stack([-c[:, 1], c[:, 0], 0 * az], 1); r = rng.uniform(0.1, 0.8, n)[:, None]; U = np.array([0, 0, 1.0])
    v = np.stack([p - q * w[:, None], p + q * w[:, None], p + c * h[:, None] * r * 0.4 + U * h[:, None] * 0.6 + q * w[:, None] * 0.8, p + c * h[:, None] * r + U * h[:, None]], 1).reshape(-1, 3); b = np.arange(n)[:, None] * 4
    f = np.concatenate([b + [[0, 1, 2]], b + [[0, 2, 3]]], 1).reshape(-1, 3); return buat_mesh(nama, v, f, md, np.repeat(rng.random(n), 2))
