// Mengubah hasil render PNG menjadi berkas untuk situs.
// Pakai: node blender/kompres.mjs <folder PNG> <folder tujuan>   (tujuan berisi frame/, frame/kecil/, dan gambar/)
import { mkdirSync, readdirSync, statSync } from "node:fs";
import { availableParallelism } from "node:os";
import sharp from "sharp";

const [dari, ke] = process.argv.slice(2);
if (!dari || !ke) throw new Error("Pakai: node blender/kompres.mjs <folder PNG> <folder tujuan>");
sharp.concurrency(1);
for (const d of ["frame/kecil", "gambar"]) mkdirSync(`${ke}/${d}`, { recursive: true });
const antre = readdirSync(dari).filter((f) => f.endsWith(".png"));
await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 4) }, async () => {
  for (let f; (f = antre.pop()); ) {
    const n = f.slice(0, -4), asal = `${dari}/${f}`;
    if (/^\d+$/.test(n)) {
      await sharp(asal).webp({ quality: 76, effort: 5, smartSubsample: true }).toFile(`${ke}/frame/${n}.webp`);
      if (+n % 2 === 0) await sharp(asal).resize(1280).webp({ quality: 72, effort: 5 }).toFile(`${ke}/frame/kecil/${n}.webp`); // HP hanya memuat frame genap
    } else await sharp(asal).jpeg({ quality: 84, mozjpeg: true }).toFile(`${ke}/gambar/${n}.jpg`);
  }
}));
for (const d of ["frame", "frame/kecil", "gambar"]) {
  const b = readdirSync(`${ke}/${d}`).map((f) => statSync(`${ke}/${d}/${f}`)).filter((s) => s.isFile());
  console.log(d, b.length, "berkas", (b.reduce((a, s) => a + s.size, 0) / 1e6).toFixed(1), "MB");
}
