# Archava: catatan untuk melanjutkan

Berkas ini merangkum percakapan sebelumnya supaya pekerjaan bisa diteruskan di VS Code. Balas dalam bahasa Indonesia santai (gua/lu).

## Tujuan

Website Next.js untuk arsitek dan kontraktor fiktif bernama Archava (sebelumnya Selasar, diganti atas permintaan pemilik). Acuannya video TikTok berisi web kontraktor mewah: saat digulir, rumah dibangun dari tanah kosong, kamera masuk ke dalam, lalu keluar ke kolam.

## Permintaan pemilik proyek

- Next.js, kode lengkap dan siap produksi, bukan potongan.
- Semua visual harus terlihat nyata dan HD. Gaya ilustrasi 3D sudah ditolak.
- Rumahnya modern seperti di video: atap datar, batu terang, kaca besar.
- Latarnya perumahan elit yang isinya vila modern. Hutan, gedung tinggi, dan rumah kampung sudah ditolak.
- Satu rumah ini yang jadi bintang di tengah komplek.

## Susunan

- `components/Pembangunan.tsx`: animasi scroll. Menggambar `public/frame/0000.webp` dan seterusnya ke canvas lewat GSAP ScrollTrigger dan Lenis.
- `lib/pelukis.ts`: membuat gambar di sela dua frame dengan WebGL2, memakai peta gerak di `public/frame/gerak` dan `public/frame/kecil/gerak`. Peta dibuat oleh `blender/gerak.py` dan harus dibuat ulang setiap kali frame diganti.
- `lib/frame.json`: jumlah dan ukuran frame. Harus cocok dengan isi `public/frame`.
- `lib/tahap.ts`: teks tahap dan rentang scroll-nya.
- `lib/denah.ts`, `components/Denah.tsx`: denah interaktif, ukurannya sama dengan model 3D.
- `components/Layanan.tsx`, `Bahan.tsx`, `Konsultasi.tsx`: section lain.
- `app/api/konsultasi/route.ts`: meneruskan isian form ke `CONTACT_WEBHOOK_URL`.
- `public/frame/kecil`: frame genap saja, lebar 1280, untuk HP dan koneksi lambat.
- `blender/`: skrip Python (Blender 5.3, Cycles) pembuat modelnya. Tekstur dan perabot diunduh oleh `blender/siapkan.py`. `blender/waktu.py` mengatur jumlah frame dan kecepatan kamera.
- `.github/workflows/render.yml`: merender di GitHub Actions, dijalankan manual. Hasilnya diunduh dari artifact, lalu diubah dengan `node blender/kompres.mjs <folder PNG> public`.

## Status

- Kode, layout, form, dan versi HP selesai. Animasi scroll dan tampilan HP sudah diuji di browser. `npm run build` lolos.
- Animasi berisi 429 frame 1920x1080. Kalau jumlahnya berubah, sesuaikan juga `lib/frame.json`, rentang di `lib/tahap.ts`, `FOKUS`, dan tinggi section di `components/Pembangunan.tsx`.
- Render dikerjakan di GitHub Actions, bukan di komputer ini. Tidak perlu crossfade antar-frame, karena akan membuat gambar berbayang; gambar sela dibuat dengan menggeser piksel mengikuti peta gerak.

## Yang masih perlu dikerjakan

1. Isi `CONTACT_WEBHOOK_URL` di `.env.local`, lalu coba kirim form ke alamat sungguhan.

## Aturan desain

- Warna dan font ada di `app/globals.css`. Judul memakai Archivo lebar, isi memakai Hanken Grotesk.
- Teks memakai huruf kalimat biasa, tanpa label huruf besar semua dan tanpa tanda panah di tombol.
- Hormati `prefers-reduced-motion`, fokus keyboard, dan kontras teks.
