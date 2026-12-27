import bpy, sys, os, math, time, numpy as np
from mathutils import Vector, Euler
R = os.path.dirname(os.path.abspath(__file__)) + "/"; ASET = R + "aset/"
sys.path.insert(0, R); from tanaman import *
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; C = S.collection; rng = np.random.default_rng(3)

# ---------------------------------------------------------------- bahan
def mat(n):
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; return m, t, t.nodes, t.links, t.nodes["Principled BSDF"]
def nd(N, k, **a):
    x = N.new(k)
    for q, v in a.items():
        if q.startswith("i_"): x.inputs[q[2:].replace("_", " ")].default_value = v
        else: setattr(x, q, v)
    return x
def gambar(p, warna=True):
    i = bpy.data.images.load(ASET + "tex/" + p + ".png", check_existing=True)
    if not warna: i.colorspace_settings.name = "Non-Color"
    return i
def foto(n, tex, uk, tint=(1, 1, 1), kasar=None, bump=0.15, putar=0, kontras=None, metal=0):
    m, t, N, L, b = mat(n); g = nd(N, "ShaderNodeNewGeometry"); mp = nd(N, "ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1 / uk,) * 3; mp.inputs["Rotation"].default_value = putar if isinstance(putar, tuple) else (0, 0, putar)
    L.new(g.outputs["Position"], mp.inputs[0]); q = []
    for k, w in (("c", True), ("r", False)):
        i = nd(N, "ShaderNodeTexImage", image=gambar(f"{tex}_{k}", w), projection="BOX", projection_blend=0.15); L.new(mp.outputs[0], i.inputs[0]); q.append(i)
    x = nd(N, "ShaderNodeMix", data_type="RGBA", blend_type="MULTIPLY"); x.inputs[0].default_value = 1; x.inputs[7].default_value = (*tint, 1); L.new(q[0].outputs[0], x.inputs[6]); o = x.outputs[2]
    L.new(o, b.inputs["Base Color"])
    if kasar is None:
        s = nd(N, "ShaderNodeSeparateColor"); L.new(q[1].outputs[0], s.inputs[0]); L.new(s.outputs[1], b.inputs["Roughness"])
    else: b.inputs["Roughness"].default_value = kasar
    bp = nd(N, "ShaderNodeBump", i_Strength=bump, i_Distance=0.01); L.new(q[0].outputs[0], bp.inputs["Height"]); L.new(bp.outputs[0], b.inputs["Normal"]); b.inputs["Metallic"].default_value = metal
    return m
def polos(n, w, kasar=0.5, metal=0, **k):
    m, t, N, L, b = mat(n); b.inputs["Base Color"].default_value = (*w, 1); b.inputs["Roughness"].default_value = kasar; b.inputs["Metallic"].default_value = metal
    for a, v in k.items(): b.inputs[a.replace("_", " ")].default_value = v
    return m
def travertin(n, a, c, kasar=0.55):
    """Batu travertin: lapisan mendatar halus dengan pori kecil."""
    m, t, N, L, b = mat(n); g = nd(N, "ShaderNodeNewGeometry"); mp = nd(N, "ShaderNodeMapping"); mp.inputs["Scale"].default_value = (0.55, 0.55, 5.5); L.new(g.outputs["Position"], mp.inputs[0])
    n1 = nd(N, "ShaderNodeTexNoise", i_Scale=1.6, i_Detail=8, i_Roughness=0.62, i_Distortion=0.6); L.new(mp.outputs[0], n1.inputs[0])
    n2 = nd(N, "ShaderNodeTexNoise", i_Scale=9, i_Detail=6, i_Roughness=0.7); L.new(mp.outputs[0], n2.inputs[0])
    r = nd(N, "ShaderNodeValToRGB"); r.color_ramp.elements[0].position = 0.32; r.color_ramp.elements[1].position = 0.68; r.color_ramp.elements[0].color = (*a, 1); r.color_ramp.elements[1].color = (*c, 1); L.new(n1.outputs[0], r.inputs[0])
    pr = nd(N, "ShaderNodeValToRGB"); pr.color_ramp.elements[0].position = 0.3; pr.color_ramp.elements[1].position = 0.38; L.new(n2.outputs[0], pr.inputs[0])
    x = nd(N, "ShaderNodeMix", data_type="RGBA", blend_type="MULTIPLY"); x.inputs[0].default_value = 0.35; L.new(r.outputs[0], x.inputs[6]); L.new(pr.outputs[0], x.inputs[7])
    # tiap blok sedikit beda warna
    oi = nd(N, "ShaderNodeAttribute", attribute_name="blok"); hs = nd(N, "ShaderNodeHueSaturation"); mr = nd(N, "ShaderNodeMapRange"); mr.inputs[3].default_value = 0.9; mr.inputs[4].default_value = 1.06; L.new(oi.outputs["Fac"], mr.inputs[0]); L.new(mr.outputs[0], hs.inputs["Value"]); L.new(x.outputs[2], hs.inputs["Color"])
    L.new(hs.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = kasar
    bp = nd(N, "ShaderNodeBump", i_Strength=0.35, i_Distance=0.004); L.new(pr.outputs[0], bp.inputs["Height"]); L.new(bp.outputs[0], b.inputs["Normal"]); return m
def kabut(m, warna=(0.62, 0.72, 0.85), a=60, z=900, mx=0.75):
    """Perspektif udara untuk benda jauh."""
    t = m.node_tree; N, L = t.nodes, t.links; o = next(x for x in N if x.type == "OUTPUT_MATERIAL"); s = o.inputs[0].links[0].from_socket
    c = nd(N, "ShaderNodeCameraData"); r = nd(N, "ShaderNodeMapRange"); r.inputs[1].default_value = a; r.inputs[2].default_value = z; r.inputs[4].default_value = mx; L.new(c.outputs["View Distance"], r.inputs[0])
    e = nd(N, "ShaderNodeEmission"); e.inputs[0].default_value = (*warna, 1); KABUT.append(e); lp = nd(N, "ShaderNodeLightPath"); ml = nd(N, "ShaderNodeMath", operation="MULTIPLY"); L.new(r.outputs[0], ml.inputs[0]); L.new(lp.outputs["Is Camera Ray"], ml.inputs[1])
    x = nd(N, "ShaderNodeMixShader"); L.new(ml.outputs[0], x.inputs[0]); L.new(s, x.inputs[1]); L.new(e.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0]); return m
KABUT = []
def daun_mat(n, a, c, tembus=0.35, kasar=0.42, kab=True):
    m, t, N, L, b = mat(n); at = nd(N, "ShaderNodeAttribute", attribute_name="acak"); r = nd(N, "ShaderNodeValToRGB"); r.color_ramp.elements[0].color = (*a, 1); r.color_ramp.elements[1].color = (*c, 1); L.new(at.outputs["Fac"], r.inputs[0])
    oi = nd(N, "ShaderNodeObjectInfo"); hs = nd(N, "ShaderNodeHueSaturation"); mr = nd(N, "ShaderNodeMapRange"); mr.inputs[3].default_value = 0.78; mr.inputs[4].default_value = 1.2; L.new(oi.outputs["Random"], mr.inputs[0]); L.new(mr.outputs[0], hs.inputs["Value"]); L.new(r.outputs[0], hs.inputs["Color"])
    L.new(hs.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = kasar; b.inputs["Specular IOR Level"].default_value = 0.35
    tr = nd(N, "ShaderNodeBsdfTranslucent"); gm = nd(N, "ShaderNodeMix", data_type="RGBA", blend_type="MULTIPLY"); gm.inputs[0].default_value = 1; gm.inputs[7].default_value = (1.5, 1.6, 0.55, 1); L.new(hs.outputs[0], gm.inputs[6]); L.new(gm.outputs[2], tr.inputs[0])
    x = nd(N, "ShaderNodeMixShader"); x.inputs[0].default_value = tembus; L.new(b.outputs[0], x.inputs[1]); L.new(tr.outputs[0], x.inputs[2]); o = next(q for q in N if q.type == "OUTPUT_MATERIAL"); L.new(x.outputs[0], o.inputs[0])
    return kabut(m) if kab else m
def kaca_mat(nama="kaca", pantul=1.6):
    m, t, N, L, b = mat(nama); N.remove(b); tr = nd(N, "ShaderNodeBsdfTransparent"); tr.inputs[0].default_value = (0.93, 0.96, 0.95, 1); gl = nd(N, "ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = 0.0
    fr = nd(N, "ShaderNodeFresnel")
    # node Fresnel membalik IOR di sisi belakang, jadi dibalik lagi supaya lembar kaca tidak memantul total di sudut miring
    ge = nd(N, "ShaderNodeNewGeometry"); ib = nd(N, "ShaderNodeMath", operation="MULTIPLY_ADD"); ib.inputs[1].default_value = 1 / 1.55 - 1.55; ib.inputs[2].default_value = 1.55; L.new(ge.outputs["Backfacing"], ib.inputs[0]); L.new(ib.outputs[0], fr.inputs["IOR"])
    lp = nd(N, "ShaderNodeLightPath"); su = nd(N, "ShaderNodeMath", operation="SUBTRACT"); su.inputs[0].default_value = 1; L.new(lp.outputs["Is Shadow Ray"], su.inputs[1]); mu = nd(N, "ShaderNodeMath", operation="MULTIPLY"); L.new(fr.outputs[0], mu.inputs[0]); L.new(su.outputs[0], mu.inputs[1]); m2 = nd(N, "ShaderNodeMath", operation="MULTIPLY"); m2.inputs[1].default_value = pantul; m2.use_clamp = True; L.new(mu.outputs[0], m2.inputs[0])
    x = nd(N, "ShaderNodeMixShader"); L.new(m2.outputs[0], x.inputs[0]); L.new(tr.outputs[0], x.inputs[1]); L.new(gl.outputs[0], x.inputs[2]); L.new(x.outputs[0], next(q for q in N if q.type == "OUTPUT_MATERIAL").inputs[0]); return m
def air_mat():
    m, t, N, L, b = mat("air"); N.remove(b); tr = nd(N, "ShaderNodeBsdfTransparent"); tr.inputs[0].default_value = (0.42, 0.8, 0.84, 1); gl = nd(N, "ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = 0.0
    g = nd(N, "ShaderNodeNewGeometry"); n1 = nd(N, "ShaderNodeTexNoise", i_Scale=1.3, i_Detail=4, i_Roughness=0.55, i_Distortion=0.8); L.new(g.outputs["Position"], n1.inputs[0]); bp = nd(N, "ShaderNodeBump", i_Strength=0.22, i_Distance=0.06); L.new(n1.outputs[0], bp.inputs["Height"]); L.new(bp.outputs[0], gl.inputs["Normal"])
    fr = nd(N, "ShaderNodeFresnel", i_IOR=1.33); L.new(bp.outputs[0], fr.inputs["Normal"]); x = nd(N, "ShaderNodeMixShader"); L.new(fr.outputs[0], x.inputs[0]); L.new(tr.outputs[0], x.inputs[1]); L.new(gl.outputs[0], x.inputs[2]); L.new(x.outputs[0], next(q for q in N if q.type == "OUTPUT_MATERIAL").inputs[0]); return m
def nyala(n, w, k):
    m, t, N, L, b = mat(n); b.inputs["Base Color"].default_value = (1, 0.95, 0.88, 1); b.inputs["Emission Color"].default_value = (*w, 1); b.inputs["Emission Strength"].default_value = k; return m

def tanah_mat(n, a, c):
    m, t, N, L, b = mat(n); g = nd(N, "ShaderNodeNewGeometry"); n1 = nd(N, "ShaderNodeTexNoise", i_Scale=0.35, i_Detail=12, i_Roughness=0.68); n2 = nd(N, "ShaderNodeTexNoise", i_Scale=7, i_Detail=10, i_Roughness=0.75); L.new(g.outputs["Position"], n1.inputs[0]); L.new(g.outputs["Position"], n2.inputs[0])
    x = nd(N, "ShaderNodeMath", operation="MULTIPLY_ADD"); x.inputs[1].default_value = 0.55; L.new(n1.outputs[0], x.inputs[0]); q = nd(N, "ShaderNodeMath", operation="MULTIPLY"); q.inputs[1].default_value = 0.45; L.new(n2.outputs[0], q.inputs[0]); L.new(q.outputs[0], x.inputs[2])
    # butiran halus supaya permukaan tidak polos dari dekat
    hl = nd(N, "ShaderNodeTexNoise", i_Scale=38, i_Detail=6, i_Roughness=0.8); L.new(g.outputs["Position"], hl.inputs[0]); hk = nd(N, "ShaderNodeMath", operation="MULTIPLY_ADD"); hk.inputs[1].default_value = 0.3; hk.inputs[2].default_value = -0.15; L.new(hl.outputs[0], hk.inputs[0]); xx = nd(N, "ShaderNodeMath", operation="ADD"); L.new(x.outputs[0], xx.inputs[0]); L.new(hk.outputs[0], xx.inputs[1]); x = xx
    r = nd(N, "ShaderNodeValToRGB"); r.color_ramp.elements[0].position = 0.36; r.color_ramp.elements[1].position = 0.64; r.color_ramp.elements[0].color = (*a, 1); r.color_ramp.elements[1].color = (*c, 1); L.new(x.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 1
    bp = nd(N, "ShaderNodeBump", i_Strength=0.9, i_Distance=0.09); L.new(x.outputs[0], bp.inputs["Height"]); L.new(bp.outputs[0], b.inputs["Normal"]); return m
def kain_mat(n, w):
    m, t, N, L, b = mat(n); g = nd(N, "ShaderNodeNewGeometry"); a = nd(N, "ShaderNodeTexNoise", i_Scale=90, i_Detail=4, i_Roughness=0.7); c_ = nd(N, "ShaderNodeTexNoise", i_Scale=5, i_Detail=4); L.new(g.outputs["Position"], a.inputs[0]); L.new(g.outputs["Position"], c_.inputs[0]); x = nd(N, "ShaderNodeMath", operation="ADD"); L.new(a.outputs[0], x.inputs[0]); L.new(c_.outputs[0], x.inputs[1]); r = nd(N, "ShaderNodeMapRange"); r.inputs[1].default_value = 0.6; r.inputs[2].default_value = 1.4; r.inputs[3].default_value = 0.72; r.inputs[4].default_value = 1.15; L.new(x.outputs[0], r.inputs[0]); s_ = nd(N, "ShaderNodeVectorMath", operation="SCALE"); s_.inputs[0].default_value = w; L.new(r.outputs[0], s_.inputs[3]); L.new(s_.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 1; b.inputs["Sheen Weight"].default_value = 0.4; bp = nd(N, "ShaderNodeBump", i_Strength=0.7, i_Distance=0.006); L.new(a.outputs[0], bp.inputs["Height"]); L.new(bp.outputs[0], b.inputs["Normal"]); return m
M = dict(
    trav=travertin("trav", (0.50, 0.42, 0.33), (0.74, 0.67, 0.57)), travl=travertin("travl", (0.52, 0.46, 0.38), (0.72, 0.66, 0.58), 0.4),
    putih=foto("putih", "wall.plaster-white", 5.5, (1.55, 1.5, 1.42), 0.85, 0.05), beton=foto("beton", "wall.concrete", 2.4, (0.9, 0.9, 0.88), None, 0.12),
    kayu=foto("kayu", "wall.walnut", 1.1, (0.72, 0.70, 0.66), None, 0.1), oak=foto("oak", "wall.oak", 1.2, (1.12, 1.14, 1.12), None, 0.1), lantaikayu=foto("lk", "floor.oak", 2.0, (1.0, 0.86, 0.7), 0.42, 0.08),
    hitam=polos("hitam", (0.022, 0.02, 0.018), 0.38, 0.75), perunggu=polos("perunggu", (0.16, 0.095, 0.05), 0.36, 0.9), kaca=kaca_mat(), kacatangga=kaca_mat("kacatangga", 0.35), air=air_mat(), mosaik=foto("mosaik", "floor.stone", 0.9, (0.30, 0.62, 0.68), 0.35, 0.1),
    tanah=tanah_mat("tanah", (0.085, 0.052, 0.032), (0.235, 0.155, 0.10)), galian=tanah_mat("galian", (0.05, 0.028, 0.016), (0.10, 0.058, 0.034)), linen=polos("linen", (0.74, 0.69, 0.61), 0.95), boucle=kain_mat("boucle", (0.66, 0.60, 0.52)), karpet=foto("karpet", "floor.carpet-wool", 0.8, (0.95, 0.9, 0.82), 0.95, 0.6),
    lampu=nyala("lampu", (1, 0.72, 0.42), 1), marmer=polos("marmer", (0.72, 0.7, 0.67), 0.18), api=nyala("api", (1, 0.38, 0.08), 1), kerikil=polos("kerikil", (0.17, 0.125, 0.09), 0.95), putihcat=polos("cat", (0.8, 0.77, 0.72), 0.7),
    kulit=foto("kulit", "wall.plaster-white", 0.5, (0.42, 0.36, 0.29), 0.95, 1.0), batangpalem=foto("bp", "wall.plaster-white", 0.6, (0.62, 0.55, 0.45), 0.95, 1.0), aspal=tanah_mat("aspal", (0.035, 0.07, 0.014), (0.085, 0.14, 0.032)),
)
M["d_zaitun"] = daun_mat("d1", (0.075, 0.105, 0.04), (0.19, 0.23, 0.11), 0.4); M["d_rindang"] = daun_mat("d2", (0.04, 0.09, 0.016), (0.13, 0.2, 0.045), 0.45); M["d_palem"] = daun_mat("d3", (0.04, 0.085, 0.016), (0.13, 0.17, 0.045), 0.25, 0.35); M["d_pagar"] = daun_mat("d4", (0.028, 0.07, 0.014), (0.085, 0.15, 0.03)); M["d_rumput"] = daun_mat("d5", (0.045, 0.095, 0.014), (0.115, 0.17, 0.035), 0.4, 0.5); M["d_hias"] = daun_mat("d6", (0.09, 0.12, 0.04), (0.27, 0.25, 0.11), 0.3, 0.5)
kabut(M["aspal"], a=150, z=900, mx=0.965); 

# -------------------------------------------------------------- geometri
ANIM = []
def anim(o, a, b, cara="turun", h=2.5): ANIM.append((o, a, b, cara, h, o.location.copy())); return o
def obj(n, me, loc=(0, 0, 0), rz=0, s=1):
    o = bpy.data.objects.new(n, me); o.location = loc; o.rotation_euler[2] = rz; o.scale = (s,) * 3 if np.isscalar(s) else s; C.objects.link(o); return o
FK = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
def kotak(x1, x2, y1, y2, z1, z2, m, bev=0.006, n="k", seg=2):
    v = [(x1, y1, 0), (x2, y1, 0), (x2, y2, 0), (x1, y2, 0), (x1, y1, z2 - z1), (x2, y1, z2 - z1), (x2, y2, z2 - z1), (x1, y2, z2 - z1)]
    c = ((x1 + x2) / 2, (y1 + y2) / 2, z1); me = bpy.data.meshes.new(n); me.from_pydata([(a - c[0], b - c[1], d) for a, b, d in v], [], FK); me.materials.append(M[m] if isinstance(m, str) else m); o = obj(n, me, c)
    if bev: b = o.modifiers.new("b", "BEVEL"); b.width = bev; b.segments = seg; b.limit_method = "NONE"; me.polygons.foreach_set("use_smooth", np.ones(6, bool)); w = o.modifiers.new("w", "WEIGHTED_NORMAL")
    return o
def dinding_batu(x1, x2, y1, y2, z1, z2, a, b, m="trav", h=0.6, p=1.2):
    """Pasangan batu lapis demi lapis; tiap lapis satu objek supaya bisa dianimasikan."""
    n = max(1, round((z2 - z1) / h)); h = (z2 - z1) / n; sx = (x2 - x1) >= (y2 - y1); A, B = (x1, x2) if sx else (y1, y2)
    for i in range(n):
        V, F, W = [], [], []; s = A - (p / 2 if i % 2 else 0); g = 0.003; e = 0.004
        while s < B - 1e-4:
            u1, u2 = max(s, A), min(s + p, B); s += p
            if u2 - u1 < 0.02: continue
            q = [u1 + (g if u1 > A else 0), u2 - (g if u2 < B else 0)]; X = q if sx else [x1, x2]; Y = [y1, y2] if sx else q; Z = [0 if i == 0 else g, h - g]
            k = len(V); r = []  # balok dengan tepi miring kecil
            for zz, ins in ((Z[0], e), (Z[0] + e, 0), (Z[1] - e, 0), (Z[1], e)): r += [(X[0] + ins, Y[0] + ins, zz), (X[1] - ins, Y[0] + ins, zz), (X[1] - ins, Y[1] - ins, zz), (X[0] + ins, Y[1] - ins, zz)]
            V += r; F.append((k, k + 3, k + 2, k + 1)); F.append((k + 12, k + 13, k + 14, k + 15))
            for l in range(3):
                for j in range(4): F.append((k + l * 4 + j, k + l * 4 + (j + 1) % 4, k + l * 4 + 4 + (j + 1) % 4, k + l * 4 + 4 + j))
            W += [rng.random()] * 14
        me = bpy.data.meshes.new("batu"); me.from_pydata(V, [], F); t = me.attributes.new("blok", "FLOAT", "FACE"); t.data.foreach_set("value", np.array(W, np.float32)); me.materials.append(M[m])
        o = obj("batu", me, (0, 0, z1 + i * h)); d = (b - a) / (n + 1.5); anim(o, a + i * d, a + (i + 2.5) * d, "turun", 1.2)
def bingkai(x1, x2, y, z1, z2, bag=1, a=0, b=0, m="hitam", tb=0.055, dl=0.12, sumbu="x", kaca=True):
    """Kusen tipis dan kaca. sumbu='y' berarti bidangnya menghadap samping."""
    L_ = []
    def k(u1, u2, w1, w2, mt, d=dl, be=0.004): 
        o = kotak(u1, u2, y - d / 2, y + d / 2, w1, w2, mt, be) if sumbu == "x" else kotak(y - d / 2, y + d / 2, u1, u2, w1, w2, mt, be); L_.append(o); return o
    k(x1, x2, z1, z1 + tb, m); k(x1, x2, z2 - tb, z2, m); w = (x2 - x1) / bag
    for i in range(bag + 1): u = x1 + i * w; k(max(x1, u - tb / 2), min(x2, u + tb / 2), z1 + tb, z2 - tb, m)
    if kaca:
        for i in range(bag): k(x1 + i * w + tb / 2, x1 + (i + 1) * w - tb / 2, z1 + tb, z2 - tb, "kaca", 0.004, 0)
    if b: [anim(o, a, b, "naik") for o in L_]
    return L_
LAMPU = []
def cahaya(loc, uk, w, warna=(1, 0.80, 0.60), rot=(0, 0, 0), jenis="AREA"):
    l = bpy.data.lights.new("l", jenis); l.energy = w; l.color = warna
    if jenis == "AREA": l.shape = "RECTANGLE"; l.size, l.size_y = uk
    else: l.shadow_soft_size = uk
    o = bpy.data.objects.new("l", l); o.location = loc; o.rotation_euler = rot; o.visible_camera = False; o.visible_glossy = False; C.objects.link(o); LAMPU.append((l, w)); return o
GLB = {}
MODEL = {"chair.arm-modern": "modern_arm_chair_01", "chair.dining": "dining_chair_02", "table.side-low": "side_table_01", "decor.vase-ceramic": "ceramic_vase_01", "plant.floor-tall": "potted_plant_01", "plant.floor-02": "potted_plant_02", "outdoor.table-set": "outdoor_table_chair_set_01"}
def benda(n, loc, rz=0, s=1.0, a=0.55, b=0.56):
    if n not in GLB:
        sb = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=ASET + f"model/{MODEL[n]}/{MODEL[n]}.gltf"); baru = [o for o in bpy.data.objects if o not in sb]; GLB[n] = [(o.data, o.matrix_world.copy()) for o in baru if o.type == "MESH"]
        for o in baru: bpy.data.objects.remove(o)
    e = bpy.data.objects.new(n, None); C.objects.link(e); e.location = loc; e.rotation_euler[2] = rz; e.scale = (s,) * 3
    for me, mw in GLB[n]: o = bpy.data.objects.new(n, me); C.objects.link(o); o.parent = e; o.matrix_local = mw; anim(o, a, b, "muncul")
    return e
exec(open(R + "rumah.py").read())
exec(open(R + "kamera.py").read())
