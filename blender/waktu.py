# Waktu adegan tiap frame. Frame dibagi menurut kecepatan kamera dan ramainya pembangunan,
# supaya jarak antar-frame terasa rata: paling banyak PUTAR derajat atau JALAN meter per frame.
PUTAR, JALAN = 2.7, 0.7
def bagi_waktu():
    P = np.linspace(0, 1, 4001); pos = np.array([spline(1, p) for p in P]); d = np.array([spline(2, p) for p in P]) - pos; d /= np.linalg.norm(d, axis=1)[:, None]
    putar = np.degrees(np.arccos(np.clip((d[1:] * d[:-1]).sum(1), -1, 1))) / np.diff(P); jalan = np.linalg.norm(np.diff(pos, axis=0), axis=1) / np.diff(P)
    m = (P[1:] + P[:-1]) / 2; bangun = np.interp(m, [0, .03, .47, .52, .61, .645, 1], [300, 250, 270, 640, 640, 260, 260])
    w = np.maximum(bangun, np.hypot(putar / PUTAR, jalan / JALAN)); x = np.arange(-160, 161) / 4000; k = np.exp(-(x / .008) ** 2 / 2); w = np.convolve(np.pad(w, 160, mode="edge"), k / k.sum(), "valid")
    kum = np.concatenate([[0], np.cumsum(w * np.diff(P))]); n = int(round(kum[-1])) + 1; return np.interp(np.linspace(0, kum[-1], n), kum, P)
WAKTU = bagi_waktu(); JUMLAH = len(WAKTU)
