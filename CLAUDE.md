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
- `lib/frame.json`: jumlah dan ukuran frame. Harus cocok dengan isi `public/frame`.
- `lib/tahap.ts`: teks tahap dan rentang scroll-nya.
- `lib/denah.ts`, `components/Denah.tsx`: denah interaktif, ukurannya sama dengan model 3D.
- `components/Layanan.tsx`, `Bahan.tsx`, `Konsultasi.tsx`: section lain.
- `app/api/konsultasi/route.ts`: meneruskan isian form ke `CONTACT_WEBHOOK_URL`.
- `blender/`: skrip Python (Blender 5.3, Cycles) pembuat modelnya. Path di dalamnya masih menunjuk ke folder kerja lama, dan berkas tekstur serta perabotnya tidak ikut disertakan.

## Status

- Kode, layout, form, dan versi HP selesai. Animasi scroll dan tampilan HP sudah diuji di browser. `npm run build` lolos.
- Animasi berisi 121 frame, sudah lengkap.
- Tidak perlu memasang Blender atau merender di komputer ini. Tidak perlu crossfade antar-frame, karena akan membuat gambar berbayang.
- Foto di `public/gambar` sudah final.

## Yang masih perlu dikerjakan

1. Inisialisasi git dan commit pertama.
2. Pembatas laju untuk `app/api/konsultasi/route.ts`.
3. Isi `CONTACT_WEBHOOK_URL` di `.env.local`, lalu coba kirim form ke alamat sungguhan.

## Aturan desain

- Warna dan font ada di `app/globals.css`. Judul memakai Archivo lebar, isi memakai Hanken Grotesk.
- Teks memakai huruf kalimat biasa, tanpa label huruf besar semua dan tanpa tanda panah di tombol.
- Hormati `prefers-reduced-motion`, fokus keyboard, dan kontras teks.
