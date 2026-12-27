"use client";

import { useBahasa } from "@/lib/bahasa";

const LAYANAN = [
  {
    foto: "kavling", nama: { id: "Survei dan gambar", en: "Surveys and drawings" },
    isi: { id: "Pengukuran kavling, denah, gambar 3D, dan hitungan biaya sebelum kontrak ditandatangani.", en: "Site measurement, floor plans, 3D drawings, and a cost estimate before you sign." },
    alt: { id: "Benang ukur dan galian pondasi di kavling kosong", en: "String lines and foundation trenches on an empty plot" },
  },
  {
    foto: "tetangga", nama: { id: "Perizinan", en: "Permits" },
    isi: { id: "Pengurusan PBG dan penyesuaian desain dengan aturan pengelola perumahan.", en: "We handle the building permit (PBG) and adapt the design to estate rules." },
    alt: { id: "Rumah kita di antara rumah lain di dalam perumahan", en: "The house among its neighbours in the estate" },
  },
  {
    foto: "konstruksi", nama: { id: "Struktur dan bangunan", en: "Structure and construction" },
    isi: { id: "Satu penanggung jawab di lapangan. Anda menerima laporan foto setiap pekan.", en: "One person in charge on site. You get a photo report every week." },
    alt: { id: "Dinding batu dan lantai dua yang sedang dibangun", en: "Stone walls and the upper floor under construction" },
  },
  {
    foto: "duduk", nama: { id: "Interior", en: "Interior" },
    isi: { id: "Dapur, lemari, dan perabot dibuat mengikuti ukuran ruang yang sudah jadi.", en: "Kitchen, cabinets, and furniture made to fit the finished rooms." },
    alt: { id: "Ruang duduk dengan sofa krem", en: "Living room with a cream sofa" },
  },
  {
    foto: "kolam", nama: { id: "Taman dan kolam", en: "Garden and pool" },
    isi: { id: "Kolam, pencahayaan luar, dan tanaman yang cocok dengan arah matahari kavling.", en: "Pool, outdoor lighting, and plants suited to how the sun crosses your plot." },
    alt: { id: "Kolam menyala saat senja", en: "Pool glowing at dusk" },
  },
];

export default function Layanan({ gambar }: { gambar: string }) {
  const { t } = useBahasa();
  return (
    <section id="layanan" className="bg-white pt-28 md:pt-38">
      <div className="wadah">
        <h2 className="judul judul-bagian judul-baris">{t({ id: "Satu tim dari gambar sampai kunci", en: "One team, from drawings to keys" })}</h2>
        <ul className="mt-[clamp(3rem,5vw,6rem)] border-b border-tinta/20">
          {LAYANAN.map((l) => (
            <li key={l.nama.id} className="grid gap-x-[clamp(2rem,4vw,5rem)] gap-y-4 border-t border-tinta/20 py-8 md:grid-cols-[1fr_minmax(14rem,24vw)] md:grid-rows-[auto_1fr] lg:grid-rows-none lg:grid-cols-[5fr_4fr_minmax(16rem,22vw)] lg:py-10">
              <h3 className="judul text-[clamp(1.6rem,2.5vw,3rem)]">{t(l.nama)}</h3>
              <p className="max-w-[38ch] text-lg text-tinta/80 md:row-start-2 lg:row-start-auto">{t(l.isi)}</p>
              <img src={`${gambar}/${l.foto}.jpg`} alt={t(l.alt)} loading="lazy" decoding="async" className="mt-2 aspect-[16/10] w-full object-cover md:row-span-2 md:mt-0 lg:row-span-1" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
