"use client";

import { useState, type MouseEvent } from "react";
import { gulirKe } from "@/lib/gulir";

const TAUTAN = [
  ["#denah", "Keliling rumah"],
  ["#layanan", "Layanan"],
  ["#bahan", "Bahan"],
] as const;

export default function Navigasi() {
  const [buka, setBuka] = useState(false);
  const pergi = (e: MouseEvent<HTMLAnchorElement>) => {
    const t = e.currentTarget.getAttribute("href")!;
    e.preventDefault();
    setBuka(false);
    history.replaceState(null, "", t);
    gulirKe(t);
  };
  return (
    <header className="fixed inset-x-0 top-0 z-30 bg-kolam text-white">
      <a href="#denah" onClick={pergi} className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-40 focus:bg-tinta focus:px-4 focus:py-2 focus:text-white">
        Lewati animasi pembangunan
      </a>
      <nav aria-label="Utama" className="mx-auto flex h-15 max-w-[90rem] items-center justify-between px-5 md:px-10">
        <a href="#awal" onClick={pergi} className="judul text-[1.55rem]">Selasar</a>
        <div className="flex items-center gap-7">
          {TAUTAN.map(([h, n]) => (
            <a key={h} href={h} onClick={pergi} className="hidden underline-offset-6 hover:underline md:block">{n}</a>
          ))}
          <a href="#konsultasi" onClick={pergi} className="bg-lampu px-4 py-2 font-semibold text-tinta hover:bg-white">Mulai konsultasi</a>
          <button type="button" aria-expanded={buka} aria-controls="menu-hp" onClick={() => setBuka(!buka)} className="-mr-2 px-2 py-2 font-semibold md:hidden">
            {buka ? "Tutup" : "Menu"}
          </button>
        </div>
      </nav>
      {buka && (
        <div id="menu-hp" className="border-t border-white/20 px-5 pb-5 pt-2 md:hidden">
          {TAUTAN.map(([h, n]) => (
            <a key={h} href={h} onClick={pergi} className="judul block py-3 text-3xl">{n}</a>
          ))}
        </div>
      )}
    </header>
  );
}
