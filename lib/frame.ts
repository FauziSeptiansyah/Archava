import info from "./frame.json";

/** Diisi oleh skrip render: jumlah frame, ukurannya, dan nama folder. */
export const JUMLAH = info.jumlah;
export const LEBAR = info.lebar;
export const TINGGI = info.tinggi;

export const alamatFrame = (dasar: string, i: number) => `${dasar}/${String(i).padStart(4, "0")}.webp`;

/** Isi gerak.json, dibuat oleh blender/gerak.py. */
export type PetaGerak = { kolom: number; baris: number; skala: number[] };

export const alamatPeta = (dasar: string, n: number) => `${dasar}/gerak/${String(n).padStart(2, "0")}.webp`;

/**
 * Urutan muat dari jarang ke rapat: 0, akhir, tengah, seperempat, dan seterusnya.
 * Animasi sudah bisa digulir sejak awal, lalu makin halus saat frame lain tiba.
 */
export function urutanMuat(jumlah: number, langkahAkhir = 1): number[] {
  const hasil: number[] = [];
  const sudah = new Set<number>();
  const tambah = (i: number) => { if (!sudah.has(i)) { sudah.add(i); hasil.push(i); } };
  tambah(0);
  let langkah = 1;
  while (langkah * 2 < jumlah) langkah *= 2;
  for (; langkah >= langkahAkhir; langkah = Math.floor(langkah / 2)) {
    for (let i = 0; i < jumlah; i += langkah) tambah(i);
    if (langkah === 1) break;
  }
  tambah(jumlah - 1);
  return hasil;
}
