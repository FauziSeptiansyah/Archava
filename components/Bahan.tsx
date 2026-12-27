"use client";

import { useBahasa } from "@/lib/bahasa";

const BAHAN = [
  { foto: "travertin", nama: { id: "Batu travertin", en: "Travertine" }, isi: { id: "Dipasang per blok dengan lapisan mendatar, dari dinding luar sampai masuk ke ruang dalam.", en: "Laid in horizontal blocks, from the outer walls through to the interior." } },
  { foto: "kayu", nama: { id: "Bilah kayu", en: "Timber slats" }, isi: { id: "Menyaring matahari sore di kamar atas tanpa menutup pandangan.", en: "Filter the afternoon sun upstairs without blocking the view." } },
  { foto: "perunggu", nama: { id: "Logam perunggu", en: "Bronze" }, isi: { id: "Membingkai pintu masuk. Warnanya menua pelan-pelan dan tidak perlu dicat.", en: "Frames the entrance. It ages slowly and never needs painting." } },
];

export default function Bahan({ gambar }: { gambar: string }) {
  const { t } = useBahasa();
  return (
    <section id="bahan" className="bg-white">
      <h2 className="judul judul-bagian judul-baris wadah pb-[clamp(2.5rem,4vw,4.5rem)] pt-28 md:pt-38">{t({ id: "Tiga bahan untuk seluruh rumah", en: "Three materials for the whole house" })}</h2>
      <ul className="flex flex-col gap-1.5 md:h-[min(88svh,60rem)] md:flex-row">
        {BAHAN.map((b, n) => (
          <li key={b.foto} className="relative flex h-[30rem] flex-col justify-end overflow-hidden text-white transition-[flex-grow] duration-700 ease-out md:h-auto md:flex-1 motion-safe:lg:hover:grow-[1.45]">
            <img src={`${gambar}/${b.foto}.jpg`} alt={`${t({ id: "Tampak dekat", en: "Close-up of" })} ${t(b.nama).toLowerCase()}`} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
            <div className={`tirai relative px-(--tepi) pb-9 pt-28 md:pb-11 md:pr-6 ${n ? "md:pl-[clamp(1.5rem,2.4vw,3rem)]" : ""}`}>
              <h3 className="judul text-[clamp(1.6rem,2.3vw,2.75rem)]">{t(b.nama)}</h3>
              <p className="mt-3 max-w-[32ch] md:min-h-[6.3em] xl:min-h-[4.7em]">{t(b.isi)}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
