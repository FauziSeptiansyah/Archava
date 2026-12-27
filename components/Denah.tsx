"use client";

import { useState } from "react";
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
  const r = RUANG[i];
  return (
    <section id="denah" className="bg-batu">
      <div className="mx-auto max-w-[90rem] px-5 py-24 md:px-10 md:py-32">
        <h2 className="judul max-w-[18ch] text-[clamp(2.1rem,4.2vw,4rem)]">Keliling rumah yang baru saja Anda lihat</h2>
        <div className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-[6fr_7fr] lg:gap-14">
          <div>
            <svg viewBox="0 0 640 500" role="group" aria-label="Denah lantai dasar. Pilih ruang untuk melihat fotonya." className="w-full">
              {RUANG.map((q, n) => {
                const [x, y, w, h] = q.kotak;
                const pilih = n === i;
                return (
                  <g key={q.id} role="button" tabIndex={0} aria-pressed={pilih} aria-label={q.nama} onClick={() => setI(n)}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setI(n); } }}
                    className="group cursor-pointer outline-none">
                    <rect x={X(x)} y={Y(y)} width={w * 20} height={h * 20}
                      className={`transition-colors duration-200 group-focus-visible:stroke-tinta group-focus-visible:stroke-3 ${pilih ? "fill-kolam" : q.id === "kolam" ? "fill-air/45 group-hover:fill-air/70" : "fill-white group-hover:fill-air/25"}`} />
                    <text x={X(x + w / 2)} y={Y(y - h / 2)} textAnchor="middle" dominantBaseline="middle"
                      transform={q.id === "portal" ? `rotate(-90 ${X(x + w / 2)} ${Y(y - h / 2)})` : undefined}
                      className={`pointer-events-none text-[25px] font-semibold md:text-[17px] ${pilih ? "fill-white" : "fill-tinta"}`}>{q.nama}</text>
                  </g>
                );
              })}
              <rect x={X(-12.6)} y={Y(8.6)} width={6.1 * 20} height={7.2 * 20} className="fill-white" />
              <text x={X(-9.6)} y={Y(5)} textAnchor="middle" dominantBaseline="middle" className="fill-tinta/65 text-[21px] md:text-[15px]">Ruang kerja</text>
              <rect x={X(9)} y={Y(8.6)} width={2.6 * 20} height={8.2 * 20} className="fill-white" />
              {/* Tangga */}
              {Array.from({ length: 13 }, (_, n) => <line key={n} x1={X(-6)} x2={X(-4.75)} y1={Y(1.2 + n * 0.3)} y2={Y(1.2 + n * 0.3)} strokeWidth="1.2" className={i === 0 ? "stroke-white/70" : "stroke-tinta/45"} />)}
              <g strokeLinecap="square" className="pointer-events-none stroke-tinta" strokeWidth="8">
                {DINDING.map(([a, b, c, d]) => <line key={`${a},${b},${c},${d}`} x1={X(a)} y1={Y(b)} x2={X(c)} y2={Y(d)} />)}
              </g>
              <g className="pointer-events-none stroke-air" strokeWidth="3">
                {KACA.map(([a, b, c, d]) => <line key={`${a},${b},${c},${d}`} x1={X(a)} y1={Y(b)} x2={X(c)} y2={Y(d)} />)}
              </g>
              {/* Tepi lantai dua */}
              <rect x={X(-1.5)} y={Y(9)} width={16.7 * 20} height={12 * 20} fill="none" strokeDasharray="7 6" strokeWidth="1.5" className="pointer-events-none stroke-tinta/55" />
            </svg>
            <p className="mt-3 text-tinta/75">Garis putus-putus adalah tepi lantai dua.</p>
          </div>
          <figure>
            <div className="relative aspect-[3/2] overflow-hidden bg-kolam">
              {RUANG.map((q, n) => (
                <img key={q.id} src={`${gambar}/${q.foto}.jpg`} alt={n === i ? q.alt : ""} aria-hidden={n !== i} loading="lazy" decoding="async"
                  className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${n === i ? "opacity-100" : "opacity-0"}`} />
              ))}
            </div>
            <figcaption aria-live="polite" className="mt-5 grid gap-x-10 gap-y-1 md:grid-cols-[14rem_1fr]">
              <div>
                <h3 className="judul text-[1.6rem]">{r.nama}</h3>
                <p className="font-semibold">{r.ukuran}</p>
              </div>
              <p className="max-w-[46ch] md:pt-1.5">{r.isi}</p>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
