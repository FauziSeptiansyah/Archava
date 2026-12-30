# Archava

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
Hanya frame di sekitar posisi scroll yang dibongkar jadi gambar, dan itu dikerjakan di latar supaya guliran tidak tersendat.
Di sela dua frame, `lib/pelukis.ts` membuat gambar antara dengan WebGL: piksel kedua frame digeser mengikuti peta gerak di `public/frame/gerak`, jadi gambar ikut bergerak di setiap piksel scroll. Tanpa WebGL2 atau tanpa peta, frame terdekat yang dipakai.
Frame dimuat dari yang jarang ke yang rapat, jadi halaman sudah bisa digulir sebelum semuanya selesai dimuat. Di HP atau koneksi lambat, hanya separuh frame yang dimuat.

Untuk mengganti animasi, isi `public/frame` dengan gambar baru, lalu ubah jumlah dan ukurannya di `lib/frame.json`. Setelah itu buat ulang peta geraknya dengan `python blender/gerak.py` (sekitar 20 menit di laptop 4 inti, kebutuhannya tertulis di awal skrip).

## Yang sering diubah

| Mau mengubah | File |
|---|---|
| Nama tahap dan bulannya | `lib/tahap.ts` |
| Ruang di denah, ukuran, dan fotonya | `lib/denah.ts` |
| Layanan dan bahan | `components/Layanan.tsx`, `components/Bahan.tsx` |
| Panjang scroll | `md:h-[1560svh]` di `components/Pembangunan.tsx` |
| Titik fokus gambar di layar HP | `FOKUS` di `components/Pembangunan.tsx` |
| Warna, font, dan lebar isi | `app/globals.css` |

Semua teks ditulis berpasangan, `{ id: "…", en: "…" }`. Tombol ganti bahasanya ada di header, dan pilihannya diingat di browser (`lib/bahasa.tsx`).

## Form konsultasi

Salin `.env.example` menjadi `.env.local`, lalu isi `CONTACT_WEBHOOK_URL`. Isian form dikirim ke alamat itu sebagai JSON.
Saat `npm run dev`, isian cukup muncul di terminal. Di produksi, form menolak kiriman sampai alamat ini diisi.
Tiap alamat IP dibatasi 5 kiriman per 10 menit. Angkanya bisa diubah di `lib/batas.ts`.
Catatannya disimpan di memori server, jadi cocok untuk satu server di belakang satu proxy (misalnya Nginx). Untuk hosting serverless atau beberapa server, pindahkan catatannya ke penyimpanan bersama seperti Redis.

## Sumber aset 3D

Perabot dan sebagian tekstur berasal dari Poly Haven (CC0). Rumah, tetangga, tanaman, dan taman dibuat khusus untuk proyek ini.
File Blender-nya berupa skrip Python di folder `blender`.

Untuk merender ulang tanpa membebani komputer sendiri, jalankan workflow "Render rumah" di tab Actions GitHub. Hasilnya bisa diunduh sebagai artifact, lalu dikompres ke `public/frame`.
