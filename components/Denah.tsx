"use client";

import { useState } from "react";
import { useBahasa } from "@/lib/bahasa";
import { RUANG } from "@/lib/denah";

const X = (x: number) => (x + 14.5) * 20;
const Y = (y: number) => (10.5 - y) * 20;

/** Dinding lantai dasar: x1, y1, x2, y2 dalam meter. */
const DINDING: [number, number, number, number][] = [
  [-13, 1.2, -12, 1.2], [-8, 1.2, -6.5, 1.2], [-12.8, 1, -12.8, 9], [-13, 8.8, -6.5, 8.8],
  [-6.25, -2.2, -6.25, 9], [-1.75, -2.2, -1.75, 0.2], [-1.75, 4.2, -1.75, 9],
  [9, 0.2, 12, 0.2], [11.8, 0, 11.8, 9], [-1.5, 8.8, 1, 8.8], [8, 8.8, 12, 8.8], [8.8, 0.6, 8.8, 8.6],
];
const KACA: [number, number, number, number][] = [[-12, 1.2, -8, 1.2], [-6, -0.75, -2, -0.75], [-6, 8.8, -2, 8.8], [-1.5, 0.1, 5.5, 0.1], [7.25, 0.1, 9, 0.1], [1, 8.8, 8, 8.8]];

export default function Denah({ gambar }: { gambar: string }) {
  const [i, setI] = useState(1);
  const { t } = useBahasa();
  const r = RUANG[i];
  return (
    <section id="denah" className="grid bg-tinta text-white lg:min-h-svh lg:grid-cols-[62fr_38fr] lg:grid-rows-[auto_1fr_auto]">
      <h2 className="judul judul-bagian px-(--tepi) pb-10 pt-28 lg:col-start-2 lg:pb-0 lg:pl-[clamp(2rem,4vw,5rem)] lg:pt-36">{t({ id: "Keliling rumah", en: "House tour" })}</h2>

      <div className="relative aspect-[3/2] overflow-hidden lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:aspect-auto">
        {RUANG.map((q, n) => (
          <img key={q.id} src={`${gambar}/${q.foto}.jpg`} alt={n === i ? t(q.alt) : ""} aria-hidden={n !== i} loading="lazy" decoding="async"
            className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${n === i ? "opacity-100" : "opacity-0"}`} />
        ))}
      </div>

      <div className="self-center px-(--tepi) pt-10 lg:col-start-2 lg:py-10 lg:pl-[clamp(2rem,4vw,5rem)]">
        <svg viewBox="26 26 596 456" role="group" aria-label={t({ id: "Denah lantai dasar. Pilih ruang untuk melihat fotonya.", en: "Ground floor plan. Select a room to see its photo." })} className="w-full lg:max-h-[52svh]">
          {RUANG.map((q, n) => {
            const [x, y, w, h] = q.kotak;
            const pilih = n === i;
            return (
              <g key={q.id} role="button" tabIndex={0} aria-pressed={pilih} aria-label={t(q.nama)} onClick={() => setI(n)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setI(n); } }}
                className="group cursor-pointer outline-none">
                {/* Ruang yang dipilih menyala seperti lampunya dinyalakan. */}
                <rect x={X(x)} y={Y(y)} width={w * 20} height={h * 20}
                  className={`transition-colors duration-500 group-focus-visible:stroke-white group-focus-visible:stroke-3 ${pilih ? "fill-lampu" : q.id === "kolam" ? "fill-air/35 group-hover:fill-air/60" : "fill-white/8 group-hover:fill-white/20"}`} />
                <text x={X(x + w / 2)} y={Y(y - h / 2) + (q.id === "teras" ? 26 : 0)} textAnchor="middle" dominantBaseline="middle"
                  transform={q.id === "portal" ? `rotate(-90 ${X(x + w / 2)} ${Y(y - h / 2)})` : undefined}
                  className={`pointer-events-none text-[25px] font-medium transition-colors duration-500 md:text-[20px] ${pilih ? "fill-tinta" : "fill-white"}`}>{t(q.nama)}</text>
              </g>
            );
          })}
          {/* Tangga */}
          {Array.from({ length: 13 }, (_, n) => <line key={n} x1={X(-6)} x2={X(-4.75)} y1={Y(1.2 + n * 0.3)} y2={Y(1.2 + n * 0.3)} strokeWidth="1.2" className={`pointer-events-none ${i === 0 ? "stroke-tinta/60" : "stroke-white/40"}`} />)}
          <g strokeLinecap="square" className="pointer-events-none stroke-white" strokeWidth="4">
            {DINDING.map(([a, b, c, d]) => <line key={`${a},${b},${c},${d}`} x1={X(a)} y1={Y(b)} x2={X(c)} y2={Y(d)} />)}
          </g>
          <g className="pointer-events-none stroke-air" strokeWidth="3">
            {KACA.map(([a, b, c, d]) => <line key={`${a},${b},${c},${d}`} x1={X(a)} y1={Y(b)} x2={X(c)} y2={Y(d)} />)}
          </g>
        </svg>
      </div>

      <div aria-live="polite" className="px-(--tepi) pb-20 pt-8 lg:col-start-2 lg:min-h-48 lg:pb-14 lg:pl-[clamp(2rem,4vw,5rem)] lg:pt-0">
        <div className="flex items-baseline justify-between gap-6 border-t border-white/25 pt-5">
          <h3 className="judul text-[clamp(1.5rem,1.9vw,2.1rem)]">{t(r.nama)}</h3>
          <p className="shrink-0 text-white/75">{t(r.ukuran)}</p>
        </div>
        <p className="mt-2 max-w-[46ch] text-white/85">{t(r.isi)}</p>
      </div>
    </section>
  );
}
