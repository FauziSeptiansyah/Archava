import sys; exec(open("/home/claude/render/vila.py").read()); os.makedirs(R + "diam", exist_ok=True); c.time_limit = 40; c.adaptive_threshold = 0.06; print("@@ siap", flush=True)
D = [("portal", .64, (-6.6, -10.5, 1.7), (-3.9, 2, 3.7), 24), ("duduk", .79, (8.0, 0.9, 1.7), (1.6, 4.8, 1.25), 21), ("makan", .79, (-0.9, 5.75, 1.7), (5.0, 7.3, 1.25), 22), ("teras", .66, (16.2, -7.4, 1.75), (0, -1.6, 2.3), 23), ("kolam", 1.0, (16.4, -15.6, 2.0), (2.5, -5, 1.9), 26),
 ("travertin", .66, (7.6, -5.2, 1.7), (10.4, 0, 2.0), 40), ("kayu", .68, (8.6, -9.5, 2.6), (11.6, -2.8, 5.3), 42), ("perunggu", .64, (-2.7, -6.2, 1.9), (-5.2, -0.9, 3.0), 38), ("tetangga", .93, (-24, -30, 17), (3, 8, 0), 26), ("konstruksi", .40, None, None, None), ("kavling", .02, None, None, None), ("komplek", 1.0, None, None, None)]
A_ = atur; cari = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
for n_, p_, ps, lh, ln in D:
    out = R + f"diam/{n_}.jpg"
    if (cari and n_ not in cari) or (not cari and os.path.exists(out)): continue
    def atur(p, ps=ps, lh=lh, ln=ln):
        A_(p)
        if ps: cam.location = ps; d = Vector(lh) - cam.location; cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler(); cam.data.lens = ln; cam.data.dof.focus_distance = d.length; cam.data.dof.aperture_fstop = 4
    render(p_, 1200, 800, 14, out)
