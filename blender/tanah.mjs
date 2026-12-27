// Menempelkan tekstur tanah detail ke frame yang sudah dirender, tanpa membuka Blender.
// Pakai: node blender/tanah.mjs <folder frame asli> <folder hasil> [nomor frame ...]
// Selalu mulai dari frame asli (commit pertama), jangan dari hasil skrip ini.
import { Worker, isMainThread, workerData, parentPort } from "node:worker_threads";
import { mkdirSync } from "node:fs";
import sharp from "sharp";
import { kamera, waktu } from "./kamera.mjs";

const W = 1920, H = 1080, JUMLAH = 121, AKHIR = 68; // setelah frame 68 tanah sudah tertutup taman
const X0 = -24.2, X1 = 26.2, Y0 = -31, Y1 = 13.9, T = 0.0125; // batas kavling dan ukuran texel (m)
const NX = Math.ceil((X1 - X0) / T), NY = Math.ceil((Y1 - Y0) / T), TINGKAT = 5;
const EL = (39 * Math.PI) / 180, MX = -0.574, MY = -0.819; // arah matahari
const GALIAN = [[-13, 1, -6.5, 1], [-13, 9, 12, 9], [-13, 1, -13, 9], [-6.5, -2.2, -6.5, 9], [-1.5, -2.2, -1.5, 9], [-6.5, -2.2, -1.5, -2.2], [-1.5, 0, 12, 0], [12, 0, 12, 9], [0.5, -13.2, 14.5, -13.2], [14.5, -13.2, 14.5, -8.4], [14.5, -8.4, 0.5, -8.4], [0.5, -8.4, 0.5, -13.2]];

const jepit = (v, a, b) => (v < a ? a : v > b ? b : v);
const halus = (a, b, v) => { const t = jepit((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const acak = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function derau(x, y, s) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  const p = acak(i, j, s), q = acak(i + 1, j, s), r = acak(i, j + 1, s), t = acak(i + 1, j + 1, s);
  return (p + (q - p) * a + (r - p + (p - q - r + t) * a) * b) * 2 - 1;
}
const kePotongan = (x, y, [a, b, c, d]) => { const t = jepit(((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2), 0, 1); return Math.hypot(x - a - t * (c - a), y - b - t * (d - b)); };
/** Jejak roda: jarak ke sumbu jalur dan posisi sepanjang jalur. */
const JALUR = [(y) => -11 + 5.5 * Math.sin((y + 31) * 0.075), (y) => 17.5 + 3.2 * Math.sin((y + 20) * 0.11), (y) => -4 - 9 * Math.cos((y + 34) * 0.062)];

/** Tinggi permukaan dan warna, satu baris texel demi baris. gembur = ada gundukan galian. */
function panggang(gembur) {
  const n = NX * NY, tg = new Float32Array(n), wr = new Float32Array(n), ab = new Float32Array(n);
  for (let j = 0; j < NY; j++) {
    const y = Y0 + j * T;
    const jalur = JALUR.map((f) => f(y));
    const dekat = gembur && GALIAN.some((g) => y > Math.min(g[1], g[3]) - 1.6 && y < Math.max(g[1], g[3]) + 1.6);
    for (let i = 0; i < NX; i++) {
      const x = X0 + i * T, k = j * NX + i;
      const besar = derau(x * 0.42, y * 0.42, 1) * 0.6 + derau(x * 1.1, y * 1.1, 2) * 0.4;
      const kasar = 0.55 + 0.45 * derau(x * 0.7, y * 0.7, 3);
      const d3 = derau(x * 14, y * 14, 6), d4 = derau(x * 33, y * 33, 7);
      let h = derau(x * 2.1, y * 2.1, 4) * 0.02 + derau(x * 5.5, y * 5.5, 5) * 0.012 * (0.6 + kasar) + d3 * 0.0075 * (0.4 + kasar) + d4 * 0.0038;
      let a = 0.9 - 0.2 * halus(-0.1, 0.55, besar) + 0.08 * halus(0.05, 0.6, -besar) + d3 * 0.05 + d4 * 0.07;
      for (let q = 0; q < jalur.length; q++) {
        const s = Math.abs(x - jalur[q]);
        if (s > 1.35) continue;
        const r = Math.abs(s - 0.85), pudar = halus(-0.75, 0.1, derau(x * 0.3, y * 0.3, 20 + q)), w = (1 - halus(0.13, 0.24, r)) * pudar;
        const tapak = Math.sin((y + (x > jalur[q] ? 1 : -1) * r * 0.9) * 42);
        h += w * (-0.022 + 0.009 * tapak) + 0.016 * pudar * Math.exp(-(((r - 0.27) / 0.06) ** 2));
        a *= 1 - 0.13 * w;
      }
      if (dekat) {
        let m = 9; for (const g of GALIAN) { const q = kePotongan(x, y, g); if (q < m) m = q; }
        const g = 1 - halus(0.75, 1.45, m + 0.25 * derau(x * 2.5, y * 2.5, 9));
        if (g > 0) { h += g * (Math.abs(derau(x * 6.5, y * 6.5, 10)) * 0.05 + Math.abs(derau(x * 15, y * 15, 11)) * 0.028 + d4 * 0.006); a *= 1 - 0.16 * g; }
      }
      tg[k] = h; ab[k] = a;
    }
  }
  // Kerikil dan bongkah: disebar per petak supaya merata tetapi tidak berpola.
  for (const [petak, peluang, r0, r1, s] of [[0.9, 0.5, 0.035, 0.075, 30], [0.3, 0.45, 0.016, 0.034, 40], [0.13, 0.35, 0.013, 0.02, 50]]) {
    for (let v = 0; v < (Y1 - Y0) / petak; v++) for (let u = 0; u < (X1 - X0) / petak; u++) {
      if (acak(u, v, s) > peluang * (0.7 + 0.6 * derau(u * petak * 0.5, v * petak * 0.5, 60))) continue;
      const cx = (u + acak(u, v, s + 1)) * petak / T, cy = (v + acak(u, v, s + 2)) * petak / T, r = (r0 + (r1 - r0) * acak(u, v, s + 3) ** 2) / T;
      const pj = 0.65 + 0.35 * acak(u, v, s + 4), sd = acak(u, v, s + 5) * 3.14, c = Math.cos(sd), sn = Math.sin(sd), terang = 0.8 + 0.5 * acak(u, v, s + 6), batu = acak(u, v, s + 7) > 0.45 ? 1 : 0;
      for (let j = Math.max(0, Math.floor(cy - r)); j <= Math.min(NY - 1, cy + r); j++) for (let i = Math.max(0, Math.floor(cx - r)); i <= Math.min(NX - 1, cx + r); i++) {
        const dx = i - cx, dy = j - cy, q = ((dx * c + dy * sn) / r) ** 2 + ((-dx * sn + dy * c) / (r * pj)) ** 2;
        if (q >= 1) continue;
        const k = j * NX + i; tg[k] += Math.sqrt(1 - q) * r * T * 0.75; ab[k] = ab[k] * 0.35 + 0.65 * terang; wr[k] = batu;
      }
    }
  }
  // Cahaya: kemiringan terhadap matahari, bayangan pendek, lalu warna.
  const hasil = new Uint8Array(new SharedArrayBuffer(n * 3)), sz = Math.sin(EL), sh = Math.cos(EL), tan = Math.tan(EL);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const k = j * NX + i, h = tg[k], l = i > 0 ? tg[k - 1] : h, r = i < NX - 1 ? tg[k + 1] : h, b = j > 0 ? tg[k - NX] : h, a = j < NY - 1 ? tg[k + NX] : h;
    const gx = (r - l) / (2 * T), gy = (a - b) / (2 * T);
    let c = Math.max(0, (sz - sh * (MX * gx + MY * gy)) / (sz * Math.sqrt(1 + gx * gx + gy * gy)));
    let teduh = 0;
    for (const s of [2, 4, 7, 11]) {
      const ii = Math.round(i + MX * s), jj = Math.round(j + MY * s);
      if (ii >= 0 && jj >= 0 && ii < NX) teduh = Math.max(teduh, halus(0, 0.008, tg[jj * NX + ii] - h - s * T * tan));
    }
    c = (0.24 + 0.76 * Math.min(1.6, c) * (1 - 0.85 * teduh)) * ab[k];
    const kering = halus(0.7, 1.05, ab[k]), w = wr[k];
    hasil[k * 3] = jepit(c * (w ? 0.92 : 0.98) * 110, 0, 255);
    hasil[k * 3 + 1] = jepit(c * (w ? 1.02 : 0.95 + 0.03 * kering) * 110, 0, 255);
    hasil[k * 3 + 2] = jepit(c * (w ? 1.12 : 0.83 + 0.1 * kering) * 110, 0, 255);
  }
  // Versi yang makin kecil untuk tanah yang jauh, supaya tidak berkedip saat digulir.
  const susun = [{ d: hasil, w: NX, h: NY }];
  for (let t = 1; t < TINGKAT; t++) {
    const s = susun[t - 1], w = s.w >> 1, hh = s.h >> 1, d = new Uint8Array(new SharedArrayBuffer(w * hh * 3));
    for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) for (let q = 0; q < 3; q++) { const o = (j * 2 * s.w + i * 2) * 3 + q; d[(j * w + i) * 3 + q] = (s.d[o] + s.d[o + 3] + s.d[o + s.w * 3] + s.d[o + s.w * 3 + 3] + 2) >> 2; }
    susun.push({ d, w, h: hh });
  }
  return susun;
}

/** Kotak rumah yang menutupi tanah: x1, x2, y1, y2, z1, z2. */
const RUMAH = [[-13.2, -6.3, 0.9, 9.2, 0, 3.6], [-6.7, -1.3, -2.4, 9.2, 0, 7.8], [-1.6, 12.1, -0.1, 9.2, 0, 3.5], [-1.7, 15.4, -3.2, 9.2, 3.2, 7.6]];
function kenaRumah(o, d, batas, tinggi) {
  for (const [a, b, c, e, f, g] of RUMAH) {
    let n = 0, m = batas; const kt = [[a, b], [c, e], [f, Math.min(g, tinggi)]];
    if (kt[2][1] <= f) continue;
    for (let k = 0; k < 3; k++) { const p = (kt[k][0] - o[k]) / d[k], q = (kt[k][1] - o[k]) / d[k]; n = Math.max(n, Math.min(p, q)); m = Math.min(m, Math.max(p, q)); }
    if (n < m) return true;
  }
  return false;
}
const LIN = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2);
const ambil = new Float32Array(3);
function contoh(susun, x, y, tapak) {
  const t = jepit(Math.round(Math.log2(tapak / T)), 0, TINGKAT - 1), s = susun[t], u = jepit((x - X0) / T / (1 << t) - 0.5, 0, s.w - 1.001), v = jepit((y - Y0) / T / (1 << t) - 0.5, 0, s.h - 1.001);
  const i = u | 0, j = v | 0, a = u - i, b = v - j, o = (j * s.w + i) * 3, p = o + s.w * 3;
  for (let q = 0; q < 3; q++) ambil[q] += ((s.d[o + q] * (1 - a) + s.d[o + 3 + q] * a) * (1 - b) + (s.d[p + q] * (1 - a) + s.d[p + 3 + q] * a) * b) / 110;
}

async function olah(f, dari, ke, padat, gembur) {
  const nama = `${String(f).padStart(4, "0")}.webp`, p = waktu(f / (JUMLAH - 1)), c = kamera(p);
  const { data } = await sharp(`${dari}/${nama}`).removeAlpha().resize(W, H, { kernel: "lanczos3" }).sharpen({ sigma: 1.1, m1: 0.4, m2: 1.6 }).raw().toBuffer({ resolveWithObject: true });
  const g = 1 - halus(0.085, 0.12, p), kabur = 1 - halus(60, AKHIR + 1, f) * 0.6, tinggi = f < 12 ? 0 : f < 42 ? 0.5 : 9;
  const arah = (u, v) => { const a = (u / W - 0.5) / c.fokus, b = ((0.5 - v / H) * H) / W / c.fokus; return [0, 1, 2].map((k) => c.depan[k] + a * c.kanan[k] + b * c.atas[k]); };
  const SX = 3, SY = 4;
  for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) {
    const o = (v * W + u) * 3, R = data[o], G = data[o + 1], B = data[o + 2];
    // Tanah berwarna cokelat: merah jelas di atas biru. Beton, batu, benang, dan rumput tidak lolos.
    const warna = halus(0.2, 0.3, (R - B) / Math.max(R, 1)) * halus(1.04, 1.1, R / Math.max(G, 1)), gelap = R < 110 ? halus(0.02, 0.08, (R - B) / Math.max(R, 1)) * (1 - halus(80, 110, R)) : 0;
    let m = Math.max(warna, gelap);
    if (m < 0.01) continue;
    const d = arah(u + 0.5, v + 0.5); if (d[2] >= -0.005) continue;
    const t = -c.pos[2] / d[2], x = c.pos[0] + d[0] * t, y = c.pos[1] + d[1] * t;
    if (x < X0 || x > X1 || y < Y0 || y > Y1 || (tinggi && kenaRumah(c.pos, d, t, tinggi))) continue;
    if (f >= 62 && x > -8 && x < 17.6 && y > -14 && y < 1) continue; // teras dan kolam
    m *= halus(0, 0.12, Math.min(x - X0, X1 - x, Y1 - y)) * kabur;
    const lebar = t / c.fokus / W, dalam = (t * lebar * Math.hypot(...d)) / c.pos[2];
    ambil.fill(0);
    const pakai = g > 0 ? (g < 1 ? [[padat, 1 - g], [gembur, g]] : [[gembur, 1]]) : [[padat, 1]];
    let r0 = 0, g0 = 0, b0 = 0;
    for (const [tx, bobot] of pakai) {
      ambil.fill(0);
      for (let q = 0; q < SY; q++) for (let w = 0; w < SX; w++) { const e = arah(u + (w + 0.5) / SX, v + (q + 0.5) / SY), s = -c.pos[2] / e[2]; contoh(tx, c.pos[0] + e[0] * s, c.pos[1] + e[1] * s, Math.max(lebar / SX, dalam / SY)); }
      r0 += (ambil[0] * bobot) / 12; g0 += (ambil[1] * bobot) / 12; b0 += (ambil[2] * bobot) / 12;
    }
    // Di dalam bayangan rumah, cahaya matahari tidak ada, jadi reliefnya dilembutkan.
    const l = halus(0.05, 0.16, LIN[G]), pk = 0.45 + 0.55 * l;
    const k = [r0, g0, b0];
    for (let q = 0; q < 3; q++) data[o + q] = Math.round(jepit((LIN[data[o + q]] * (1 + (k[q] ** pk - 1) * m)) ** (1 / 2.2), 0, 1) * 255);
  }
  await sharp(data, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 78, effort: 5, smartSubsample: true }).toFile(`${ke}/${nama}`);
}

if (isMainThread) {
  const [dari, ke, ...pilih] = process.argv.slice(2);
  if (!dari || !ke) throw new Error("Pakai: node blender/tanah.mjs <folder asli> <folder hasil> [nomor frame ...]");
  mkdirSync(ke, { recursive: true });
  const antre = pilih.length ? pilih.map(Number) : Array.from({ length: AKHIR + 1 }, (_, i) => i);
  console.time("tekstur"); const padat = panggang(false), gembur = panggang(true); console.timeEnd("tekstur");
  await Promise.all(Array.from({ length: Math.min(6, antre.length) }, () => new Promise((beres, gagal) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { dari, ke, padat, gembur } });
    const lanjut = () => { const f = antre.shift(); if (f === undefined) { w.terminate(); beres(); } else w.postMessage(f); };
    w.on("message", lanjut); w.on("error", gagal); lanjut();
  })));
} else {
  sharp.concurrency(1);
  const { dari, ke, padat, gembur } = workerData;
  parentPort.on("message", async (f) => { await olah(f, dari, ke, padat, gembur); parentPort.postMessage(f); });
}
