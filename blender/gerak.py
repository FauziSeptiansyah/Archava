# Menghitung peta gerak antar-frame, dipakai situs untuk membuat gambar di sela dua frame.
# Pakai: python blender/gerak.py [folder frame]      (bawaan public/frame, hasil di <folder>/gerak dan <folder>/kecil/gerak)
#        python blender/gerak.py --uji <folder> <nomor frame ...>      menyimpan contoh gambar tengah, tanpa menulis peta
# Butuh: pip install numpy opencv-python-headless torch torchvision
#
# Tiap petak menyimpan geseran piksel (x di R, y di G) dari frame i ke frame berikutnya, dilihat dari waktu tengah.
# Nilai = (kanal - 128) / 127 * skala, dalam pecahan lebar dan tinggi gambar. Skala tiap petak ada di gerak.json.
import json, os, shutil, sys, time
from multiprocessing import get_context
import cv2, numpy as np, torch
from torchvision.models.optical_flow import raft_large, Raft_Large_Weights

W, H = 512, 288                # ukuran hitung, kelipatan 8
PW, PH = 240, 135              # ukuran petak
KOLOM, BARIS = 4, 4            # petak per lembar
ULANG = 10
net = raft_large(weights=Raft_Large_Weights.DEFAULT).eval()
XY = np.stack(np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32)), -1)

def geser(g, m): return cv2.remap(g, m[..., 0], m[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
def kabur(q, s): return cv2.GaussianBlur(q, (0, 0), s)

def baca(folder, i):
    g = cv2.imread(f"{folder}/{i:04d}.webp")
    if g is None: raise SystemExit(f"Frame {i} tidak terbaca")
    return cv2.resize(g, (W, H), interpolation=cv2.INTER_AREA)

def arus(a, b):
    """Gerak maju (a ke b) dan mundur (b ke a), dalam piksel ukuran hitung."""
    t = [torch.from_numpy(cv2.cvtColor(g, cv2.COLOR_BGR2RGB)).permute(2, 0, 1).float() / 127.5 - 1 for g in (a, b)]
    with torch.inference_mode(): r = net(torch.stack(t), torch.stack(t[::-1]), num_flow_updates=ULANG)[-1]
    return [x.permute(1, 2, 0).numpy().copy() for x in r]

def sambung(f, g): return f + geser(g, XY + f)

def tengah(a, b, maju, mundur):
    """Gerak dilihat dari waktu tengah. Area yang tidak cocok (tertutup, pantulan) memakai gerak rata di sekitarnya."""
    jum, bobot = np.zeros((H, W, 2), np.float32), np.zeros((H, W), np.float32)
    for fl, bl, s in ((maju, mundur, 1), (mundur, maju, -1)):
        e = np.linalg.norm(fl + geser(bl, XY + fl), axis=-1); w = np.exp(-(e / 1.5) ** 2) + 1e-4
        p = np.rint(XY + fl / 2).astype(int); ok = (p[..., 0] >= 0) & (p[..., 0] < W) & (p[..., 1] >= 0) & (p[..., 1] < H)
        x, y = p[..., 0][ok], p[..., 1][ok]
        np.add.at(bobot, (y, x), w[ok]); np.add.at(jum, (y, x), (s * fl[ok]) * w[ok][:, None])
    def rata(j, w, tingkat):
        n = sum(k * kabur(j, s) for s, k in tingkat); d = sum(k * kabur(w, s) for s, k in tingkat)
        return n / np.maximum(d, 1e-20)[..., None]
    m = rata(jum, bobot, ((1, 1), (6, 1e-3), (40, 1e-7)))
    beda = np.abs(geser(a, XY - m / 2).astype(np.float32) - geser(b, XY + m / 2)).mean(-1)
    yakin = np.exp(-(kabur(beda, 3) / 22) ** 2)
    halus = rata(m * yakin[..., None], yakin, ((22, 1), (70, 1e-3)))
    k = kabur(yakin, 3)[..., None]
    return m * k + halus * (1 - k)

def simpan(petak, folder):
    shutil.rmtree(folder, ignore_errors=True); os.makedirs(folder)
    skala, per = [], KOLOM * BARIS
    for n in range(0, len(petak), per):
        lembar = np.full((BARIS * PH, KOLOM * PW, 3), 128, np.uint8)
        for j, m in enumerate(petak[n:n + per]):
            s = max(float(np.abs(m).max()), 1e-4); skala.append(round(s, 5)); y, x = j // KOLOM * PH, j % KOLOM * PW
            q = np.rint(m / skala[-1] * 127 + 128).clip(0, 255).astype(np.uint8)
            lembar[y:y + PH, x:x + PW, 2], lembar[y:y + PH, x:x + PW, 1] = q[..., 0], q[..., 1]
        cv2.imwrite(f"{folder}/{n // per:02d}.webp", lembar, [cv2.IMWRITE_WEBP_QUALITY, 101])  # di atas 100 berarti tanpa susut
    json.dump({"kolom": KOLOM, "baris": BARIS, "skala": skala}, open(f"{folder}/gerak.json", "w"), separators=(",", ":"))
    print(folder, len(petak), "petak", round(sum(os.path.getsize(f"{folder}/{f}") for f in os.listdir(folder)) / 1e6, 1), "MB")

def petakkan(m): return cv2.resize(m / np.float32([W, H]), (PW, PH), interpolation=cv2.INTER_AREA)

def sepasang(tugas):
    """Petak i ke i+1 dan i+1 ke i+2 untuk frame penuh, serta i ke i+2 untuk HP yang hanya memuat frame genap."""
    folder, i, jumlah = tugas
    a, b = baca(folder, i), baca(folder, i + 1); f, r = arus(a, b); penuh = [petakkan(tengah(a, b, f, r))]
    if i + 2 >= jumlah: return penuh, []
    c = baca(folder, i + 2); g, s = arus(b, c); penuh.append(petakkan(tengah(b, c, g, s)))
    return penuh, [petakkan(tengah(a, c, sambung(f, g), sambung(s, r)))]

def uji(folder, nomor):
    for i in nomor:
        t = time.time(); a, b = baca(folder, i), baca(folder, i + 1); m = petakkan(tengah(a, b, *arus(a, b))); t = time.time() - t
        A, B = [cv2.imread(f"{folder}/{k:04d}.webp") for k in (i, i + 1)]; h, w = A.shape[:2]
        M = cv2.resize(m, (w, h)) * np.float32([w, h]); X = np.stack(np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32)), -1)
        P, Q = geser(A, X - M / 2), geser(B, X + M / 2)
        cv2.imwrite(f"{i:04d}-tengah.jpg", cv2.addWeighted(P, .5, Q, .5, 0))
        print(i, f"{t:.1f}s, geseran terbesar {np.linalg.norm(M, axis=-1).max():.0f}px, selisih {np.abs(A.astype(int) - B).mean():.1f} jadi {np.abs(P.astype(int) - Q).mean():.1f}", flush=True)

if __name__ == "__main__":
    if sys.argv[1:2] == ["--uji"]: uji(sys.argv[2], map(int, sys.argv[3:])); raise SystemExit
    folder = sys.argv[1] if len(sys.argv) > 1 else "public/frame"
    jumlah = len([f for f in os.listdir(folder) if f[:-5].isdigit()])
    penuh, kecil, mulai = [], [], time.time()
    tugas = [(folder, i, jumlah) for i in range(0, jumlah - 1, 2)]
    with get_context("spawn").Pool(max(1, (os.cpu_count() or 2) // 2), torch.set_num_threads, (1,)) as kolam:
        for n, (p, k) in enumerate(kolam.imap(sepasang, tugas), 1):
            penuh += p; kecil += k
            if n % 20 == 0: print(f"{n}/{len(tugas)}, {time.time() - mulai:.0f} detik", flush=True)
    simpan(penuh, f"{folder}/gerak"); simpan(kecil, f"{folder}/kecil/gerak")
