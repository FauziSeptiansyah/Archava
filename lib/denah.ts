export type Ruang = {
  id: string;
  nama: string;
  ukuran: string;
  isi: string;
  foto: string;
  alt: string;
  /** Posisi pada denah dalam meter: x kiri, y belakang, lebar, panjang. */
  kotak: [number, number, number, number];
};

/** Sumbu x ke kanan, sumbu y ke belakang rumah. Ukurannya sama dengan model 3D-nya. */
export const RUANG: Ruang[] = [
  { id: "portal", nama: "Pintu masuk", ukuran: "4 × 11 m, tinggi 7,3 m", isi: "Ruang setinggi dua lantai dengan tangga kayu melayang di sisi kiri.", foto: "portal", alt: "Portal kaca dua lantai di antara dua dinding batu", kotak: [-6, 8.6, 4, 10.8] },
  { id: "duduk", nama: "Ruang duduk", ukuran: "10 × 6 m", isi: "Sofa menghadap perapian. Dua meter di sebelahnya, pintu kaca terbuka ke teras.", foto: "duduk", alt: "Ruang duduk dengan sofa krem dan plafon kayu", kotak: [-1.5, 5.8, 10.5, 5.7] },
  { id: "makan", nama: "Ruang makan", ukuran: "10 × 3 m", isi: "Meja untuk delapan orang di sisi belakang, dekat kebun samping.", foto: "makan", alt: "Meja makan panjang dengan tiga lampu gantung bulat", kotak: [-1.5, 8.6, 10.5, 2.8] },
  { id: "teras", nama: "Teras", ukuran: "24 × 8 m", isi: "Lantai batunya menerus dari dalam. Separuhnya teduh di bawah lantai dua.", foto: "teras", alt: "Teras batu di sepanjang sisi depan rumah", kotak: [-7.5, 0, 24.5, 8] },
  { id: "kolam", nama: "Kolam", ukuran: "14 × 4,8 m", isi: "Cukup panjang untuk berenang bolak-balik, dan terlihat dari semua ruang depan.", foto: "kolam", alt: "Kolam renang menyala saat senja", kotak: [0.5, -8.4, 14, 4.8] },
];
