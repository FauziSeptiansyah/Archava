# Selasar

Situs arsitek dan kontraktor (brand fiktif). Saat digulir, sebuah rumah modern dibangun dari kavling kosong di tengah perumahan, lalu kamera masuk ke ruang dalam dan berakhir di atas komplek saat senja.

Next.js 16, React 19, TypeScript, Tailwind CSS 4, GSAP ScrollTrigger, Lenis.

## Menjalankan

Butuh Node.js 20.9 atau lebih baru.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Cara kerja animasinya

Rumahnya dirender di Blender Cycles menjadi rangkaian gambar di `public/frame/0000.webp` dan seterusnya. `components/Pembangunan.tsx` menggambar frame yang sesuai dengan posisi scroll ke `<canvas>`.
Frame dimuat dari yang jarang ke yang rapat, jadi halaman sudah bisa digulir sebelum semuanya selesai dimuat. Di HP atau koneksi lambat, hanya separuh frame yang dimuat.

Untuk mengganti animasi, isi `public/frame` dengan gambar baru, lalu ubah jumlah dan ukurannya di `lib/frame.json`.

## Yang sering diubah

| Mau mengubah | File |
|---|---|
| Nama tahap, bulan, dan teksnya | `lib/tahap.ts` |
| Ruang di denah, ukuran, dan fotonya | `lib/denah.ts` |
| Layanan dan bahan | `components/Layanan.tsx`, `components/Bahan.tsx` |
| Panjang scroll | `md:h-[900svh]` di `components/Pembangunan.tsx` |
| Titik fokus gambar di layar HP | `FOKUS` di `components/Pembangunan.tsx` |
| Warna dan font | `app/globals.css` |

## Form konsultasi

Salin `.env.example` menjadi `.env.local`, lalu isi `CONTACT_WEBHOOK_URL`. Isian form dikirim ke alamat itu sebagai JSON.
Saat `npm run dev`, isian cukup muncul di terminal. Di produksi, form menolak kiriman sampai alamat ini diisi.
Tambahkan pembatas laju (rate limit) sebelum situs dibuka untuk umum.

## Sumber aset 3D

Perabot dan sebagian tekstur berasal dari Poly Haven (CC0). Rumah, tetangga, tanaman, dan taman dibuat khusus untuk proyek ini.
File Blender-nya berupa skrip Python di folder `blender`.
