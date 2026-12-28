"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { JUMLAH, LEBAR, TINGGI, alamatFrame, urutanMuat } from "@/lib/frame";
import { gulirKe, kurangiGerak } from "@/lib/gulir";
import { useBahasa } from "@/lib/bahasa";
import { TAHAP, tahapAktif } from "@/lib/tahap";

/** Titik fokus mendatar (0–1) saat gambar dipotong di layar tegak. */
const FOKUS: [number, number][] = [[0, 0.42], [0.21, 0.5], [0.555, 0.5], [0.644, 0.52], [0.879, 0.5], [1, 0.52]];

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
  const { t } = useBahasa();
  const kini = TAHAP[Math.max(0, aktif)];

  useEffect(() => {
    const el = bagian.current!;
    const cv = kanvas.current!;
    const ctx = cv.getContext("2d", { alpha: false })!;
    gsap.registerPlugin(ScrollTrigger);
    const diam = kurangiGerak();
    const nilai = { p: 0 };
    const jaringan = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const hemat = !!jaringan?.saveData || /2g|3g/.test(jaringan?.effectiveType ?? "") || window.innerWidth < 640;
    let batal = false;
    let terakhir = "";

    /*
     * Berkas frame disimpan apa adanya, dan hanya yang dekat posisi scroll yang dibongkar jadi gambar.
     * Pembongkaran berjalan di latar, jadi menggambar ke canvas tidak pernah menunggu.
     */
    const berkas: (Blob | undefined)[] = new Array(JUMLAH);
    const gambar = new Map<number, ImageBitmap>();
    const dibongkar = new Set<number>();
    const JANGKAUAN = hemat ? 6 : 12;
    const JANGKAR = hemat ? 40 : 20; // tiap sekian frame tetap disimpan, untuk lompatan jauh
    let pusat = 0;
    let arah = 1;
    const perlu = (i: number) => i % JANGKAR === 0 || Math.abs(i - pusat) <= JANGKAUAN;

    const bongkar = () => {
      for (const [i, g] of gambar) if (!perlu(i)) { g.close(); gambar.delete(i); }
      while (dibongkar.size < 3 && !batal) {
        let pilih = -1, jarak = Infinity;
        for (let i = 0; i < JUMLAH; i++) {
          if (!berkas[i] || gambar.has(i) || dibongkar.has(i) || !perlu(i)) continue;
          // Frame di arah gulir didahulukan.
          const d = Math.abs(i - pusat) * ((i - pusat) * arah < 0 ? 2 : 1);
          if (d < jarak) { jarak = d; pilih = i; }
        }
        if (pilih < 0) return;
        const i = pilih;
        dibongkar.add(i);
        createImageBitmap(berkas[i]!).then((g) => {
          dibongkar.delete(i);
          if (batal || !perlu(i)) g.close();
          else { gambar.set(i, g); setSiap(true); gambarkan(); }
        }, () => {
          // Berkas rusak dilewati; frame terdekat yang dipakai.
          dibongkar.delete(i);
          berkas[i] = undefined;
        }).then(() => { if (!batal) bongkar(); });
      }
    };

    /** Frame yang siap digambar dan paling dekat dengan indeks yang diminta. */
    const terdekat = (i: number) => {
      let pilih = -1;
      for (const k of gambar.keys()) if (pilih < 0 || Math.abs(k - i) < Math.abs(pilih - i)) pilih = k;
      return pilih;
    };

    const gambarkan = () => {
      const tuju = Math.round(nilai.p * (JUMLAH - 1));
      if (tuju !== pusat) { arah = Math.sign(tuju - pusat); pusat = tuju; bongkar(); }
      const i = terdekat(tuju);
      if (i < 0) return;
      const kunci = `${i}/${cv.width}x${cv.height}`;
      if (kunci === terakhir) return;
      terakhir = kunci;
      const s = Math.max(cv.width / LEBAR, cv.height / TINGGI);
      const w = LEBAR * s, h = TINGGI * s;
      ctx.drawImage(gambar.get(i)!, (cv.width - w) * fokusDi(nilai.p), (cv.height - h) / 2, w, h);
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
        const k = Math.min(1, p / 0.019);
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
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true },
        });

    lompat.current = (p) => {
      if (diam) { nilai.p = p; terapkan(); return; }
      gulirKe(el.offsetTop + p * (el.offsetHeight - window.innerHeight), 2.2);
    };

    /* Muat beberapa frame sekaligus, dari yang jarang ke yang rapat. */
    const antre = urutanMuat(JUMLAH, hemat ? 2 : 1);
    const ambil = async (): Promise<void> => {
      const i = antre.shift();
      if (i === undefined || batal) return;
      try {
        const jawab = await fetch(alamatFrame(hemat ? `${frame}/kecil` : frame, i));
        if (!jawab.ok) throw new Error(String(jawab.status));
        berkas[i] = await jawab.blob();
        if (batal) return;
        bongkar();
      } catch {
        // Satu frame gagal tidak menghentikan animasi; frame terdekat yang dipakai.
      }
      return ambil();
    };
    ambil().then(() => { for (let k = 0; k < 6; k++) void ambil(); });

    return () => {
      batal = true;
      for (const g of gambar.values()) g.close();
      gambar.clear();
      gerak?.scrollTrigger?.kill();
      gerak?.kill();
      ro.disconnect();
    };
  }, [frame]);

  return (
    <section id="awal" ref={bagian} aria-label={t({ id: "Empat belas bulan pembangunan", en: "Fourteen months of construction" })} className="relative h-[1100svh] bg-kolam motion-reduce:h-svh md:h-[1560svh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="relative size-full">
          <canvas ref={kanvas} role="img" aria-label={t({ id: "Animasi rumah modern yang dibangun dari kavling kosong di tengah perumahan sampai siap huni", en: "Animation of a modern house being built, from an empty plot in a residential estate to move-in ready" })}
            className={`absolute inset-0 size-full transition-opacity duration-700 ${siap ? "opacity-100" : "opacity-0"}`} />
          {/* Langit digelapkan sedikit supaya header putih terbaca di semua frame. */}
          <div aria-hidden="true" className="tirai-atas absolute inset-x-0 top-0 h-48" />
          <div ref={pembuka} className="tirai-judul wadah absolute inset-x-0 top-0 pb-28 pt-26 text-white md:pb-44 md:pt-36">
            <h1 className="judul text-[clamp(2.35rem,3.9vw,6rem)] lg:whitespace-nowrap">{t({ id: "Dari kavling kosong sampai lampunya menyala", en: "From an empty plot to the lights coming on" })}</h1>
          </div>

          <div className="tirai absolute inset-x-0 bottom-0 pb-5 pt-20 text-white md:pb-6">
            <div className="wadah">
              <p aria-live="polite" className={`mb-3 flex items-baseline justify-between md:sr-only ${aktif < 0 ? "invisible" : ""}`}>
                <span className="judul text-[1.35rem]">{t(kini.nama)}</span> <span className="text-white/85">{t(kini.bulan)}</span>
              </p>
              <ol className="flex gap-2 md:gap-5">
                {TAHAP.map((x, i) => (
                  <li key={x.id} className="flex-1">
                    <button type="button" onClick={() => lompat.current((x.mulai + x.selesai * 2) / 3)} aria-label={`${t({ id: "Lihat tahap", en: "Go to stage" })} ${t(x.nama)}`} aria-current={i === aktif ? "step" : undefined} className="group block w-full cursor-pointer py-3 text-left">
                      <span className="block h-0.5 overflow-hidden bg-white/35 group-hover:bg-white/60">
                        <span ref={(n) => { isian.current[i] = n; }} style={{ transform: "scaleX(0)" }} className="block h-full origin-left bg-white" />
                      </span>
                      <span className={`mt-3 hidden transition-opacity duration-300 md:block ${i === aktif ? "" : "opacity-85 group-hover:opacity-100"}`}>{t(x.nama)}</span>
                      <span className={`hidden text-[0.95rem] text-white/85 transition-opacity duration-300 md:block ${i === aktif ? "" : "opacity-0"}`}>{t(x.bulan)}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
