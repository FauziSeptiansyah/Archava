export type IsianKonsultasi = { nama: string; whatsapp: string; lokasi: string; tahap: string; cerita: string };
export type Galat = Partial<Record<keyof IsianKonsultasi, string>>;

/** Dipakai di browser dan di server, supaya aturannya selalu sama. */
export function periksa(d: IsianKonsultasi): Galat {
  const g: Galat = {};
  if (d.nama.trim().length < 2) g.nama = "Isi nama Anda.";
  const angka = d.whatsapp.replace(/[\s().-]/g, "");
  if (!/^(\+?62|0)8\d{7,12}$/.test(angka)) g.whatsapp = "Isi nomor yang diawali 08 atau +62.";
  if (d.lokasi.trim().length < 3) g.lokasi = "Isi kota atau kecamatan lokasi kavling.";
  return g;
}
