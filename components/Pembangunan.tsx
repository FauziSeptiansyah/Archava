"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { JUMLAH, LEBAR, TINGGI, alamatFrame, urutanMuat } from "@/lib/frame";
import { gulirKe, kurangiGerak } from "@/lib/gulir";
import { TAHAP, tahapAktif } from "@/lib/tahap";

/** Titik fokus mendatar (0–1) saat gambar dipotong di layar tegak. */
const FOKUS: [number, number][] = [[0, 0.42], [0.3, 0.5], [0.5, 0.5], [0.62, 0.5], [0.72, 0.5], [0.8, 0.52], [0.92, 0.5], [1, 0.52]];

function fokusDi(p: number) {
  for (let i = 1; i < FOKUS.length; i++) {
    const [a, x] = FOKUS[i - 1], [b, y] = FOKUS[i];
    if (p <= b) return x + (y - x) * ((p - a) / (b - a));
  }
  return 0.5;
}

export default function Pembangunan({ frame }: { frame: string }) {
  const bagian = useRef<HTMLElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const pembuka = useRef<HTMLDivElement>(null);
  const isian = useRef<(HTMLSpanElement | null)[]>([]);
  const lompat = useRef<(p: number) => void>(() => {});
  const [aktif, setAktif] = useState(-1);
  const [siap, setSiap] = useState(false);

  useEffect(() => {
    const el = bagian.current!;
    const cv = kanvas.current!;
    const ctx = cv.getContext("2d", { alpha: false })!;
    gsap.registerPlugin(ScrollTrigger);
    const diam = kurangiGerak();
    const nilai = { p: 0 };
    const gambar: (HTMLImageElement | undefined)[] = new Array(JUMLAH);
    let batal = false;
    let terakhir = "";

    /** Frame yang sudah dimuat dan paling dekat dengan indeks yang diminta. */
    const terdekat = (i: number) => {
      for (let d = 0; d < JUMLAH; d++) {
        if (gambar[i - d]) return i - d;
        if (gambar[i + d]) return i + d;
      }
      return -1;
    };

    const gambarkan = () => {
      const i = terdekat(Math.round(nilai.p * (JUMLAH - 1)));
      if (i < 0) return;
      const kunci = `${i}/${cv.width}x${cv.height}`;
      if (kunci === terakhir) return;
      terakhir = kunci;
      const s = Math.max(cv.width / LEBAR, cv.height / TINGGI);
      const w = LEBAR * s, h = TINGGI * s;
      ctx.drawImage(gambar[i]!, (cv.width - w) * fokusDi(nilai.p), (cv.height - h) / 2, w, h);
    };

    const terapkan = () => {
      const p = nilai.p;
      gambarkan();
      setAktif(tahapAktif(p));
      TAHAP.forEach((t, i) => {
        const s = isian.current[i];
        if (s) s.style.transform = `scaleX(${Math.min(1, Math.max(0, (p - t.mulai) / (t.selesai - t.mulai)))})`;
      });
      const h = pembuka.current;
      if (h) {
        const k = Math.min(1, p / 0.05);
        h.style.opacity = String(1 - k);
        h.style.transform = `translateY(${-k * 60}px)`;
        h.style.visibility = k >= 1 ? "hidden" : "visible";
      }
    };

    const ukur = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(cv.clientWidth * d);
      cv.height = Math.round(cv.clientHeight * d);
      ctx.imageSmoothingQuality = "high";
      terakhir = "";
      gambarkan();
    };
    const ro = new ResizeObserver(ukur);
    ro.observe(cv);

    const gerak = diam
      ? null
      : gsap.to(nilai, {
          p: 1, ease: "none", onUpdate: terapkan,
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.5 },
        });

    lompat.current = (p) => {
      if (diam) { nilai.p = p; terapkan(); return; }
      gulirKe(el.offsetTop + p * (el.offsetHeight - window.innerHeight), 2.2);
    };

    /* Muat beberapa frame sekaligus, dari yang jarang ke yang rapat. */
    const jaringan = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const hemat = !!jaringan?.saveData || /2g|3g/.test(jaringan?.effectiveType ?? "") || window.innerWidth < 640;
    const antre = urutanMuat(JUMLAH, hemat ? 2 : 1);
    const ambil = async (): Promise<void> => {
      const i = antre.shift();
      if (i === undefined || batal) return;
      const im = new Image();
      im.decoding = "async";
      im.src = alamatFrame(frame, i);
      try {
        await im.decode();
        if (batal) return;
        gambar[i] = im;
        setSiap(true);
        gambarkan();
      } catch {
        // Satu frame gagal tidak menghentikan animasi; frame terdekat yang dipakai.
      }
      return ambil();
    };
    ambil().then(() => { for (let k = 0; k < 6; k++) void ambil(); });

    return () => {
      batal = true;
      gerak?.scrollTrigger?.kill();
      gerak?.kill();
      ro.disconnect();
    };
  }, [frame]);

  const t = TAHAP[Math.max(0, aktif)];

  return (
    <section id="awal" ref={bagian} aria-label="Empat belas bulan pembangunan" className="relative h-[700svh] bg-kolam motion-reduce:h-svh md:h-[900svh]">
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden pt-15">
        <div className="relative min-h-0 flex-1">
          <canvas ref={kanvas} role="img" aria-label="Animasi rumah modern yang dibangun dari kavling kosong di tengah perumahan sampai siap huni"
            className={`absolute inset-0 size-full transition-opacity duration-700 ${siap ? "opacity-100" : "opacity-0"}`} />
          <div ref={pembuka} className="absolute inset-x-0 top-0 mx-auto max-w-[90rem] px-5 pt-7 md:px-10 md:pt-10">
            <h1 className="judul max-w-[13ch] text-[clamp(2.1rem,4.7vw,4.9rem)] md:max-w-[21ch]">Dari kavling kosong sampai lampunya menyala</h1>
          </div>
        </div>

        {/* Papan tahap */}
        <div className="shrink-0 bg-kolam text-white">
          <div className="mx-auto grid max-w-[90rem] items-center gap-x-10 gap-y-1 px-5 py-4 md:h-32 md:grid-cols-[15rem_1fr_minmax(20rem,36rem)] md:px-10">
            <div aria-live="polite" className="contents">
              <div className="flex items-baseline justify-between gap-4 md:block">
                <h2 className="judul text-[1.6rem] md:text-[1.9rem]">{aktif < 0 ? "Kavling" : t.nama}</h2>
                <p className="shrink-0 font-semibold text-lampu">{aktif < 0 ? "Gulir untuk mulai" : t.bulan}</p>
              </div>
              <p className="min-h-[4.9rem] max-w-[48ch] text-white/90 md:min-h-0">
                {aktif < 0 ? "Selasar merancang dan membangun rumah. Ini empat belas bulan pengerjaannya." : t.isi}
              </p>
            </div>
            <ol className="flex gap-1.5">
              {TAHAP.map((x, i) => (
                <li key={x.id} className="flex-1">
                  <button type="button" onClick={() => lompat.current((x.mulai + x.selesai * 2) / 3)} aria-label={`Lihat tahap ${x.nama}`} aria-current={i === aktif ? "step" : undefined} className="group block w-full cursor-pointer py-4">
                    <span className="block h-1.5 overflow-hidden bg-white/25 group-hover:bg-white/50">
                      <span ref={(n) => { isian.current[i] = n; }} style={{ transform: "scaleX(0)" }} className="block h-full origin-left bg-lampu" />
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
