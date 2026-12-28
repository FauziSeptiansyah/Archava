import type { Dua } from "./dua";

export type Tahap = {
  id: string;
  nama: Dua;
  bulan: Dua;
  /** Rentang progres scroll (0–1) saat tahap ini aktif. */
  mulai: number;
  selesai: number;
};

export const TAHAP: Tahap[] = [
  { id: "pondasi", nama: { id: "Pondasi", en: "Foundation" }, bulan: { id: "Bulan 1–2", en: "Months 1–2" }, mulai: 0.012, selesai: 0.071 },
  { id: "struktur", nama: { id: "Struktur", en: "Structure" }, bulan: { id: "Bulan 3–6", en: "Months 3–6" }, mulai: 0.071, selesai: 0.267 },
  { id: "atap", nama: { id: "Atap", en: "Roof" }, bulan: { id: "Bulan 7–8", en: "Months 7–8" }, mulai: 0.267, selesai: 0.349 },
  { id: "kaca", nama: { id: "Kaca dan taman", en: "Glass and garden" }, bulan: { id: "Bulan 9–11", en: "Months 9–11" }, mulai: 0.349, selesai: 0.531 },
  { id: "ruang", nama: { id: "Ruang dalam", en: "Interior" }, bulan: { id: "Bulan 12–13", en: "Months 12–13" }, mulai: 0.531, selesai: 0.802 },
  { id: "huni", nama: { id: "Siap huni", en: "Move-in ready" }, bulan: { id: "Bulan 14", en: "Month 14" }, mulai: 0.802, selesai: 1 },
];

export function tahapAktif(p: number): number {
  let aktif = -1;
  TAHAP.forEach((t, i) => { if (p >= t.mulai) aktif = i; });
  return aktif;
}
