import type { Dua } from "./dua";

export type Ruang = {
  id: string;
  nama: Dua;
  ukuran: Dua;
  isi: Dua;
  foto: string;
  alt: Dua;
  /** Posisi pada denah dalam meter: x kiri, y belakang, lebar, panjang. */
  kotak: [number, number, number, number];
};

/** Sumbu x ke kanan, sumbu y ke belakang rumah. Ukurannya sama dengan model 3D-nya. */
export const RUANG: Ruang[] = [
  {
    id: "portal", foto: "portal", kotak: [-6, 8.6, 4, 10.8],
    nama: { id: "Pintu masuk", en: "Entrance" }, ukuran: { id: "4 × 11 m, tinggi 7,3 m", en: "4 × 11 m, 7.3 m high" },
    isi: { id: "Ruang setinggi dua lantai dengan tangga kayu melayang di sisi kiri.", en: "A double-height space with a floating timber staircase on the left." },
    alt: { id: "Portal kaca dua lantai di antara dua dinding batu", en: "Two-storey glass portal between two stone walls" },
  },
  {
    id: "duduk", foto: "duduk", kotak: [-1.5, 5.8, 10.5, 5.7],
    nama: { id: "Ruang duduk", en: "Living room" }, ukuran: { id: "10 × 6 m", en: "10 × 6 m" },
    isi: { id: "Sofa menghadap perapian. Dua meter di sebelahnya, pintu kaca terbuka ke teras.", en: "The sofa faces the fireplace. Two metres away, glass doors open to the terrace." },
    alt: { id: "Ruang duduk dengan sofa krem dan plafon kayu", en: "Living room with a cream sofa and timber ceiling" },
  },
  {
    id: "makan", foto: "makan", kotak: [-1.5, 8.6, 10.5, 2.8],
    nama: { id: "Ruang makan", en: "Dining room" }, ukuran: { id: "10 × 3 m", en: "10 × 3 m" },
    isi: { id: "Meja untuk delapan orang di sisi belakang, dekat kebun samping.", en: "A table for eight at the back, next to the side garden." },
    alt: { id: "Meja makan panjang dengan tiga lampu gantung bulat", en: "Long dining table under three round pendant lights" },
  },
  {
    id: "teras", foto: "teras", kotak: [-7.5, 0, 24.5, 8],
    nama: { id: "Teras", en: "Terrace" }, ukuran: { id: "24 × 8 m", en: "24 × 8 m" },
    isi: { id: "Lantai batunya menerus dari dalam. Separuhnya teduh di bawah lantai dua.", en: "The stone floor continues from inside. Half of it is shaded by the upper floor." },
    alt: { id: "Teras batu di sepanjang sisi depan rumah", en: "Stone terrace along the front of the house" },
  },
  {
    id: "kolam", foto: "kolam", kotak: [0.5, -8.4, 14, 4.8],
    nama: { id: "Kolam", en: "Pool" }, ukuran: { id: "14 × 4,8 m", en: "14 × 4.8 m" },
    isi: { id: "Cukup panjang untuk berenang bolak-balik, dan terlihat dari semua ruang depan.", en: "Long enough to swim laps, and visible from every front room." },
    alt: { id: "Kolam renang menyala saat senja", en: "Swimming pool glowing at dusk" },
  },
];
