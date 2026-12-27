# Render frame animasi dan foto. Yang sudah ada di folder hasil dilewati, jadi aman dilanjutkan.
# blender -b --factory-startup -P blender/render.py -- <folder hasil> <lebar> <sampel> <ambang derau> <nama ...>
# Nama berupa nomor frame dari 0, atau nama foto di daftar D (misalnya duduk).
import os, sys
R = os.path.dirname(os.path.abspath(__file__)) + "/"; arg = sys.argv[sys.argv.index("--") + 1:]
exec(open(R + "vila.py").read()); print("@@ adegan siap", flush=True)
exec(open(R + "waktu.py").read())
# foto: nama, waktu adegan, posisi kamera, titik yang dilihat, lensa. Tanpa posisi berarti memakai kamera animasi.
D = [("portal", .64, (-6.6, -10.5, 1.7), (-3.9, 2, 3.7), 24), ("duduk", .79, (8.0, 0.9, 1.7), (1.6, 4.8, 1.25), 21), ("makan", .79, (-0.9, 5.75, 1.7), (5.0, 7.3, 1.25), 22), ("teras", .66, (16.2, -7.4, 1.75), (0, -1.6, 2.3), 23), ("kolam", 1.0, (16.4, -15.6, 2.0), (2.5, -5, 1.9), 26),
 ("travertin", .66, (7.6, -5.2, 1.7), (10.4, 0, 2.0), 40), ("kayu", .68, (8.6, -9.5, 2.6), (11.6, -2.8, 5.3), 42), ("perunggu", .64, (-2.7, -6.2, 1.9), (-5.2, -0.9, 3.0), 38), ("tetangga", .93, (-24, -30, 17), (3, 8, 0), 26), ("konstruksi", .40, None, None, None), ("kavling", .02, None, None, None), ("komplek", 1.0, None, None, None)]
FOTO = {d[0]: d[1:] for d in D}; LEBAR_ = {"portal", "konstruksi", "kavling", "komplek"}  # foto 16:9, sisanya 3:2
hasil, lebar, sampel = os.path.abspath(arg[0]) + "/", int(arg[1]), int(arg[2]); os.makedirs(hasil, exist_ok=True)
c.adaptive_threshold = float(arg[3]); c.time_limit = 0; S.render.image_settings.file_format = "PNG"
atur_animasi = atur
for n in arg[4:]:
    out = hasil + (f"{int(n):04d}" if n.isdigit() else n) + ".png"
    if os.path.exists(out): continue
    atur = atur_animasi
    if n.isdigit() and int(n) >= JUMLAH: sys.exit(f"frame {n} tidak ada, terakhir {JUMLAH - 1}")
    if n.isdigit(): p, w, h = float(WAKTU[int(n)]), lebar, lebar * 9 // 16
    else:
        p, ps, lh, ln = FOTO[n]; w = lebar if n in LEBAR_ else lebar * 15 // 16; h = w * 9 // 16 if n in LEBAR_ else w * 2 // 3
        if ps:
            def atur(p, ps=ps, lh=lh, ln=ln):
                atur_animasi(p); cam.location = ps; d = Vector(lh) - cam.location; cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler(); cam.data.lens = ln; cam.data.dof.focus_distance = d.length; cam.data.dof.aperture_fstop = 4
    render(p, w, h, sampel, hasil + "sementara.png"); os.replace(hasil + "sementara.png", out)
