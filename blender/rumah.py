F, H1, S1, H2, T2 = 0.30, 3.50, 3.90, 7.00, 7.32   # lantai, plafon bawah, lantai atas, plafon atas, atap
# ---------- lantai dan struktur ----------
for a_ in ((-13, -6.5, 1, 9), (-6.5, -1.5, -2.2, 9), (-1.5, 12, 0, 9)):
    anim(kotak(a_[0], a_[1], a_[2], a_[3], 0, F, "travl", 0.01), 0.05, 0.12, "naik")
for x in (-6.25, -1.75, 3, 7.4, 11.7):
    for y in (0.35, 8.6): anim(kotak(x - 0.12, x + 0.12, y - 0.12, y + 0.12, F, H1, "beton", 0.01), 0.10, 0.17, "naik")
# sayap kiri: batu solid dengan jendela mendatar
dinding_batu(-13, -6.5, 1, 1.4, F, 1.2, 0.13, 0.17); dinding_batu(-13, -12, 1, 1.4, 1.2, 2.4, 0.17, 0.2); dinding_batu(-8, -6.5, 1, 1.4, 1.2, 2.4, 0.17, 0.2); dinding_batu(-13, -6.5, 1, 1.4, 2.4, H1, 0.2, 0.25)
dinding_batu(-13, -12.6, 1.4, 9, F, H1, 0.13, 0.25); dinding_batu(-13, -6.5, 8.6, 9, F, H1, 0.13, 0.25)
bingkai(-12, -8, 1.25, 1.2, 2.4, 3, 0.55, 0.58)
# portal dua lantai
P = 7.95
dinding_batu(-6.5, -6, -2.2, 9, F, P, 0.14, 0.38); dinding_batu(-2, -1.5, -2.2, 0.2, F, 3.3, 0.14, 0.24); dinding_batu(-2, -1.5, 4.2, 9, F, 3.3, 0.14, 0.24); dinding_batu(-2, -1.5, -2.2, 9, 3.3, P, 0.25, 0.38); anim(kotak(-2.02, -1.48, 0.2, 4.2, 3.2, 3.32, 'perunggu', .004), .24, .26, 'muncul'); dinding_batu(-6, -2, 8.6, 9, F, 1.0, 0.14, 0.18)
bingkai(-6, -2, 8.8, 1.0, 7.6, 3, 0.55, 0.58)
anim(kotak(-6.5, -1.5, -2.2, 9, 7.6, P, "trav", 0.008), 0.44, 0.49, "bentang")
for x1, x2 in ((-6.0, -5.86), (-2.14, -2.0)): anim(kotak(x1, x2, -2.1, -0.7, F, 7.6, "perunggu"), 0.52, 0.56, "naik")
anim(kotak(-5.86, -2.14, -2.1, -0.7, 7.46, 7.6, "perunggu"), 0.52, 0.56, "muncul")
bingkai(-5.86, -2.14, -0.75, 2.75, 7.46, 3, 0.55, 0.58, "perunggu", 0.06, 0.16)
bingkai(-5.86, -4.95, -0.75, F, 2.75, 1, 0.55, 0.58, "perunggu", 0.06, 0.16); bingkai(-3.05, -2.14, -0.75, F, 2.75, 1, 0.55, 0.58, "perunggu", 0.06, 0.16)
PINTU = [(bingkai(-4.95, -4.0, -0.62, F, 2.75, 1, 0.55, 0.58, "perunggu", 0.05, 0.06), -0.92), (bingkai(-4.0, -3.05, -0.62, F, 2.75, 1, 0.55, 0.58, "perunggu", 0.05, 0.06), 0.92)]
# sayap kanan bawah
dinding_batu(9, 12, 0, 0.4, F, H1, 0.14, 0.24); dinding_batu(11.6, 12, 0.4, 9, F, H1, 0.14, 0.24); dinding_batu(-1.5, 1, 8.6, 9, F, H1, 0.14, 0.24); dinding_batu(8, 11.6, 8.6, 9, F, H1, 0.14, 0.24)
bingkai(1, 8, 8.8, F, H1, 4, 0.55, 0.58); bingkai(-1.5, 5.5, 0.1, F, H1, 4, 0.55, 0.58); bingkai(7.25, 9, 0.1, F, H1, 1, 0.55, 0.58); GESER = bingkai(5.5, 7.25, 0.24, F + 0.01, H1 - 0.01, 1, 0.55, 0.58, dl=0.08)
# pelat antar lantai
anim(kotak(-1.5, 15.2, -3, 9, H1, S1, "putih", 0.012), 0.25, 0.31, "bentang")
anim(kotak(-13.5, -6.5, 0.4, 9.4, H1, H1 + 0.36, "putih", 0.012), 0.27, 0.32, "bentang")
anim(kotak(-1.45, 15.1, -2.9, 8.9, H1 - 0.05, H1 - 0.002, "oak", 0), 0.50, 0.53, "bentang")
anim(kotak(-6, -2, 4.6, 8.6, H1, S1, "putih", 0.01), 0.25, 0.31, "bentang")
# lantai atas
for x in (3, 7.4, 11.7, 14.9): 
    for y in (-0.5, 8.5): anim(kotak(x - 0.1, x + 0.1, y - 0.1, y + 0.1, S1, H2, "beton", 0.01), 0.31, 0.36, "naik")
anim(kotak(14.8, 15.2, -3, 9, S1, H2, "putih", 0.012), 0.33, 0.40, "naik"); anim(kotak(-1.5, 14.8, 8.7, 9, S1, H2, "putih", 0.012), 0.33, 0.40, "naik"); anim(kotak(8.5, 8.8, -2.6, 4, S1, H2, "putih", 0.012), 0.34, 0.41, "naik")
bingkai(-1.5, 8.5, -0.8, S1, H2, 5, 0.55, 0.58); bingkai(8.8, 14.8, -2.3, S1, H2, 3, 0.55, 0.58)
for i in range(31): x = 8.9 + i * 0.196; anim(kotak(x, x + 0.05, -2.98, -2.72, S1 + 0.02, H2 - 0.02, "kayu", 0.004), 0.55 + i * 0.0008, 0.565 + i * 0.0008, "naik")
anim(kotak(-1.5, 15.6, -3.5, 9.4, H2, T2, "putih", 0.012), 0.42, 0.48, "bentang")
anim(kotak(-1.4, 15.5, -3.4, 9.3, H2 - 0.04, H2 - 0.002, "oak", 0), 0.50, 0.53, "bentang")
# pagar balkon kaca
for i in range(5): x = -1.42 + i * 1.98; anim(kotak(x, x + 1.95, -2.92, -2.905, S1 + 0.02, S1 + 1.02, "kaca", 0), 0.56, 0.58, "naik")
anim(kotak(-1.45, 8.45, -2.945, -2.88, S1, S1 + 0.07, "hitam", 0.003), 0.56, 0.57, "muncul")
# tirai linen di atas
def tirai(x1, x2, y, z1, z2, a=0.56, b=0.57):
    n = int((x2 - x1) * 60); u = np.linspace(x1, x2, n); w = y + 0.045 * np.sin(u * 42) + 0.015 * np.sin(u * 17 + 1); v = np.concatenate([np.stack([u, w, np.full(n, z1 - z2)], 1), np.stack([u, y + (w - y) * 0.75, np.zeros(n)], 1)]); i = np.arange(n - 1)[:, None]
    anim(obj("tirai", buat_mesh("tirai", v, np.concatenate([i, i + 1, i + n + 1, i + n], 1), M["linen"], halus=True), (0, 0, z2)), a, b, "muncul")  # turun dari rel
tirai(8.9, 10.6, -2.05, S1, H2 - 0.05); tirai(13.2, 14.7, -2.05, S1, H2 - 0.05); tirai(-1.4, 0.4, -0.55, S1, H2 - 0.05); tirai(6.6, 8.4, -0.55, S1, H2 - 0.05); tirai(-1.3, -0.5, 0.35, F, H1 - 0.06); tirai(8.2, 8.9, 0.35, F, H1 - 0.06)
# ---------- tangga melayang ----------
for i in range(19): anim(kotak(-5.95, -4.75, 1.2 + i * 0.19 * 1.0, 1.2 + i * 0.19 + 0.27, F + (i + 1) * 0.18, F + (i + 1) * 0.18 + 0.06, "oak", 0.006), 0.53 + i * 0.001, 0.55 + i * 0.001, "muncul")
anim(kotak(-4.745, -4.73, 1.2, 5.0, F + 0.1, F + 4.4, "kacatangga", 0), 0.56, 0.57, "muncul")
# ---------- isi ruang duduk ----------
def in_(o): return anim(o, 0.555, 0.565, "muncul")
in_(kotak(0.2, 6.2, 1.5, 5.1, F, F + 0.02, "karpet", 0))
def sofa(x1, x2, y1, y2, sandar):
    in_(kotak(x1, x2, y1, y2, F + 0.06, F + 0.28, "boucle", 0.05, seg=4)); n = max(1, round(max(x2 - x1, y2 - y1) / 0.95)); lx = (x2 - x1) > (y2 - y1)
    for i in range(n):
        w = ((x2 - x1) if lx else (y2 - y1)) / n
        q = (x1 + i * w, x1 + (i + 1) * w - 0.012, y1, y2) if lx else (x1, x2, y1 + i * w, y1 + (i + 1) * w - 0.012); in_(kotak(*q, F + 0.28, F + 0.46, "boucle", 0.07, seg=5))
        s = dict(U=(q[0] + .02, q[1] - .02, y2 - 0.26, y2 - 0.02), B=(x1 + 0.02, x1 + 0.26, q[2] + .02, q[3] - .02))[sandar]; in_(kotak(*s, F + 0.44, F + 0.84, "boucle", 0.09, seg=5))
sofa(1.0, 4.8, 4.2, 5.2, "U"); sofa(0.0, 1.0, 1.9, 5.2, "B")
in_(kotak(2.2, 3.7, 2.5, 3.4, F + 0.30, F + 0.36, "marmer", 0.02)); in_(kotak(2.35, 3.55, 2.65, 3.25, F + 0.02, F + 0.30, "kayu", 0.01))
benda("chair.arm-modern", (5.5, 2.4, F + 0.02), math.radians(280)); benda("chair.arm-modern", (5.5, 3.7, F + 0.02), math.radians(260)); benda("decor.vase-ceramic", (2.6, 2.95, F + 0.36), 0, 0.8); benda("table.side-low", (-0.4, 1.3, F), 0, 0.9)
benda("plant.floor-tall", (-0.8, 7.9, F), 0.5, 1.5); benda("plant.floor-02", (7.6, 0.9, F), 1, 1.4); benda("plant.floor-tall", (-2.6, 7.7, F), 1.5, 1.7)
# dinding perapian
in_(kotak(8.55, 9.0, 0.6, 8.6, F, H1 - 0.05, "kayu", 0.004)); in_(kotak(8.5, 8.56, 2.0, 5.0, F + 0.55, F + 0.95, "hitam", 0.004)); in_(kotak(8.49, 8.52, 2.2, 4.8, F + 0.62, F + 0.72, "api", 0.03)); in_(kotak(8.2, 8.56, 1.4, 6.0, F + 0.28, F + 0.42, "travl", 0.01)); in_(kotak(8.5, 8.55, 2.4, 4.6, F + 1.3, F + 2.5, "hitam", 0.004))
# meja makan di belakang
in_(kotak(2.4, 5.4, 6.5, 7.6, F + 0.71, F + 0.76, "oak", 0.012)); in_(kotak(2.9, 3.0, 6.7, 7.4, F, F + 0.71, "hitam")); in_(kotak(4.8, 4.9, 6.7, 7.4, F, F + 0.71, "hitam"))
for i in range(4):
    for y, r in ((6.25, math.pi), (7.85, 0)): benda("chair.arm-modern" if False else "chair.dining", (2.75 + i * 0.77, y, F), r, 0.92)
def bola(x, y, z, r, a=0.555):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=r, location=(x, y, z)); o = bpy.context.object; o.data.materials.append(M["lampu"]); bpy.ops.object.shade_smooth(); anim(o, a, a + 0.01, "muncul"); return o
for i in range(3): bola(3.0 + i * 0.9, 7.05, 2.35, 0.12); in_(kotak(2.995 + i * 0.9, 3.005 + i * 0.9, 7.045, 7.055, 2.45, H1 - 0.05, "hitam", 0))
for i in range(13):
    a = i * 2.4; r = 0.18 + 0.05 * (i % 4) + 0.02 * i; z = 6.3 - i * 0.17; x, y = -3.75 + r * math.cos(a), 1.2 + r * math.sin(a); bola(x, y, z, 0.075 + 0.02 * (i % 3)); in_(kotak(x - 0.004, x + 0.004, y - 0.004, y + 0.004, z + 0.07, 7.6, "perunggu", 0))
benda("art.frame-landscape", (-6.02 + 0.02, 6.7, 1.6), math.pi / 2, 1.8) if False else None
# lampu ruangan
cahaya((3.6, 3.4, H1 - 0.08), (6, 4), 260); cahaya((4, 7, H1 - 0.08), (4, 1.5), 120); cahaya((-4, 3.5, 7.4), (2.4, 5), 420); cahaya((3.5, 3.2, H2 - 0.08), (8, 5), 300); cahaya((11.8, 1.5, H2 - 0.08), (5, 5), 260); cahaya((-10, 4.5, H1 - 0.05), (4, 4), 160)
cahaya((3.5, -1.6, H1 - 0.07), (8, 0.15), 60); cahaya((13.6, -0.5, H1 - 0.07), (1.5, 1.5), 40); cahaya((-4, -1.5, 7.4), (2.5, 0.2), 45)
for x in (-6.25, -1.75, 10.5): cahaya((x, -2.45 if x < 5 else -0.25, 0.32), 0.03, 14, jenis="SPOT", rot=(math.pi - 0.08, 0, 0))
# ---------- teras, kolam, taman ----------
def tm(o, a=0.55, b=0.61, c="naik"): return anim(o, a, b, c)
def ubin(x1, x2, y1, y2, z1, z2, w=1.2, d=0.8):
    nx, ny = max(1, round((x2 - x1) / w)), max(1, round((y2 - y1) / d)); dx, dy = (x2 - x1) / nx, (y2 - y1) / ny; g = 0.0025
    for i in range(nx):  # satu baris ubin satu objek, dipasang bergiliran
        if i % 2 == 0: V, F_, W = [], [], []
        for j in range(ny):
            k = len(V); a, b, c, e = x1 + i * dx + g, x1 + (i + 1) * dx - g, y1 + j * dy + g, y1 + (j + 1) * dy - g; h = z2 - z1; V += [(a, c, 0), (b, c, 0), (b, e, 0), (a, e, 0), (a, c, h), (b, c, h), (b, e, h), (a, e, h)]; F_ += [tuple(k + q for q in f) for f in FK]; W += [rng.random()] * 6
        if i % 2 == 0 and i < nx - 1: continue
        me = bpy.data.meshes.new("ubin"); me.from_pydata(V, [], F_); t = me.attributes.new("blok", "FLOAT", "FACE"); t.data.foreach_set("value", np.array(W, np.float32)); me.materials.append(M["travl"]); u = (x1 + i * dx + 7.5) / 24.5; tm(obj("ubin", me, (0, 0, z1)), 0.545 + 0.045 * u, 0.565 + 0.045 * u)
KX1, KX2, KY1, KY2 = 0.5, 14.5, -13.2, -8.4
ubin(-7.5, 17, -8, 0.0, 0, 0.27); ubin(12.02, 17, 0.0, 9.2, 0, 0.27); ubin(-1.2, 17, KY1 - 1.2, KY1 - 0.35, 0, 0.27); ubin(KX2 + 0.35, 17, KY1 - 0.35, -8, 0, 0.27); ubin(-1.2, KX1 - 0.35, KY1 - 0.35, -8, 0, 0.27)
for q in ((KX1 - 0.35, KX2 + 0.35, KY2, KY2 + 0.4), (KX1 - 0.35, KX2 + 0.35, KY1 - 0.35, KY1), (KX1 - 0.35, KX1, KY1, KY2), (KX2, KX2 + 0.35, KY1, KY2)): tm(kotak(q[0], q[1], q[2], q[3], 0, 0.29, "travl", 0.012), 0.53, 0.55, "bentang" if q[1] - q[0] > 2 else "naik")
me = bpy.data.meshes.new("kolam"); Z = -1.4; me.from_pydata([(KX1, KY1, Z), (KX2, KY1, Z), (KX2, KY2, Z), (KX1, KY2, Z), (KX1, KY1, -.001), (KX2, KY1, -.001), (KX2, KY2, -.001), (KX1, KY2, -.001)], [], [(0, 1, 2, 3), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]); me.materials.append(M["mosaik"]); tm(obj("kolam", me), 0.48, 0.481, "muncul")
me = bpy.data.meshes.new("air"); me.from_pydata([(KX1, KY1, 0), (KX2, KY1, 0), (KX2, KY2, 0), (KX1, KY2, 0)], [], [(0, 1, 2, 3)]); me.materials.append(M["air"]); AIR = tm(obj("air", me, (0, 0, 0.19)), 0.57, 0.62, "muncul")
for i in range(5): cahaya((2 + i * 2.7, KY2 - 0.9, -0.95), 0.35, 34, (0.55, 0.9, 1.0), jenis="POINT")
for i in range(9): tm(kotak(-5.4, -2.6, -9.4 - i * 1.25, -8.45 - i * 1.25, 0, 0.09, "travl", 0.01), 0.565 + i * 0.004, 0.58 + i * 0.004)
for x, y in ((-6.2, -10), (-6.2, -13.7), (-6.2, -17.4), (-1.9, -11.8), (-1.9, -15.5), (-12, -4), (-9, -2.2), (18.3, -4), (18.3, -9), (6, -15.6), (12, -15.6)): cahaya((x, y, 0.62), 0.05, 34, (1, 0.72, 0.42), jenis='POINT'); tm(kotak(x - .04, x + .04, y - .04, y + .04, 0, .5, 'hitam', 0), c='muncul')
for x, y in ((-9.0, -6.2), (-15.2, -4.2), (19.2, -6.4), (18.2, 0.6), (-16.4, -9.4)): cahaya((x, y, 0.1), 0.06, 120, (1, 0.78, 0.5), (math.pi - 0.25, 0, 0), 'SPOT')
# kursi berjemur
for x in (3.2, 5.0, 9.6, 11.4):
    def tm(o, c, a=0.598 + x * 0.0008): return anim(o, a, a + 0.012, c)
    y = -7.2; tm(kotak(x, x + 0.75, y, y + 2.0, 0.42, 0.5, "oak", 0.01), c="muncul"); [tm(kotak(x + a, x + a + 0.05, y + b, y + b + 0.05, 0.27, 0.42, "hitam", 0), c="muncul") for a in (0.03, 0.67) for b in (0.1, 1.8)]
    tm(kotak(x + 0.02, x + 0.73, y + 0.02, y + 1.3, 0.5, 0.61, "linen", 0.04, seg=4), c="muncul"); o = tm(kotak(x + 0.02, x + 0.73, y + 1.3, y + 2.05, 0.5, 0.61, "linen", 0.04, seg=4), c="muncul"); o.location.y -= 0.36; o.location.z += 0.17; o.rotation_euler[0] = 0.55; ANIM[-1] = ANIM[-1][:5] + (o.location.copy(),)
benda("outdoor.table-set", (13.4, -1.6, 0.27), 0.2, 1.05, 0.58, 0.59)
# tanaman
Z1 = pohon("zaitun", 5, 6.2, M["kulit"], M["d_zaitun"], 1.1, 0.075, 0.021, 110, 0.24); Z2 = pohon("rindang", 9, 9.5, M["kulit"], M["d_rindang"], 1.0, 0.12, 0.066, 90, 0.26); Z3 = pohon("rindang2", 21, 8.0, M["kulit"], M["d_rindang"], 0.9, 0.115, 0.062, 90, 0.22); Q1 = palem("palem", 2, 8.5, M["batangpalem"], M["d_palem"]); Q2 = palem("palem2", 6, 6.6, M["batangpalem"], M["d_palem"])
def tanam(ms, x, y, s=1.0, z=0, a=None, r=None):
    r = rng.uniform(0, 6.28) if r is None else r
    for me in ms:
        o = obj("t", me, (x, y, z), r, s)
        if a: anim(o, a, a + 0.05, "tumbuh")
tanam(Z1, -9.6, -5.2, 1.0, a=0.555, r=0.6); tanam(Z1, 18.6, 1.5, 1.05, a=0.56, r=2.2)
for x, y, s, q in ((-15.5, -3, 1, Q1), (-17, 3, 1.1, Q2), (19.6, -7.5, 1.05, Q1), (21, -2.5, 1.0, Q2), (20.6, -13, 0.9, Q1), (-16.8, -10.5, 0.95, Q2)): tanam(q, x, y, s, a=0.55)
PG = [pagar(f"pg{i}", i, 2.0, 0.9, h, M["d_pagar"], n) for i, (h, n) in enumerate(((0.75, 9000), (2.4, 20000)))]
def pg(k, x1, y1, x2, y2):
    n = max(1, round(math.hypot(x2 - x1, y2 - y1) / 1.96)); r = math.atan2(y2 - y1, x2 - x1)
    for i in range(n): u = (i + 0.5) / n; anim(obj("pg", PG[k], (x1 + (x2 - x1) * u, y1 + (y2 - y1) * u, 0), r + (math.pi if i % 2 else 0)), 0.56, 0.60, "tumbuh")
pg(1, -23, 13.2, 25, 13.2); pg(1, -23.5, -18, -23.5, 13); pg(1, 25.5, -18, 25.5, 13); pg(0, -12.8, 0.2, -7.4, 0.2); pg(0, 17.9, -14, 17.9, -5)
HI = [rumpun(f"hias{i}", i, M["d_hias"], 110, 0.85) for i in range(3)]
for i in range(34): anim(obj("h", HI[i % 3], (-13 + (i % 17) * 0.36 + rng.uniform(-.1, .1), -0.75 - (i // 17) * 0.42 + rng.uniform(-.08, .08), 0), rng.uniform(0, 6), rng.uniform(0.7, 1.1)), 0.57, 0.6, "tumbuh")
for i in range(26): anim(obj("h", HI[i % 3], (17.4 + rng.uniform(-.2, .2), -14 + i * 0.36, 0.0), rng.uniform(0, 6), rng.uniform(0.6, 0.95)), 0.57, 0.6, "tumbuh")
# rumput halaman: petak kecil yang ditebar lewat FACES instancing
def halaman():
    KR = [karpet_rumput(f"kr{i}", i, M["d_rumput"]) for i in range(3)]; G = []
    for i in range(3): G.append([])
    xs = np.arange(-23, 25, 0.42); ys = np.arange(-30, 12.6, 0.42)
    for x in xs:
        for y in ys:
            if (-7.7 < x < 17.2 and -8.1 < y < 9.3) or (-13.2 < x < -6 and 0.2 < y < 9.3) or (-1.4 < x < 17.2 and KY1 - 1.4 < y < -7.8) or (-5.5 < x < -2.5 and -19.6 < y < -8): continue
            G[rng.integers(3)].append((x + rng.uniform(-.1, .1), y + rng.uniform(-.1, .1)))
    for i in range(3):
        V, F_ = [], []
        for x, y in G[i]:
            a = rng.uniform(0, 6.28); k = len(V); V += [(x + 0.5 * math.cos(a + j * math.pi / 2), y + 0.5 * math.sin(a + j * math.pi / 2), 0) for j in range(4)]; F_.append((k, k + 1, k + 2, k + 3))
        me = bpy.data.meshes.new("tebar"); me.from_pydata(V, [], F_); o = obj("tebar", me); o.instance_type = "FACES"; o.show_instancer_for_render = False; c = obj("petak", KR[i]); c.parent = o; anim(o, 0.555, 0.61, "naikz"); RUMPUT.append((o, c))
RUMPUT = []; halaman()
# tanah luas dengan lubang kolam, bukit, dan pepohonan jauh
def tinggi(x, y):
    d = np.maximum(0, np.hypot(x * 0.7, y) - 420); return np.minimum(d * 0.10, 30) * np.clip((y + 100) / 300, 0, 1) * (0.7 + 0.35 * np.sin(x * 0.006 + 1.2) + 0.2 * np.sin(x * 0.017 + y * 0.004))
n = 180; g = np.linspace(-1, 1, n); gx = np.sign(g) * np.abs(g) ** 1.7 * 1500; X, Y = np.meshgrid(gx, gx); ZT = tinggi(X, Y) - 0.14; v = np.stack([X, Y, ZT], -1).reshape(-1, 3); i = (np.arange(n - 1)[:, None] * n + np.arange(n - 1)[None]).ravel()[:, None]; f = np.concatenate([i, i + 1, i + n + 1, i + n], 1); cx = v[f].mean(1); f = f[~((np.abs(cx[:, 0] - 7) < 12) & (np.abs(cx[:, 1] + 10) < 8))]
obj("bumi", buat_mesh("bumi", v, f, M["aspal"], halus=True))
def lahan(m, z, n_):
    q = [(-24, KX1, -31, 14), (KX2, 26, -31, 14), (KX1, KX2, -31, KY1), (KX1, KX2, KY2, 14)]; V, F_ = [], []
    for a, b, c, d in q: k = len(V); V += [(a, c, 0), (b, c, 0), (b, d, 0), (a, d, 0)]; F_.append((k, k + 1, k + 2, k + 3))
    me = bpy.data.meshes.new(n_); me.from_pydata(V, [], F_); me.materials.append(M[m]); return obj(n_, me, (0, 0, z))
LAHAN = lahan("tanah", 0.0, "lahan"); GALI = kotak(KX1, KX2, KY1, KY2, -0.02, 0.0, "tanah", 0); anim(GALI, 0.48, 0.54, "gali")
exec(open(R + "kompleks.py").read())
