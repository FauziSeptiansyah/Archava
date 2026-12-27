import type { Dua } from "./dua";

export type IsianKonsultasi = { nama: string; whatsapp: string; lokasi: string; tahap: string; cerita: string };
export type Galat = Partial<Record<keyof IsianKonsultasi, Dua>>;

/** Dipakai di browser dan di server, supaya aturannya selalu sama. */
export function periksa(d: IsianKonsultasi): Galat {
  const g: Galat = {};
  if (d.nama.trim().length < 2) g.nama = { id: "Isi nama Anda.", en: "Enter your name." };
  const angka = d.whatsapp.replace(/[\s().-]/g, "");
  if (!/^(\+?62|0)8\d{7,12}$/.test(angka)) g.whatsapp = { id: "Isi nomor yang diawali 08 atau +62.", en: "Enter a number starting with 08 or +62." };
  if (d.lokasi.trim().length < 3) g.lokasi = { id: "Isi kota atau kecamatan lokasi kavling.", en: "Enter the city or district of your plot." };
  return g;
}
