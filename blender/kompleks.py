# Permukiman di sekeliling vila. Tiap rumah dibuat dari beberapa contoh lalu disalin dengan warna acak.
KOTA_LAMPU = []
def acak_warna(n, warna, kasar, bump_tex=0.25):
    m, t, N, L, b = mat(n); oi = nd(N, "ShaderNodeObjectInfo"); r = nd(N, "ShaderNodeValToRGB"); r.color_ramp.interpolation = "CONSTANT"; e = r.color_ramp.elements
    while len(e) < len(warna): e.new(0.5)
    for i, w in enumerate(warna): e[i].position = i / len(warna); e[i].color = (*w, 1)
    L.new(oi.outputs["Random"], r.inputs[0]); g = nd(N, "ShaderNodeNewGeometry"); mp = nd(N, "ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1, 1, 0.35); L.new(g.outputs["Position"], mp.inputs[0])
    n1 = nd(N, "ShaderNodeTexNoise", i_Scale=1.1, i_Detail=8, i_Roughness=0.7); L.new(mp.outputs[0], n1.inputs[0]); mr = nd(N, "ShaderNodeMapRange"); mr.inputs[1].default_value = 0.3; mr.inputs[2].default_value = 0.72; mr.inputs[3].default_value = 0.62; mr.inputs[4].default_value = 1.08; L.new(n1.outputs[0], mr.inputs[0])
    s = nd(N, "ShaderNodeVectorMath", operation="SCALE"); L.new(r.outputs[0], s.inputs[0]); L.new(mr.outputs[0], s.inputs[3]); L.new(s.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = kasar
    bp = nd(N, "ShaderNodeBump", i_Strength=bump_tex, i_Distance=0.01); L.new(n1.outputs[0], bp.inputs["Height"]); L.new(bp.outputs[0], b.inputs["Normal"]); return kabut(m, a=90, z=1100, mx=0.7)
CAT = acak_warna("cat_rumah", [(.74, .72, .68), (.66, .62, .55), (.78, .77, .75), (.46, .45, .43), (.72, .68, .60), (.60, .59, .57), (.76, .74, .70)], 0.8, 0.12)
def genteng_mat():
    m, t, N, L, b = mat("genteng"); at = nd(N, "ShaderNodeAttribute", attribute_name="blok"); oi = nd(N, "ShaderNodeObjectInfo"); r = nd(N, "ShaderNodeValToRGB"); r.color_ramp.interpolation = "CONSTANT"; e = r.color_ramp.elements; W_ = [(.10, .095, .09), (.15, .12, .10), (.08, .08, .085), (.19, .13, .10), (.12, .11, .10)]
    while len(e) < len(W_): e.new(.5)
    for i, w in enumerate(W_): e[i].position = i / len(W_); e[i].color = (*w, 1)
    ad = nd(N, "ShaderNodeMath", operation="FRACT"); mu = nd(N, "ShaderNodeMath", operation="MULTIPLY"); mu.inputs[1].default_value = 7.31; L.new(oi.outputs["Random"], mu.inputs[0]); L.new(mu.outputs[0], ad.inputs[0]); L.new(ad.outputs[0], r.inputs[0])
    g = nd(N, "ShaderNodeNewGeometry"); n1 = nd(N, "ShaderNodeTexNoise", i_Scale=0.7, i_Detail=7, i_Roughness=0.7); L.new(g.outputs["Position"], n1.inputs[0]); a = nd(N, "ShaderNodeMath", operation="ADD"); L.new(n1.outputs[0], a.inputs[0]); q = nd(N, "ShaderNodeMath", operation="MULTIPLY"); q.inputs[1].default_value = 0.7; L.new(at.outputs["Fac"], q.inputs[0]); L.new(q.outputs[0], a.inputs[1])
    s = nd(N, "ShaderNodeVectorMath", operation="SCALE"); L.new(r.outputs[0], s.inputs[0]); L.new(a.outputs[0], s.inputs[3]); L.new(s.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.8; return kabut(m, a=90, z=1100, mx=0.7)
GT = genteng_mat()
def jendela_mat():
    m, t, N, L, b = mat("jendela"); at = nd(N, "ShaderNodeAttribute", attribute_name="blok"); oi = nd(N, "ShaderNodeObjectInfo"); a = nd(N, "ShaderNodeMath", operation="ADD"); L.new(at.outputs["Fac"], a.inputs[0]); L.new(oi.outputs["Random"], a.inputs[1]); f = nd(N, "ShaderNodeMath", operation="FRACT"); L.new(a.outputs[0], f.inputs[0])
    g = nd(N, "ShaderNodeTexCoord"); sp = nd(N, "ShaderNodeSeparateXYZ"); L.new(g.outputs["Object"], sp.inputs[0]); ad = nd(N, "ShaderNodeMath", operation="ADD"); L.new(sp.outputs[0], ad.inputs[0]); L.new(sp.outputs[1], ad.inputs[1]); mu = nd(N, "ShaderNodeMath", operation="MULTIPLY"); mu.inputs[1].default_value = 34; L.new(ad.outputs[0], mu.inputs[0]); si = nd(N, "ShaderNodeMath", operation="SINE"); L.new(mu.outputs[0], si.inputs[0]); mr = nd(N, "ShaderNodeMapRange"); mr.inputs[1].default_value = -1; mr.inputs[3].default_value = 0.35; mr.inputs[4].default_value = 1.0; L.new(si.outputs[0], mr.inputs[0])
    n1 = nd(N, "ShaderNodeTexNoise", i_Scale=0.8, i_Detail=0, noise_dimensions="1D"); L.new(ad.outputs[0], n1.inputs["W"]); lt = nd(N, "ShaderNodeMath", operation="GREATER_THAN"); lt.inputs[1].default_value = 0.52; L.new(n1.outputs[0], lt.inputs[0]); kf = nd(N, "ShaderNodeMath", operation="MULTIPLY"); L.new(lt.outputs[0], kf.inputs[0]); L.new(mr.outputs[0], kf.inputs[1])
    x = nd(N, "ShaderNodeMix", data_type="RGBA"); x.inputs[6].default_value = (.018, .02, .022, 1); x.inputs[7].default_value = (.30, .28, .25, 1); L.new(kf.outputs[0], x.inputs[0]); L.new(x.outputs[2], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = .7; b.inputs["Coat Weight"].default_value = 1; b.inputs["Coat Roughness"].default_value = 0.0; b.inputs["Coat IOR"].default_value = 1.7
    l = nd(N, "ShaderNodeMath", operation="LESS_THAN"); l.inputs[1].default_value = 0.6; L.new(f.outputs[0], l.inputs[0]); kv = nd(N, "ShaderNodeValue"); KOTA_LAMPU.append(kv.outputs[0]); m1 = nd(N, "ShaderNodeMath", operation="MULTIPLY"); L.new(l.outputs[0], m1.inputs[0]); L.new(kv.outputs[0], m1.inputs[1]); m2 = nd(N, "ShaderNodeMath", operation="MULTIPLY"); L.new(m1.outputs[0], m2.inputs[0]); m3 = nd(N, "ShaderNodeMapRange"); m3.inputs[3].default_value = 0.45; m3.inputs[4].default_value = 1; L.new(kf.outputs[0], m3.inputs[0]); L.new(m3.outputs[0], m2.inputs[1]); b.inputs["Emission Color"].default_value = (1, .64, .33, 1); L.new(m2.outputs[0], b.inputs["Emission Strength"]); return m
JD = jendela_mat(); KP = kabut(polos("kusenputih", (.7, .69, .66), .6), a=90, z=1100, mx=.7); KD = polos("pintukayu", (.13, .065, .03), .55); BSI = polos("besi", (.03, .03, .032), .5, .6); TOR = polos("toren", (.62, .22, .04), .45); TOB = polos("torenbiru", (.03, .13, .35), .45); BTN = kabut(foto("betonkasar", "wall.plaster-white", 2.0, (.62, .61, .58), .95, .3), a=90, z=1100, mx=.7); KYU = kabut(foto("kayu_t", "wall.walnut", 1.1, (.78, .74, .68), None, .1), a=90, z=1100, mx=.7); TRV = kabut(travertin("trav_t", (.42, .36, .29), (.68, .61, .52)), a=90, z=1100, mx=.7); BTG = polos("batugelap", (.09, .088, .085), .7); GLS = M["kaca"]; LMP = nyala("lampujalan", (1, .78, .52), 0); KOTA_LAMPU.append(LMP.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"])
LB = [CAT, GT, JD, KP, KYU, BSI, TRV, BTG, BTN, GLS]
class Rakit:
    def __init__(s): s.V, s.F, s.M, s.W = [], [], [], []
    def bx(s, x1, x2, y1, y2, z1, z2, m, w=0.5):
        k = len(s.V); s.V += [(x1, y1, z1), (x2, y1, z1), (x2, y2, z1), (x1, y2, z1), (x1, y1, z2), (x2, y1, z2), (x2, y2, z2), (x1, y2, z2)]; s.F += [tuple(k + q for q in f) for f in FK]; s.M += [m] * 6; s.W += [w] * 6
    def poli(s, v, m, w=0.5): k = len(s.V); s.V += v; s.F.append(tuple(range(k, k + len(v)))); s.M.append(m); s.W.append(w)
    def tabung(s, x, y, z1, z2, r, m, n=20):
        k = len(s.V); a = [2 * math.pi * i / n for i in range(n)]; s.V += [(x + r * math.cos(t), y + r * math.sin(t), z1) for t in a] + [(x + r * math.cos(t), y + r * math.sin(t), z2) for t in a] + [(x, y, z2 + r * .28)]
        for i in range(n): j = (i + 1) % n; s.F += [(k + i, k + j, k + n + j, k + n + i), (k + n + i, k + n + j, k + 2 * n)]; s.M += [m] * 2; s.W += [.5] * 2
    def genteng(s, p0, u, v, L_, T, tepi=None):
        """Bidang atap: p0 pojok bawah, u arah samping, v arah naik. Bergelombang dan berundak seperti genteng asli."""
        p0, u, v = np.array(p0, float), np.array(u, float), np.array(v, float); nn = np.cross(u, v); nn /= np.linalg.norm(nn); kl = max(2, int(L_ / 0.24)); br = max(2, int(T / 0.34)); q = 4; us = np.linspace(0, L_, kl * q + 1); gel = 0.028 * np.abs(np.sin(np.pi * us / (L_ / kl))) ** 0.8
        for r in range(br):
            t1, t2 = r * T / br, min(T, (r + 1.12) * T / br); a = p0 + np.outer(us, u) + v * t1 + np.outer(gel + 0.045, nn); b = p0 + np.outer(us, u) + v * t2 + np.outer(gel + 0.008, nn); c = a - nn * 0.03
            if tepi:  # atap limas: potong menyempit ke atas
                l1, r1 = tepi(t1); l2, r2 = tepi(t2); f1 = np.clip(us, l1, r1)[:, None] * u; f2 = np.clip(us, l2, r2)[:, None] * u; a = p0 + f1 + v * t1 + np.outer(gel + .045, nn); b = p0 + f2 + v * t2 + np.outer(gel + .008, nn); c = a - nn * .03
            k = len(s.V); n = len(us); s.V += [tuple(z) for z in np.concatenate([c, a, b])]; w = rng.random(kl) 
            for i in range(n - 1): s.F += [(k + i, k + i + 1, k + n + i + 1, k + n + i), (k + n + i, k + n + i + 1, k + 2 * n + i + 1, k + 2 * n + i)]; s.M += [1, 1]; s.W += [w[i // q]] * 2
    def jadi(s, n):
        me = bpy.data.meshes.new(n); me.from_pydata(s.V, [], s.F); t = me.attributes.new("blok", "FLOAT", "FACE"); t.data.foreach_set("value", np.array(s.W, np.float32)); [me.materials.append(m) for m in LB]; me.polygons.foreach_set("material_index", np.array(s.M, np.int32)); return me
def bukaan(R_, x1, x2, y, z1, z2, ar, bag, tipis=.05):
    """Bukaan kaca besar dengan kusen hitam tipis, sedikit masuk dari dinding. ar: 0 depan, 1 belakang, 2 kiri, 3 kanan. y = letak bidang dinding."""
    def b(a1, a2, d1, d2, w1, w2, m, wt=.5):
        if ar == 0: R_.bx(a1, a2, y - d2, y - d1, w1, w2, m, wt)
        elif ar == 1: R_.bx(a1, a2, y + d1, y + d2, w1, w2, m, wt)
        elif ar == 2: R_.bx(y - d2, y - d1, a1, a2, w1, w2, m, wt)
        else: R_.bx(y + d1, y + d2, a1, a2, w1, w2, m, wt)
    w0 = rng.random()
    for i in range(bag): u = x1 + (x2 - x1) * i / bag; b(u, u + (x2 - x1) / bag, .0, .012, z1, z2, 2, w0)
    for i in range(bag + 1): u = x1 + (x2 - x1) * i / bag; b(u - tipis / 2, u + tipis / 2, 0, .06, z1, z2, 5)
    for z in (z1, z2 - tipis): b(x1 - tipis / 2, x2 + tipis / 2, 0, .065, z, z + tipis, 5)
    e = .11  # bingkai tebal sewarna dinding memberi bayangan
    b(x1 - e - .03, x1 - .03, 0, .2, z1 - e, z2 + e, 0); b(x2 + .03, x2 + e + .03, 0, .2, z1 - e, z2 + e, 0); b(x1 - .03, x2 + .03, 0, .2, z2, z2 + e, 0); b(x1 - .03, x2 + .03, 0, .2, z1 - e, z1, 0)
def kisi(R_, x1, x2, y, z1, z2, jrk=.14):
    x = x1
    while x < x2: R_.bx(x, x + .05, y - .12, y, z1, z2, 4); x += jrk
def rumah_elit(seed):
    global rng
    lama = rng; rng = np.random.default_rng(100 + seed); R_ = Rakit(); w = rng.uniform(12.2, 14.4); d = rng.uniform(10, 12); a, b = w / 2, d / 2; F0, H = .3, 3.3; c = -1 if seed % 2 else 1; g = seed % 5
    R_.bx(-a - .2, a + .2, -b - .2, b + .2, -.3, F0, 6)
    # lantai bawah: badan utama, dinding batu, garasi
    R_.bx(-a, a, -b + 1.2, b, F0, F0 + H, 0); gx1, gx2 = (a - 5.6, a) if c > 0 else (-a, -a + 5.6); R_.bx(gx1, gx2, -b - 1.0, -b + 1.2, F0, F0 + H - .3, 7 if g in (1, 3) else 0)
    kx1, kx2 = gx1 + .35, gx2 - .35; R_.bx(kx1, kx2, -b - 1.03, -b - 1.0, F0 - .1, F0 + 2.45, 5)
    for i in range(12): z = F0 - .08 + i * .21; R_.bx(kx1 + .04, kx2 - .04, -b - 1.06, -b - 1.03, z, z + .185, 4)
    ex1, ex2 = (-a + .3, gx1 - 2.1) if c > 0 else (gx2 + 2.1, a - .3); bukaan(R_, ex1 + .2, ex2 - .1, -b + 1.2, F0 + .05, F0 + 2.75, 0, 3)
    px = gx1 - 1.5 if c > 0 else gx2 + .5; R_.bx(px, px + 1.05, -b + 1.14, -b + 1.2, F0, F0 + 2.75, 4); R_.bx(px + .9, px + .93, -b + 1.08, -b + 1.14, F0 + .7, F0 + 1.7, 5)
    sx = ex1 - .3 if c > 0 else ex2; R_.bx(sx, sx + .4, -b - .6, b + .1, F0, F0 + H * (2 if g in (0, 3) else 1) + .5, 6)
    # lantai atas menjorok
    z = F0 + H; u1, u2 = (-a + rng.uniform(.4, 2.2), a + rng.uniform(-.2, .7)) if c > 0 else (-a - rng.uniform(-.2, .7), a - rng.uniform(.4, 2.2)); f0 = -b - rng.uniform(-.2, 1.0)
    R_.bx(u1 - .15, u2 + .15, f0 - .15, b + .1, z - .1, z + .18, 0); R_.bx(u1, u2, f0 + 1.3, b, z + .18, z + H, 0)
    m_ = u1 + (u2 - u1) * rng.uniform(.5, .62); q1, q2 = (u1, m_) if c > 0 else (u1 + u2 - m_, u2); r1, r2 = (m_, u2) if c > 0 else (u1, u1 + u2 - m_)
    R_.bx(r1, r2, f0, f0 + 1.3, z + .18, z + H, 0); bukaan(R_, r1 + .6, r2 - .6, f0, z + .55, z + H - .4, 0, 2)
    if g in (0, 2, 4): kisi(R_, r1 + .55, r1 + (r2 - r1) * .5, f0 - .12, z + .4, z + H - .25)
    bukaan(R_, q1 + .35, q2 - .35, f0 + 1.3, z + .22, z + H - .35, 0, 3)
    R_.bx(q1 + .05, q2 - .02, f0 - .02, f0 + .0, z + .25, z + 1.2, 9); R_.bx(q1 + .05, q2 - .02, f0 - .035, f0 + .015, z + 1.2, z + 1.24, 5)
    T_ = z + H
    if g == 4 or g == 1:   # atap limas rendah bergenteng gelap
        X1, X2, Y1, Y2 = u1 - .9, u2 + .9, f0 - .9, b + .9; X, Y = (X2 - X1) / 2, (Y2 - Y1) / 2; cx, cy = (X1 + X2) / 2, (Y1 + Y2) / 2; mm = min(X, Y); hh = mm * .42; T = math.hypot(mm, hh); co, s_ = mm / T, hh / T
        for (p, u, v, L_) in (((X1, Y1, T_ + .16), (1, 0, 0), (0, co, s_), 2 * X), ((X2, Y2, T_ + .16), (-1, 0, 0), (0, -co, s_), 2 * X), ((X2, Y1, T_ + .16), (0, 1, 0), (-co, 0, s_), 2 * Y), ((X1, Y2, T_ + .16), (0, -1, 0), (co, 0, s_), 2 * Y)): R_.genteng(p, u, v, L_, T, lambda t, L_=L_: (min(t * co, L_ / 2), max(L_ - t * co, L_ / 2)))
        R_.bx(X1, X2, Y1, Y2, T_, T_ + .14, 0)
    else:
        R_.bx(u1 - .55, u2 + .55, f0 - .7, b + .4, T_, T_ + .3, 0); R_.bx(u1 - .5, u2 + .5, f0 - .65, b + .35, T_ - .03, T_ - .002, 4); R_.bx(u1 - .57, u2 + .57, f0 - .72, b + .42, T_ + .3, T_ + .35, 5)
        for i in range(3): R_.bx(u1 + 2 + i * 1.75, u1 + 3.65 + i * 1.75, 1, 3.6, T_ + .5, T_ + .54, 5)  # panel surya
    # sisi dan belakang
    for sd, xx in ((2, -a), (3, a)): bukaan(R_, -b + 3, -b + 4.6, xx, F0 + .9, F0 + 2.6, sd, 1); bukaan(R_, b - 4.2, b - 1.4, xx, F0 + .5, F0 + 2.6, sd, 2)
    for sd, xx in ((2, u1), (3, u2)): bukaan(R_, f0 + 2.6, f0 + 4.6, xx, z + .7, z + 2.8, sd, 2); bukaan(R_, b - 3.6, b - 1.6, xx, z + .9, z + 2.7, sd, 1)
    bukaan(R_, -a + 1, a * .1, b, F0 + .1, F0 + 2.75, 1, 4); bukaan(R_, a * .3, a - .8, b, F0 + .8, F0 + 2.6, 1, 2); bukaan(R_, u1 + .8, u1 + 4.6, b, z + .3, z + 2.85, 1, 3); bukaan(R_, u2 - 4.8, u2 - 1, b, z + .7, z + 2.8, 1, 2)
    kisi(R_, u1 + 5.2, u2 - 5.4, b + .12, z + .3, z + 2.95)
    # jalan masuk, jalur setapak, tembok rendah, kotak tanaman
    R_.bx(gx1 + .2, gx2 - .2, -b - 6.6, -b - 1.05, -.1, .03, 8); [R_.bx(px - .1, px + 1.2, -b - 5.6 + i * 1.0, -b - 4.8 + i * 1.0, -.1, .05, 6) for i in range(6)]
    R_.bx(ex1 - .2, ex2 - .2, -b - .55, -b - .4, -.1, .62, 6); lx1, lx2 = (-a - 1.6, px - .4) if c > 0 else (px + 1.6, a + 1.6); R_.bx(lx1, lx2, -b - 6.3, -b - 6.1, -.2, .75, 0 if g % 2 else 6)
    for x in (-a - 1.7, a + 1.6): R_.bx(x, x + .14, -b - 2, b + 5.5, -.2, 2.0, 0)
    me = R_.jadi(f"elit{seed}"); rng = lama; return me, (ex1, ex2, -b, lx1, lx2, a, b)
RM = [rumah_elit(i) for i in range(10)]
PR = pagar("pagar_r", 77, 2.0, .7, .9, M["d_pagar"], 5000)
def pasang(x, y, r, z=-.12):
    k = int(rng.integers(len(RM))); me, (ex1, ex2, fb, lx1, lx2, a, b) = RM[k]; o = obj("rmh", me, (x, y, z), r); cs, sn = math.cos(r), math.sin(r); W2 = lambda u, v: (x + u * cs - v * sn, y + u * sn + v * cs)
    if math.hypot(x, y) < 190:
        n = max(1, int((lx2 - lx1) / 1.95))
        for i in range(n): p = W2(lx1 + (i + .5) * (lx2 - lx1) / n, fb - 5.75); obj("pr", PR, (*p, z), r)
        n = max(1, int((ex2 - ex1 - .4) / 1.95))
        for i in range(n): p = W2(ex1 + .1 + (i + .5) * (ex2 - ex1 - .6) / n, fb - .05); obj("pr", PR, (*p, z), r, (.95, .8, .85))
        p = W2((lx1 + lx2) / 2 + rng.uniform(-1, 1), fb - 3.4); tanam((Z1, Q2, Z3)[int(rng.integers(3))], *p, rng.uniform(.6, .85), z)
JALAN = []; LB_X = 18.2; y = 25.0; baris = []
while y < 430: baris += [(y, 0), (y + 33.5, math.pi)] if False else [(y, math.pi), (y + 34, 0)]; JALAN.append(y + 17); y += 34 + 17
y = -51.0
while y > -330: baris += [(y, math.pi), (y - 17, 0)]; JALAN.append(y + 17 if y == -51 else y + 17); y -= 51
JK = [-44.0, 46.0]
def pusat(q): return min(abs(q - k) for k in JK)
for y, r in baris:
    lim = 75 + abs(y) * 1.1; x = 1 - math.floor(lim / LB_X) * LB_X
    while x <= lim:
        if pusat(x) > 12.5: pasang(x, y, r)
        x += LB_X
for y in (-22.5, -3.5, 12.0 if False else 15.0):
    if y < 10: pasang(-61, y, math.pi / 2); pasang(63, y, -math.pi / 2); pasang(-33.5 - 0, y, -math.pi / 2) if False else None
# jalan lebar, trotoar batu, jalur hijau
AS = tanah_mat("aspaljalan", (.045, .045, .048), (.085, .085, .09)); AS.node_tree.nodes["Bump"].inputs["Distance"].default_value = .004; kabut(AS, a=90, z=1100, mx=.7); GR = kabut(polos("marka", (.7, .7, .68), .7), a=90, z=1100, mx=.7)
def jalan_x(y):
    kotak(-430, 430, y - 4, y + 4, -.13, -.09, AS, 0)
    for s_ in (-1, 1): kotak(-430, 430, y + s_ * 4.1 - .1, y + s_ * 4.1 + .1, -.14, .02, BTN, 0); kotak(-430, 430, y + s_ * 6.6 - .75, y + s_ * 6.6 + .75, -.14, .0, TRV, 0)
def jalan_y(x):
    kotak(x - 4, x + 4, -330, 430, -.132, -.086, AS, 0)
    for s_ in (-1, 1): kotak(x + s_ * 4.1 - .1, x + s_ * 4.1 + .1, -330, 430, -.141, .015, BTN, 0); kotak(x + s_ * 6.6 - .75, x + s_ * 6.6 + .75, -330, 430, -.141, -.004, TRV, 0)
[jalan_x(y) for y in JALAN]; [jalan_y(x) for x in JK]
def lampu_jalan(x, y, s_, sb):
    kotak(x - .05, x + .05, y - .05, y + .05, -.1, 5.6, BSI, .01); dx, dy = (0, -s_) if sb == "x" else (-s_, 0); kotak(min(x, x + dx * 1.3) - .035, max(x, x + dx * 1.3) + .035, min(y, y + dy * 1.3) - .035, max(y, y + dy * 1.3) + .035, 5.54, 5.62, BSI, 0); cx, cy = x + dx * 1.05, y + dy * 1.05; kotak(cx - .16, cx + .16, cy - .16, cy + .16, 5.51, 5.535, LMP, 0)
for y in JALAN:
    if abs(y) > 170: continue
    for i, x in enumerate(np.arange(-150, 152, 9.1)):
        if pusat(x) < 9: continue
        for s_ in (-1, 1):
            if i % 3 == 1: lampu_jalan(x, y + s_ * 5.0, s_, "x")
            else: tanam((Z3, Q1)[int(JALAN.index(y)) % 2], x, y + s_ * 5.0, rng.uniform(.72, .85), -.12)
for x in JK:
    for i, y in enumerate(np.arange(-90, 150, 9.1)):
        if min(abs(y - q) for q in JALAN) < 9: continue
        for s_ in (-1, 1):
            if i % 3 == 1: lampu_jalan(x + s_ * 5.0, y, s_, "y")
            else: tanam(Q1 if i % 2 else Q2, x + s_ * 5.0, y, rng.uniform(.95, 1.1), -.12)
# pohon di sela rumah
n = 0
while n < 130:
    a = rng.uniform(0, 2 * math.pi); d = 60 + 340 * rng.random() ** 1.2; x, y = 1 + d * math.cos(a) * 1.1, d * math.sin(a)
    if (-27 < x < 29 and -32 < y < 15.5) or min([abs(y - q) for q in JALAN] + [abs(x - q) for q in JK]) < 9 or (abs(x) < 34 and -60 < y < 60): continue
    tanam((Z2, Z3, Q1, Q2, Z3)[int(rng.integers(5))], x, y, rng.uniform(.6, 1.05), -.15); n += 1
for x in (-20, -9, 4, 15, 24): tanam((Q1, Q2)[int(abs(x)) % 2], x, 15.4 + rng.uniform(0, 1.2), rng.uniform(.95, 1.25), -.1)
# tembok pembatas vila, sudah ada sejak awal
for q in ((-24.4, 26.4, 13.9, 14.1), (-24.4, -24.2, -31, 14), (26.2, 26.4, -31, 14)): kotak(*q, -.1, 2.35, "putih", .01); kotak(q[0] - .05, q[1] + .05, q[2] - .05, q[3] + .05, 2.35, 2.43, "travl", .008)
# lahan: benang ukur, patok, galian pondasi, batu kecil, tumpukan bahan
PT = polos("patok", (.5, .33, .18), .8); BN = polos("benang", (.9, .9, .88), .6)
PATOK = set()
def garis(x1, y1, x2, y2):
    r = math.atan2(y2 - y1, x2 - x1); L_ = math.hypot(x2 - x1, y2 - y1); o = kotak(-L_ / 2 - .6, L_ / 2 + .6, -.011, .011, .45, .472, BN, 0); o.location.x += (x1 + x2) / 2; o.location.y += (y1 + y2) / 2; o.rotation_euler[2] = r; anim(o, .06, .09, "hilang")
    for x, y in ((x1, y1), (x2, y2)):
        if (x, y) in PATOK: continue
        PATOK.add((x, y)); anim(kotak(x - .035, x + .035, y - .035, y + .035, 0, .62, PT, 0), .06, .09, "hilang")
    zt = .006 + .003 * (abs(math.sin(r)) > .5) + .0004 * len(PATOK); g = kotak(-L_ / 2, L_ / 2, -.35, .35, -.004, zt, "galian", 0); g.location.x += (x1 + x2) / 2; g.location.y += (y1 + y2) / 2; g.rotation_euler[2] = r; anim(g, .1, .12, "hilang")
    for s in (-1, 1):  # tanah galian: banyak bongkah kecil, menumpuk di dekat parit dan menipis ke luar
        for i in range(int(L_ / .035)):
            u = rng.uniform(-L_ / 2 - .3, L_ / 2 + .3); m = abs(rng.normal(0, .19)); tebal = .75 + .45 * math.sin(u * 2.3 + s) * math.sin(u * .9 + 2); px, py = (x1 + x2) / 2 + u * math.cos(r) - s * (.42 + m) * math.sin(r), (y1 + y2) / 2 + u * math.sin(r) + s * (.42 + m) * math.cos(r)
            e = max(.35, 1 - m * 1.7) * rng.uniform(.5, 1.25); o = obj("gundukan", BATU_KECIL[int(rng.integers(3))], (px, py, .1 * tebal * max(0, 1 - m / .45) * rng.uniform(.2, 1) - .02), rng.uniform(0, 6), (e * rng.uniform(1, 1.7), e * rng.uniform(.9, 1.4), e * rng.uniform(.7, 1.3))); o.rotation_euler[0] = rng.uniform(-.7, .7); anim(o, .08, .1, "hilang")
def kerikil(i):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=.09); o = bpy.context.object; v = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get("co", v); v = v.reshape(-1, 3); r2 = np.random.default_rng(i); f = r2.normal(0, 1, (5, 3)) * 22; v *= (1 + .3 * np.sin(v @ f.T + r2.uniform(0, 6, 5)).mean(1) * 2 + .1 * np.sin(v @ f.T * 2.7).mean(1))[:, None]; v[:, 2] *= .7; o.data.vertices.foreach_set("co", v.ravel()); me = o.data; me.materials.append(M["kerikil" if i > 2 else "tanah"]); bpy.data.objects.remove(o); return me
BATU_KECIL = [kerikil(i) for i in range(6)]
for q in ((-13, 1, -6.5, 1), (-13, 9, 12, 9), (-13, 1, -13, 9), (-6.5, -2.2, -6.5, 9), (-1.5, -2.2, -1.5, 9), (-6.5, -2.2, -1.5, -2.2), (-1.5, 0, 12, 0), (12, 0, 12, 9), (KX1, KY1, KX2, KY1), (KX2, KY1, KX2, KY2), (KX2, KY2, KX1, KY2), (KX1, KY2, KX1, KY1)): garis(*q)
for i in range(9000): o = obj("krk", BATU_KECIL[i % 6], (rng.uniform(-23, 25), rng.uniform(-30, 13), -.01), rng.uniform(0, 6), .08 + .5 * rng.random() ** 4); kl = KX1 - .3 < o.location.x < KX2 + .3 and KY1 - .3 < o.location.y < KY2 + .3; anim(o, .455 if kl else .53, .478 if kl else .55, "hilang")
for i in range(5):
    for j in range(4): anim(kotak(17 + i * 1.3, 18.2 + i * 1.3, 8 + (j % 2) * .05, 8.6 + (j % 2) * .05, j * .42, j * .42 + .4, "trav", .01), .3 + .01 * i, .4, "hilang")
for i in range(14): anim(kotak(-21 + (i % 5) * .16, -20.86 + (i % 5) * .16, 2, 6.5, .1 + (i // 5) * .15, .24 + (i // 5) * .15, PT, .004), .4, .5, "hilang")
# rumput liar di lahan kosong, lebih rapat di dekat tembok
LIAR = [rumpun(f"liar{i}", 40 + i, M["d_hias"], 26, 0.3, 0.007, 0.9) for i in range(3)]; n = 0
while n < 420:
    x, y = rng.uniform(-23.8, 25.8), rng.uniform(-30, 13.6); tepi = min(x + 24, 26 - x, 13.8 - y)
    if (-14.5 < x < 13.5 and -4 < y < 10.5) or (-1 < x < 16 and -14.8 < y < -7) or rng.random() > math.exp(-tepi / 1.6) + .05 * (math.sin(x * .7 + 1) * math.sin(y * .5) > .2): continue
    anim(obj("liar", LIAR[n % 3], (x, y, -.01), rng.uniform(0, 6), rng.uniform(.35, 1)), .53, .55, "hilang"); n += 1
