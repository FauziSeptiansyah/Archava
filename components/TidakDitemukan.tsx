"use client";

import Link from "next/link";
import { useBahasa } from "@/lib/bahasa";

export default function TidakDitemukan() {
  const { t } = useBahasa();
  return (
    <main className="relative flex min-h-svh flex-col justify-between overflow-hidden bg-kolam">
      <img src="/frame/0000.webp" alt={t({ id: "Kavling kosong di tengah perumahan", en: "Empty plot in a residential estate" })} className="absolute inset-0 size-full object-cover object-[42%_50%]" />
      <div className="tirai-atas wadah relative pb-32 pt-12 text-white md:pt-16">
        <h1 className="judul text-[clamp(2.35rem,3.9vw,6rem)]">{t({ id: "Kavling ini masih kosong", en: "This plot is still empty" })}</h1>
      </div>
      <div className="tirai relative pb-10 pt-32 text-white">
        <div className="wadah flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
          <p className="text-lg">{t({ id: "Halaman yang Anda cari tidak ada atau sudah dipindahkan.", en: "The page you are looking for does not exist or has moved." })}</p>
          <Link href="/" className="bg-white px-7 py-3.5 font-medium text-tinta transition-colors hover:bg-lampu">{t({ id: "Kembali ke beranda", en: "Back to home" })}</Link>
        </div>
      </div>
    </main>
  );
}
