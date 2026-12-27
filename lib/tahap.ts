export type Tahap = {
  id: string;
  nama: string;
  bulan: string;
  isi: string;
  /** Rentang progres scroll (0–1) saat tahap ini aktif. */
  mulai: number;
  selesai: number;
};

export const TAHAP: Tahap[] = [
  { id: "pondasi", nama: "Pondasi", bulan: "Bulan 1–2", isi: "Denah ditandai dengan benang di atas kavling, lalu pondasi digali dan dicor.", mulai: 0.03, selesai: 0.12 },
  { id: "struktur", nama: "Struktur", bulan: "Bulan 3–6", isi: "Dinding batu naik lapis demi lapis. Lantai dua menjorok tiga meter ke arah kolam.", mulai: 0.12, selesai: 0.365 },
  { id: "atap", nama: "Atap", bulan: "Bulan 7–8", isi: "Atap datar menutup dua massa bangunan. Tepinya menaungi balkon dan kaca.", mulai: 0.365, selesai: 0.46 },
  { id: "kaca", nama: "Kaca dan taman", bulan: "Bulan 9–11", isi: "Kaca setinggi dua lantai dipasang di pintu masuk. Kolam diisi, pohon ditanam.", mulai: 0.46, selesai: 0.685 },
  { id: "ruang", nama: "Ruang dalam", bulan: "Bulan 12–13", isi: "Ruang duduk, ruang makan, dan teras menyatu begitu pintu kaca digeser.", mulai: 0.685, selesai: 0.885 },
  { id: "huni", nama: "Siap huni", bulan: "Bulan 14", isi: "Kunci diserahkan. Rumah baru ini menjadi bagian dari lingkungannya.", mulai: 0.885, selesai: 1 },
];

export function tahapAktif(p: number): number {
  let aktif = -1;
  TAHAP.forEach((t, i) => { if (p >= t.mulai) aktif = i; });
  return aktif;
}
