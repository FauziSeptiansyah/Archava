K = [ # p, posisi, lihat, lensa(mm)
 (0.00, (-15, -28, 7.6), (1, 0, 6.6), 28), (0.14, (-17, -21, 8), (0, 2, 2.4), 30), (0.30, (-9, -23, 6), (2, 2, 3.2), 30), (0.44, (14, -23, 9), (2, 2, 3.8), 30), (0.56, (17, -21, 4), (1, 1, 3.4), 28), (0.63, (-4, -17, 2.0), (-4, 0, 3.6), 26),
 (0.70, (-4, -5, 1.9), (-3.6, 4, 2.7), 22), (0.75, (-2.9, 0.9, 1.85), (3.0, 4.6, 1.5), 20), (0.81, (-0.9, 1.4, 1.8), (6.5, 5.2, 1.5), 20), (0.86, (6.2, 5.6, 1.8), (2.5, -5, 1.3), 20), (0.91, (6.5, -4.5, 2.2), (4, -13, 0.4), 22), (0.95, (15, -17, 3.6), (4, -3, 2.6), 26), (1.0, (13.5, -31, 12.5), (0.2, 5, 1.6), 27)]
W = [ # p, elevasi matahari (derajat), putaran, kuat langit, lampu, eksposur
 (0.0, 34, 215, 1.0, 0, 0.0), (0.45, 44, 205, 1.0, 0, 0.0), (0.66, 24, 232, 1.0, 0.3, 0.25), (0.71, 21, 234, 1.0, 0.75, 0.85), (0.79, 16, 237, 1.0, 0.9, 1.35), (0.86, 11, 240, 1.0, 0.75, 1.1), (0.91, 6, 243, 1.0, 0.6, 1.2), (1.0, -0.2, 252, 1.0, 0.5, 3.45)]
def hal(t): t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)
def interp(T, p, halus=True):
    i = 0
    while i < len(T) - 2 and p > T[i + 1][0]: i += 1
    a, b = T[i], T[i + 1]; t = max(0, min(1, (p - a[0]) / (b[0] - a[0]))); return i, t, a, b
def spline(kol, p):
    """Hermite kubik dengan jarak waktu tak seragam, supaya gerak kamera mulus."""
    P = np.array([k[0] for k in K]); V = np.array([np.atleast_1d(k[kol]) for k in K], float); D = np.zeros_like(V)
    for i in range(1, len(P) - 1):
        a, b = (V[i] - V[i - 1]) / (P[i] - P[i - 1]), (V[i + 1] - V[i]) / (P[i + 1] - P[i]); h1, h2 = P[i] - P[i - 1], P[i + 1] - P[i]; D[i] = (a * h2 + b * h1) / (h1 + h2)
    i = min(max(np.searchsorted(P, p) - 1, 0), len(P) - 2); h = P[i + 1] - P[i]; t = min(1, max(0, (p - P[i]) / h)); return (2*t**3-3*t**2+1)*V[i] + (t**3-2*t**2+t)*h*D[i] + (-2*t**3+3*t**2)*V[i+1] + (t**3-t**2)*h*D[i+1]
cam = bpy.data.objects.new("kam", bpy.data.cameras.new("kam")); C.objects.link(cam); S.camera = cam; cam.data.clip_end = 3000
WD = bpy.data.worlds.new("dunia"); S.world = WD; WD.use_nodes = True; wn, wl = WD.node_tree.nodes, WD.node_tree.links; SKY = wn.new("ShaderNodeTexSky"); SKY.sky_type = "MULTIPLE_SCATTERING"; SKY.sun_disc = True; SKY.sun_size = math.radians(1.2); BG = wn["Background"]; wl.new(SKY.outputs[0], BG.inputs[0])
S.view_settings.view_transform = "AgX"
def atur(p):
    for o, a, b, cara, h, l0 in ANIM:
        t = max(0.0, min(1.0, (p - a) / (b - a))) if b > a else float(p >= a); e = 1 - (1 - t) ** 3; vis = t > 0
        if cara == "hilang": vis = t < 1
        o.hide_render = o.hide_viewport = not vis
        if cara == "turun": o.location.z = l0.z + (1 - e) * h
        elif cara == "naik": o.scale.z = max(e, 1e-3)
        elif cara == "naikz": o.location.z = -0.07 * (1 - e)
        elif cara == "tumbuh":
            if "s0" not in o: o["s0"] = o.scale.x
            o.scale = (o["s0"] * (0.4 + 0.6 * e),) * 3
    LAHAN.location.z = -0.06 * hal((p - 0.58) / 0.03)
    for o, c in RUMPUT: c.hide_render = o.hide_render
    AIR.location.z = -1.2 + 1.39 * hal((p - 0.57) / 0.05)
    for o in GESER:
        if "x0" not in o: o["x0"] = o.location.x
        o.location.x = o["x0"] - 1.72 * hal((p - 0.79) / 0.05)
    b = hal((p - 0.665) / 0.035)
    for L_, dx in PINTU:
        for o in L_: 
            if "x0" not in o: o["x0"] = o.location.x
            o.location.x = o["x0"] + dx * b
    cam.location = spline(1, p); d = Vector(spline(2, p)) - cam.location; cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler(); cam.data.lens = float(spline(3, p)[0])
    dl = 0.655 < p < 0.885; cam.data.dof.use_dof = True; cam.data.dof.focus_distance = max(2.5, d.length); cam.data.dof.aperture_fstop = 4.0 if dl else 0.5
    i, t, a, c = interp(W, p); q = [a[k] + (c[k] - a[k]) * t for k in range(6)]
    SKY.sun_elevation = math.radians(q[1]); SKY.sun_rotation = math.radians(q[2]); BG.inputs[1].default_value = KL * q[3]; S.view_settings.exposure = EV + q[5]
    for l, w in LAMPU: l.energy = w * q[4] * LP_
    M["lampu"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.6 + 7 * q[4] * LP_; M["api"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 6 * LP_
    k = math.sin(math.radians(max(q[1], 0) + 3)); 
    for g_ in KOTA_LAMPU: g_.default_value = max(0.0, q[4] - 0.25) * 0.9 * LP_
    for e in KABUT: e.inputs[1].default_value = KB * (0.03 + k)
TL = 100.0
KL, EV, LP_, KB = 0.1, 0.0, 1.0, 1.0
try: S.view_settings.look = "AgX - Medium High Contrast"
except Exception as e: print([x.identifier for x in S.view_settings.bl_rna.properties["look"].enum_items])
S.render.engine = "CYCLES"; c = S.cycles; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.03; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.denoising_input_passes = "RGB_ALBEDO_NORMAL"; c.time_limit = TL; c.max_bounces = 9; c.diffuse_bounces = 3; c.glossy_bounces = 5; c.transmission_bounces = 4; c.transparent_max_bounces = 20; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 6; c.blur_glossy = 0.5
S.render.use_persistent_data = True; S.render.threads_mode = "AUTO"
S.render.image_settings.file_format = "JPEG"; S.render.image_settings.quality = 93
def render(p, w, h, spp, out):
    t = time.time(); atur(p); S.render.resolution_x, S.render.resolution_y = w, h; S.render.resolution_percentage = 100; c.samples = spp; S.render.filepath = out; bpy.ops.render.render(write_still=True); print(f"@@ {p:.3f} {time.time()-t:.1f}s", flush=True)
