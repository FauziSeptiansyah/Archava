"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { useBahasa } from "@/lib/bahasa";
import { gulirKe } from "@/lib/gulir";

const TAUTAN = [
  ["#denah", { id: "Keliling rumah", en: "House tour" }],
  ["#layanan", { id: "Layanan", en: "Services" }],
  ["#bahan", { id: "Bahan", en: "Materials" }],
] as const;

/** Header memakai warna section yang sedang ada di bawahnya. */
const NADA: Record<string, { latar: string; gelap: boolean }> = {
  awal: { latar: "bg-transparent", gelap: true },
  denah: { latar: "bg-tinta", gelap: true },
  layanan: { latar: "bg-white", gelap: false },
  bahan: { latar: "bg-white", gelap: false },
  konsultasi: { latar: "bg-kolam", gelap: true },
};

export default function Navigasi() {
  const [buka, setBuka] = useState(false);
  const [bagian, setBagian] = useState("awal");
  const { bahasa, ganti, t } = useBahasa();

  useEffect(() => {
    const semua = [...document.querySelectorAll<HTMLElement>("main > section[id]")];
    const periksa = () => {
      // Setelah animasi, latar muncul lebih awal supaya nama tahap tidak menumpuk dengan menu.
      const kini = semua.findLast((s) => s.getBoundingClientRect().top <= (s.id === "denah" ? 240 : 48));
      setBagian(kini && kini.id in NADA ? kini.id : "awal");
    };
    periksa();
    window.addEventListener("scroll", periksa, { passive: true });
    window.addEventListener("resize", periksa);
    return () => { window.removeEventListener("scroll", periksa); window.removeEventListener("resize", periksa); };
  }, []);

  useEffect(() => {
    if (!buka) return;
    const tutup = (e: KeyboardEvent) => { if (e.key === "Escape") setBuka(false); };
    window.addEventListener("keydown", tutup);
    return () => window.removeEventListener("keydown", tutup);
  }, [buka]);

  const pergi = (e: MouseEvent<HTMLAnchorElement>) => {
    const h = e.currentTarget.getAttribute("href")!;
    e.preventDefault();
    setBuka(false);
    history.replaceState(null, "", h);
    gulirKe(h);
  };

  const { latar, gelap } = NADA[bagian];
  const garis = "relative after:absolute after:inset-x-0 after:-bottom-1.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100";
  const tombolBahasa = (kelas: string) => (
    <button type="button" lang={bahasa === "id" ? "en" : "id"} onClick={ganti} className={`cursor-pointer ${kelas}`}>{bahasa === "id" ? "English" : "Indonesia"}</button>
  );

  return (
    <header className={`fixed inset-x-0 top-0 z-30 transition-colors duration-300 ${buka && bagian === "awal" ? "bg-kolam" : latar} ${gelap ? "text-white" : "text-tinta"}`}>
      <a href="#denah" onClick={pergi} className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-40 focus:bg-tinta focus:px-4 focus:py-2 focus:text-white">
        {t({ id: "Lewati animasi pembangunan", en: "Skip the construction animation" })}
      </a>
      <nav aria-label={t({ id: "Utama", en: "Main" })} className="wadah flex h-16 items-center justify-between md:grid md:h-22 md:grid-cols-[1fr_auto_1fr] md:gap-7">
        <a href="#awal" onClick={pergi} className="judul justify-self-start text-[1.6rem] md:text-[1.9rem]">Archava</a>
        <div className="hidden items-center gap-7 md:flex lg:gap-10">
          {TAUTAN.map(([h, n]) => (
            <a key={h} href={h} onClick={pergi} aria-current={h === `#${bagian}` ? "location" : undefined} className={`${garis} aria-[current=location]:after:scale-x-100`}>{t(n)}</a>
          ))}
        </div>
        <div className="flex items-center gap-4 justify-self-end md:gap-6 lg:gap-8">
          {tombolBahasa(`hidden md:block ${garis}`)}
          <a href="#konsultasi" onClick={pergi} className={`hidden px-5 py-2.5 font-medium transition-colors duration-300 min-[360px]:block ${gelap ? "bg-white text-tinta hover:bg-lampu" : "bg-kolam text-white hover:bg-tinta"}`}>{t({ id: "Konsultasi", en: "Get in touch" })}</a>
          <button type="button" aria-expanded={buka} aria-controls="menu-hp" aria-label={buka ? t({ id: "Tutup menu", en: "Close menu" }) : t({ id: "Buka menu", en: "Open menu" })} onClick={() => setBuka(!buka)} className="-mr-2.5 grid size-11 cursor-pointer place-items-center md:hidden">
            <span aria-hidden="true" className="relative block h-2.5 w-6">
              <span className={`absolute inset-x-0 top-0 h-0.5 bg-current transition-transform duration-300 ${buka ? "translate-y-1 rotate-45" : ""}`} />
              <span className={`absolute inset-x-0 bottom-0 h-0.5 bg-current transition-transform duration-300 ${buka ? "-translate-y-1 -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </nav>
      {buka && (
        <div id="menu-hp" className="wadah pb-8 pt-4 md:hidden">
          {TAUTAN.map(([h, n]) => (
            <a key={h} href={h} onClick={pergi} className="judul block border-t border-current/20 py-4 text-[1.9rem]">{t(n)}</a>
          ))}
          {tombolBahasa("mt-2 w-full border-t border-current/20 pt-5 text-left text-lg")}
        </div>
      )}
    </header>
  );
}
