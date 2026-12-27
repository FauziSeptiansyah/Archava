# Render rangkaian frame, dari jarang ke rapat. Frame yang sudah ada dilewati, jadi aman dilanjutkan.
import sys; exec(open("/home/claude/render/vila.py").read()); os.makedirs(R + "seri", exist_ok=True)
N_ = 121; W_, H_ = 1280, 720; c.time_limit = 62; c.adaptive_threshold = 0.05
# waktu scroll -> waktu adegan: lebih banyak frame saat kaca, teras, dan taman muncul
WS = np.array([0, .05, .40, .46, .64, .72, .90, 1.0]); WP = np.array([0, .03, .47, .52, .615, .70, .91, 1.0])
def lengkung(s):
    h = np.diff(WS); m = np.diff(WP) / h; d = np.zeros(len(WS)); d[0], d[-1] = m[0], m[-1]
    for i in range(1, len(WS) - 1): d[i] = 2 / (1 / m[i - 1] + 1 / m[i])
    i = min(max(np.searchsorted(WS, s) - 1, 0), len(h) - 1); t = (s - WS[i]) / h[i]
    return float((2*t**3-3*t**2+1)*WP[i] + (t**3-2*t**2+t)*h[i]*d[i] + (-2*t**3+3*t**2)*WP[i+1] + (t**3-t**2)*h[i]*d[i+1])
urut, ada = [], set()
BATAS = int(sys.argv[-1]) if sys.argv[-1].isdigit() else 1
for lg in [q for q in (40, 8, 4, 2, 1) if q >= BATAS]:
    for i in range(0, N_, lg):
        if i not in ada: ada.add(i); urut.append(i)
print("@@ siap", flush=True)
for i in urut:
    out = R + f"seri/{i:04d}.jpg"
    if os.path.exists(out): continue
    render(lengkung(i / (N_ - 1)), W_, H_, 16, R + "seri/tmp.jpg"); os.replace(R + "seri/tmp.jpg", out); print(f"@@ f{i}", flush=True)
