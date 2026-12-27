"use client";

import { useState } from "react";

const LAYANAN = [
  { nama: "Survei dan gambar", isi: "Pengukuran kavling, denah, gambar 3D, dan hitungan biaya sebelum kontrak ditandatangani.", foto: "kavling", alt: "Benang ukur dan galian pondasi di kavling kosong" },
  { nama: "Perizinan", isi: "Pengurusan PBG dan penyesuaian desain dengan aturan pengelola perumahan.", foto: "tetangga", alt: "Rumah kita di antara rumah lain di dalam perumahan" },
  { nama: "Struktur dan bangunan", isi: "Satu penanggung jawab di lapangan. Anda menerima laporan foto setiap pekan.", foto: "konstruksi", alt: "Dinding batu dan lantai dua yang sedang dibangun" },
  { nama: "Interior", isi: "Dapur, lemari, dan perabot dibuat mengikuti ukuran ruang yang sudah jadi.", foto: "duduk", alt: "Ruang duduk dengan sofa krem" },
  { nama: "Taman dan kolam", isi: "Kolam, pencahayaan luar, dan tanaman yang cocok dengan arah matahari kavling.", foto: "kolam", alt: "Kolam menyala saat senja" },
];

export default function Layanan({ gambar }: { gambar: string }) {
  const [i, setI] = useState(2);
  return (
    <section id="layanan" className="bg-white">
      <div className="mx-auto grid max-w-[90rem] gap-10 px-5 py-24 md:px-10 md:py-32 lg:grid-cols-[7fr_5fr] lg:gap-16">
        <div className="relative order-2 aspect-[4/3] self-end overflow-hidden bg-batu lg:order-1">
          {LAYANAN.map((l, n) => (
            <img key={l.nama} src={`${gambar}/${l.foto}.jpg`} alt={n === i ? l.alt : ""} aria-hidden={n !== i} loading="lazy" decoding="async"
              className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${n === i ? "opacity-100" : "opacity-0"}`} />
          ))}
        </div>
        <div className="order-1 lg:order-2">
          <h2 className="judul text-[clamp(2.1rem,3.6vw,3.4rem)]">Satu tim dari gambar sampai kunci</h2>
          <ul className="mt-10">
            {LAYANAN.map((l, n) => (
              <li key={l.nama} className="border-t border-tinta/20 last:border-b">
                <button type="button" aria-expanded={n === i} onClick={() => setI(n)} className="w-full cursor-pointer py-4 text-left">
                  <span className={`judul block text-[1.35rem] ${n === i ? "" : "text-tinta/65 hover:text-tinta"}`}>{l.nama}</span>
                  <span className={`grid transition-[grid-template-rows] duration-300 ${n === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <span className="overflow-hidden" aria-hidden={n !== i}><span className="block max-w-[44ch] pt-2">{l.isi}</span></span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
