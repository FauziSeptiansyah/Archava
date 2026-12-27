/** Paling banyak MAKS kiriman per alamat IP dalam JENDELA milidetik. */
const MAKS = 5;
const JENDELA = 10 * 60 * 1000;
/** Batas jumlah IP yang diingat, supaya memori tidak membengkak. */
const MAKS_IP = 5000;

const catatan = new Map<string, number[]>();

/**
 * IP terakhir di x-forwarded-for ditambahkan oleh proxy terdekat, jadi bagian itu
 * tidak bisa dipalsukan pengunjung selama situs berada di belakang satu proxy.
 */
export function alamatIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() || "tidak-dikenal";
}

/**
 * Mencatat satu kiriman. Mengembalikan 0 kalau boleh lewat, atau sisa detik menunggu kalau tidak.
 * Catatannya ada di memori proses: hilang saat server dimulai ulang dan tidak dibagi antar-server.
 */
export function cekBatas(ip: string, kini = Date.now()): number {
  const baru = (catatan.get(ip) ?? []).filter((t) => kini - t < JENDELA);
  if (baru.length >= MAKS) return Math.ceil((baru[0] + JENDELA - kini) / 1000);
  // Dihapus dulu supaya IP yang baru aktif pindah ke urutan akhir; yang paling lama dibuang lebih dulu.
  catatan.delete(ip);
  if (catatan.size >= MAKS_IP) catatan.delete(catatan.keys().next().value!);
  catatan.set(ip, [...baru, kini]);
  return 0;
}
