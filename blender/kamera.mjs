// Salinan jalur kamera dari kamera.py dan render.py, supaya frame bisa diolah tanpa Blender.
const K = [
  [0.00, [-15, -28, 7.6], [1, 0, 6.6], 28], [0.14, [-17, -21, 8], [0, 2, 2.4], 30], [0.30, [-9, -23, 6], [2, 2, 3.2], 30], [0.44, [14, -23, 9], [2, 2, 3.8], 30],
  [0.56, [17, -21, 4], [1, 1, 3.4], 28], [0.63, [-4, -17, 2.0], [-4, 0, 3.6], 26], [0.70, [-4, -5, 1.9], [-3.6, 4, 2.7], 22], [0.75, [-2.9, 0.9, 1.85], [3.0, 4.6, 1.5], 20],
  [0.81, [-0.9, 1.4, 1.8], [6.5, 5.2, 1.5], 20], [0.86, [6.2, 5.6, 1.8], [2.5, -5, 1.3], 20], [0.91, [6.5, -4.5, 2.2], [4, -13, 0.4], 22], [0.95, [15, -17, 3.6], [4, -3, 2.6], 26], [1.0, [13.5, -31, 12.5], [0.2, 5, 1.6], 27],
];
const WS = [0, .05, .40, .46, .64, .72, .90, 1.0], WP = [0, .03, .47, .52, .615, .70, .91, 1.0];

const ruas = (P, p) => { let i = 0; while (i < P.length - 2 && p > P[i + 1]) i++; return i; };
const hermite = (t, h, a, b, da, db) => (2 * t ** 3 - 3 * t ** 2 + 1) * a + (t ** 3 - 2 * t ** 2 + t) * h * da + (-2 * t ** 3 + 3 * t ** 2) * b + (t ** 3 - t ** 2) * h * db;

/** Posisi scroll (0-1) menjadi waktu adegan. */
export function waktu(s) {
  const n = WS.length, h = [], m = [];
  for (let i = 0; i < n - 1; i++) { h[i] = WS[i + 1] - WS[i]; m[i] = (WP[i + 1] - WP[i]) / h[i]; }
  const d = WS.map((_, i) => (i === 0 ? m[0] : i === n - 1 ? m[n - 2] : 2 / (1 / m[i - 1] + 1 / m[i])));
  const i = ruas(WS, s);
  return hermite((s - WS[i]) / h[i], h[i], WP[i], WP[i + 1], d[i], d[i + 1]);
}
function spline(ambil, p) {
  const P = K.map((k) => k[0]), V = K.map(ambil), n = P.length;
  const D = V.map((v, i) => {
    if (i === 0 || i === n - 1) return 0;
    const h1 = P[i] - P[i - 1], h2 = P[i + 1] - P[i];
    return (((v - V[i - 1]) / h1) * h2 + ((V[i + 1] - v) / h2) * h1) / (h1 + h2);
  });
  const i = ruas(P, p), h = P[i + 1] - P[i];
  return hermite(Math.min(1, Math.max(0, (p - P[i]) / h)), h, V[i], V[i + 1], D[i], D[i + 1]);
}
const satuan = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
const silang = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Posisi, arah depan/kanan/atas, dan panjang fokus (relatif lebar gambar) pada waktu adegan p. */
export function kamera(p) {
  const pos = [0, 1, 2].map((k) => spline((q) => q[1][k], p)), lihat = [0, 1, 2].map((k) => spline((q) => q[2][k], p));
  const depan = satuan(lihat.map((x, k) => x - pos[k])), kanan = satuan(silang(depan, [0, 0, 1]));
  return { pos, depan, kanan, atas: silang(kanan, depan), fokus: spline((q) => q[3], p) / 36 };
}
