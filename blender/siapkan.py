# Mengunduh perabot dan tekstur Poly Haven (CC0) ke blender/aset. Butuh Python 3 dan Pillow.
# Warna rata-rata tekstur disamakan dengan render pertama, supaya tampilan rumahnya tidak berubah.
import json, os, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageFilter

A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "aset")
MODEL = ["modern_arm_chair_01", "dining_chair_02", "side_table_01", "ceramic_vase_01", "potted_plant_01", "potted_plant_02", "outdoor_table_chair_set_01"]
TEKSTUR = {  # nama di skrip: (aset, warna rata-rata linear, putar 90 derajat, haluskan)
    "wall.plaster-white": ("white_plaster_02", (.375, .345, .30), False, 0),
    "wall.concrete": ("white_plaster_02", (.42, .37, .31), False, 4),
    "wall.walnut": ("american_walnut_veneer", (.27, .145, .072), True, 0),
    "wall.oak": ("oak_veneer_01", (.27, .175, .10), False, 0),
    "floor.oak": ("wood_floor", (.42, .28, .17), False, 0),
    "floor.stone": ("marble_mosaic_tiles", (.36, .33, .27), False, 0),
    "floor.carpet-wool": ("dirty_carpet", (.40, .36, .31), False, 0),
}

def baca(u):
    for sisa in (2, 1, 0):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "asset-fetch/1.0"}), timeout=60).read()
        except OSError:
            if not sisa: raise

def simpan(u, p):
    p = os.path.realpath(p)
    if not p.startswith(os.path.realpath(A) + os.sep): raise ValueError(p)
    if os.path.exists(p): return
    os.makedirs(os.path.dirname(p), exist_ok=True); isi = baca(u)
    with open(p, "wb") as f: f.write(isi)

tugas = []
for m in MODEL:
    g = json.loads(baca(f"https://api.polyhaven.com/files/{m}"))["gltf"]["2k"]["gltf"]
    tugas.append((g["url"], f"{A}/model/{m}/{m}.gltf")); tugas += [(v["url"], f"{A}/model/{m}/{k}") for k, v in g["include"].items()]
for t in sorted({v[0] for v in TEKSTUR.values()}):
    g = json.loads(baca(f"https://api.polyhaven.com/files/{t}"))
    tugas += [(g[k]["2k"]["jpg"]["url"], f"{A}/asal/{t}_{n}.jpg") for k, n in (("Diffuse", "c"), ("Rough", "r"))]
with ThreadPoolExecutor(8) as x: list(x.map(lambda a: simpan(*a), tugas))

os.makedirs(f"{A}/tex", exist_ok=True)
for n, (s, warna, putar, halus) in TEKSTUR.items():
    for j in "cr":
        im = Image.open(f"{A}/asal/{s}_{j}.jpg").convert("RGB")
        if putar: im = im.transpose(Image.Transpose.ROTATE_90)
        if halus: im = im.filter(ImageFilter.GaussianBlur(halus))
        if j == "c":
            h, lut = im.histogram(), []
            for q in range(3):
                k = h[q * 256:q * 256 + 256]; rata = sum(c * (i / 255) ** 2.2 for i, c in enumerate(k)) / sum(k)
                lut += [round(255 * min(1, (i / 255) ** 2.2 * warna[q] / rata) ** (1 / 2.2)) for i in range(256)]
            im = im.point(lut)
        im.save(f"{A}/tex/{n}_{j}.png", compress_level=1)
print(len(tugas), "berkas siap")
