"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { JUMLAH, LEBAR, TINGGI, alamatFrame, alamatPeta, urutanMuat, type PetaGerak } from "@/lib/frame";
import { gulirKe, kurangiGerak } from "@/lib/gulir";
import { buatPelukis, type Petak } from "@/lib/pelukis";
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
    gsap.registerPlugin(ScrollTrigger);
    const diam = kurangiGerak();
    const nilai = { p: 0 };
    const jaringan = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const hemat = !!jaringan?.saveData || /2g|3g/.test(jaringan?.effectiveType ?? "") || window.innerWidth < 640;
    let batal = false;
    let terakhir = "";

    const LANGKAH = hemat ? 2 : 1;
    const dasar = hemat ? `${frame}/kecil` : frame;
    const pelukis = buatPelukis(cv, () => { terakhir = ""; gambarkan(); });

    /*
     * Berkas frame disimpan apa adanya, dan hanya yang dekat posisi scroll yang dibongkar jadi gambar.
     * Pembongkaran berjalan di latar, jadi menggambar ke canvas tidak pernah menunggu.
     */
    const berkas: (Blob | undefined)[] = new Array(JUMLAH);
    const gambar = new Map<number, ImageBitmap>();
    const dibongkar = new Set<number>();
    const SEKALIGUS = Math.min(6, Math.max(2, Math.floor((navigator.hardwareConcurrency || 4) / 2)));
    const JANGKAUAN = 12;
    const JANGKAR = hemat ? 40 : 20; // tiap sekian frame tetap disimpan, untuk lompatan jauh
    let pusat = 0;
    let depan = 0; // perkiraan posisi sesaat lagi, supaya frame yang dibongkar tidak keburu lewat
    let arah = 1;
    let posisi = 0, waktu = 0, laju = 0;
    let ngebut = false; // saat digulir cepat cukup frame genap, supaya pembongkaran tidak tertinggal
    let kotor = false;
    const perlu = (i: number) => {
      if (i % JANGKAR === 0) return true;
      const d = (i - pusat) * arah; // positif berarti di depan arah gulir
      return ngebut ? d >= -4 && d <= JANGKAUAN * 2 - 4 : Math.abs(d) <= JANGKAUAN;
    };

    const bongkar = () => {
      for (const [i, g] of gambar) if (!perlu(i)) { g.close(); gambar.delete(i); }
      while (dibongkar.size < (ngebut ? SEKALIGUS + 2 : SEKALIGUS) && !batal) {
        let pilih = -1, jarak = Infinity;
        for (let i = 0; i < JUMLAH; i++) {
          if (!berkas[i] || gambar.has(i) || dibongkar.has(i) || !perlu(i)) continue;
          if (ngebut && (i % 2 || (i - pusat) * arah < -1)) continue;
          // Frame di arah gulir didahulukan.
          const d = Math.abs(i - depan) * ((i - depan) * arah < 0 ? 2 : 1);
          if (d < jarak) { jarak = d; pilih = i; }
        }
        if (pilih < 0) return;
        const i = pilih;
        dibongkar.add(i);
        createImageBitmap(berkas[i]!).then((g) => {
          dibongkar.delete(i);
          if (batal || !perlu(i)) g.close();
          else { gambar.set(i, g); setSiap(true); kotor = true; }
        }, () => {
          // Berkas rusak dilewati; frame terdekat yang dipakai.
          dibongkar.delete(i);
          berkas[i] = undefined;
        }).then(() => { if (!batal) bongkar(); });
      }
    };

    /* Peta gerak dimuat per lembar, mulai dari yang dekat posisi scroll. */
    const buatPeta = (alamat: string, langkah: number, geser: number) => {
      let isi: PetaGerak | null = null;
      const siapPakai = new Set<number>();
      const diminta = new Set<number>();
      const muat = () => {
        if (!isi) return;
        const per = isi.kolom * isi.baris, banyak = Math.ceil(isi.skala.length / per);
        const kini = Math.floor(pusat / langkah / per);
        for (const n of [kini, kini + arah, kini - arah]) {
          if (n < 0 || n >= banyak || diminta.has(n)) continue;
          diminta.add(n);
          fetch(alamatPeta(alamat, n))
            .then((j) => { if (!j.ok) throw new Error(String(j.status)); return j.blob(); })
            .then((b) => createImageBitmap(b, { colorSpaceConversion: "none", premultiplyAlpha: "none" }))
            .then((g) => {
              if (batal) return g.close();
              pelukis.pasangPeta(geser + n, g);
              siapPakai.add(n);
              kotor = true;
            }).catch(() => {}); // tanpa peta, frame terdekat yang dipakai
        }
      };
      if (pelukis.sela && !diam) {
        fetch(`${alamat}/gerak/gerak.json`).then((j) => (j.ok ? j.json() : null)).then((j: PetaGerak | null) => {
          // Peta dari render lama tidak dipakai.
          if (batal || j?.skala.length !== Math.floor((JUMLAH - 1) / langkah)) return;
          isi = j;
          muat();
        }).catch(() => {});
      }
      const petak = (n: number): Petak | undefined => {
        if (!isi || n >= isi.skala.length) return;
        const { kolom, baris, skala } = isi, per = kolom * baris, lembar = Math.floor(n / per), k = n % per;
        if (!siapPakai.has(lembar)) return;
        return { lembar: geser + lembar, x: (k % kolom) / kolom, y: Math.floor(k / kolom) / baris, lebar: 1 / kolom, tinggi: 1 / baris, skala: skala[n] };
      };
      return { langkah, muat, petak };
    };
    // Peta dua langkah juga dipakai di layar besar saat digulir cepat.
    const daftarPeta = [...(hemat ? [] : [buatPeta(frame, 1, 0)]), buatPeta(`${frame}/kecil`, 2, 1000)];

    /** Frame yang siap digambar dan paling dekat dengan posisi yang diminta. */
    const terdekat = (x: number) => {
      let pilih = -1;
      for (const k of gambar.keys()) if (pilih < 0 || Math.abs(k - x) < Math.abs(pilih - x)) pilih = k;
      return pilih;
    };

    let tampil = -Infinity; // posisi yang sedang terlihat di canvas
    const henti = { k: 0 }; // 1 saat scroll berhenti: gambar menetap di frame asli yang tajam
    const gambarkan = () => {
      kotor = false;
      const asli = nilai.p * (JUMLAH - 1);
      const tuju = Math.round(asli);
      if (tuju !== pusat) { arah = Math.sign(tuju - pusat); pusat = tuju; bongkar(); daftarPeta.forEach((d) => d.muat()); }
      const x = asli + (Math.round(asli / LANGKAH) * LANGKAH - asli) * henti.k;

      for (const { langkah, petak } of daftarPeta) {
        const i = Math.floor(x / langkah) * langkah;
        const a = gambar.get(i), b = gambar.get(i + langkah), p = petak(i / langkah);
        if (!a || !b || !p) continue;
        const kunci = x.toFixed(3);
        if (kunci === terakhir) return;
        terakhir = kunci;
        tampil = x;
        pelukis.lukis({ i, g: a }, fokusDi(nilai.p), { i: i + langkah, g: b }, (x - i) / langkah, p);
        return;
      }
      const k = terdekat(x);
      // Jangan mundur ke frame yang lebih jauh daripada yang sudah terlihat.
      if (k < 0 || (terakhir && Math.abs(k - x) >= Math.abs(tampil - x))) return;
      terakhir = `${k}`;
      tampil = k;
      pelukis.lukis({ i: k, g: gambar.get(k)! }, fokusDi(nilai.p));
    };
    const detak = () => { if (kotor) gambarkan(); };
    gsap.ticker.add(detak);
    const menetap = gsap.to(henti, { k: 1, duration: 0.5, delay: 0.12, ease: "sine.inOut", paused: true, onUpdate: () => { kotor = true; } });

    const catatLaju = () => {
      const kini = performance.now(), x = nilai.p * (JUMLAH - 1), dt = kini - waktu;
      laju = dt > 100 ? 0 : laju * 0.7 + ((x - posisi) / Math.max(dt, 1)) * 0.3;
      posisi = x;
      waktu = kini;
      depan = x + Math.max(-8, Math.min(8, laju * 50));
      ngebut = Math.abs(laju) > (ngebut ? 0.03 : 0.045);
      // Lepas pelan dari posisi menetap, lalu tunggu scroll berhenti lagi.
      const lepas = henti.k * 0.8;
      menetap.pause();
      henti.k = lepas < 0.01 ? 0 : lepas;
      menetap.invalidate().restart(true);
    };

    const terapkan = () => {
      const p = nilai.p;
      catatLaju();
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
      // Canvas tidak perlu lebih rapat daripada gambarnya.
      const kali = hemat ? 1280 / LEBAR : 1;
      const muat = 1 / Math.max(cv.clientWidth / (LEBAR * kali), cv.clientHeight / (TINGGI * kali), 1e-6);
      const d = Math.min(window.devicePixelRatio || 1, 2, Math.max(1, muat));
      cv.width = Math.round(cv.clientWidth * d);
      cv.height = Math.round(cv.clientHeight * d);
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

    /* Muat beberapa frame sekaligus: yang jarang dulu untuk seluruh animasi, lalu yang dekat posisi scroll. */
    const antre = urutanMuat(JUMLAH, LANGKAH);
    let jarang = Math.ceil(JUMLAH / 16);
    const ambil = async () => {
      while (antre.length && !batal) {
        let k = 0;
        if (jarang > 0) jarang--;
        else {
          const biaya = (i: number) => Math.abs(i - pusat) * ((i - pusat) * arah < 0 ? 3 : 1);
          for (let j = 1; j < antre.length; j++) if (biaya(antre[j]) < biaya(antre[k])) k = j;
        }
        const [i] = antre.splice(k, 1);
        try {
          const jawab = await fetch(alamatFrame(dasar, i));
          if (!jawab.ok) throw new Error(String(jawab.status));
          berkas[i] = await jawab.blob();
          if (!batal) bongkar();
        } catch {
          // Satu frame gagal tidak menghentikan animasi; frame terdekat yang dipakai.
        }
      }
    };
    for (let k = 0; k < 6; k++) void ambil();

    return () => {
      batal = true;
      for (const g of gambar.values()) g.close();
      gambar.clear();
      pelukis.buang();
      gsap.ticker.remove(detak);
      menetap.kill();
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
