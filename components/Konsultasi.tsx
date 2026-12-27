"use client";

import { useRef, useState, type FormEvent } from "react";
import { useBahasa } from "@/lib/bahasa";
import type { Dua } from "@/lib/dua";
import { periksa, type Galat, type IsianKonsultasi } from "@/lib/konsultasi";

const KOSONG: IsianKonsultasi = { nama: "", whatsapp: "", lokasi: "", tahap: "Sudah punya kavling", cerita: "" };
const GAGAL: Dua = { id: "Belum terkirim. Periksa koneksi, lalu tekan Kirim cerita lagi.", en: "Not sent. Check your connection, then press Send again." };
/** Nilai yang dikirim tetap bahasa Indonesia, supaya datanya seragam. */
const POSISI: Dua[] = [
  { id: "Sudah punya kavling", en: "I already have a plot" },
  { id: "Masih mencari kavling", en: "Still looking for a plot" },
  { id: "Sudah punya gambar", en: "I already have drawings" },
  { id: "Mau renovasi", en: "I want to renovate" },
];
const kelas = "scroll-mt-36 mt-1.5 block w-full border-b border-white/45 bg-transparent py-3 text-lg text-white placeholder:text-white/55 focus:border-lampu focus:outline-none aria-invalid:border-lampu";

export default function Konsultasi({ gambar, pratinjau }: { gambar: string; pratinjau: boolean }) {
  const [d, setD] = useState(KOSONG);
  const [galat, setGalat] = useState<Galat>({});
  const [status, setStatus] = useState<"isi" | "kirim" | "terkirim" | "gagal">("isi");
  const [pesan, setPesan] = useState(GAGAL);
  const { t } = useBahasa();
  const form = useRef<HTMLFormElement>(null);

  const ubah = (k: keyof IsianKonsultasi) => (e: { target: { value: string } }) => {
    setD({ ...d, [k]: e.target.value });
    if (galat[k]) setGalat({ ...galat, [k]: undefined });
  };

  const kirim = async (e: FormEvent) => {
    e.preventDefault();
    const g = periksa(d);
    setGalat(g);
    const pertama = Object.keys(g)[0];
    if (pertama) { form.current?.querySelector<HTMLElement>(`[name=${pertama}]`)?.focus(); return; }
    setStatus("kirim");
    setPesan(GAGAL);
    try {
      if (!pratinjau) {
        const res = await fetch("/api/konsultasi", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
        if (res.status === 429) {
          const menit = Math.ceil(Number(res.headers.get("Retry-After") ?? 600) / 60);
          setPesan({ id: `Terlalu banyak kiriman. Coba lagi ${menit} menit lagi.`, en: `Too many messages. Try again in ${menit} min.` });
        }
        if (!res.ok) throw new Error(String(res.status));
      }
      setStatus("terkirim");
      setD(KOSONG);
    } catch {
      setStatus("gagal");
    }
  };

  const kolom = (k: "nama" | "whatsapp" | "lokasi", label: string, lain: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label htmlFor={k} className="text-white/85">{label}</label>
      <input id={k} name={k} value={d[k]} onChange={ubah(k)} aria-invalid={!!galat[k]} aria-describedby={galat[k] ? `${k}-galat` : undefined} className={kelas} {...lain} />
      {galat[k] && <p id={`${k}-galat`} className="mt-1.5 text-lampu">{t(galat[k])}</p>}
    </div>
  );

  return (
    <section id="konsultasi" className="bg-kolam text-white">
      <div className="grid lg:min-h-svh lg:grid-cols-[5fr_7fr]">
        <div className="relative flex min-h-[70svh] flex-col justify-end overflow-hidden">
          <img src={`${gambar}/kolam.jpg`} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover object-[60%_50%]" />
          <div className="tirai relative px-(--tepi) pb-12 pt-40 lg:pb-16 lg:pr-12">
            <h2 className="judul judul-bagian">{t({ id: "Ceritakan kavling Anda", en: "Tell us about your plot" })}</h2>
            <p className="mt-5 max-w-[42ch] text-lg">{t({ id: "Belum punya gambar atau anggaran pasti juga tidak apa-apa. Lokasi dan kebutuhan keluarga sudah cukup untuk memulai.", en: "No drawings or fixed budget yet? That is fine. Your location and what your family needs are enough to start." })}</p>
          </div>
        </div>
        <div className="self-center px-(--tepi) py-16 lg:pb-16 lg:pl-[clamp(3rem,6vw,7rem)] lg:pt-32">
        {status === "terkirim" ? (
          <div role="status" className="self-start">
            <h3 className="judul text-[2.2rem]">{t(pratinjau ? { id: "Form berfungsi", en: "The form works" } : { id: "Cerita Anda terkirim", en: "Your message is sent" })}</h3>
            <p className="mt-3 max-w-[42ch] text-lg text-white/85">{t(pratinjau ? { id: "Ini versi pratinjau, jadi datanya tidak dikirim ke mana pun.", en: "This is a preview, so nothing was sent anywhere." } : { id: "Kami akan menghubungi Anda lewat WhatsApp.", en: "We will contact you on WhatsApp." })}</p>
            <button type="button" onClick={() => setStatus("isi")} className="mt-6 cursor-pointer font-semibold underline underline-offset-6">{t({ id: "Kirim cerita lain", en: "Send another message" })}</button>
          </div>
        ) : (
          <form ref={form} onSubmit={kirim} noValidate className="grid gap-x-10 gap-y-9 md:grid-cols-2">
            {kolom("nama", t({ id: "Nama", en: "Name" }), { autoComplete: "name" })}
            {kolom("whatsapp", t({ id: "Nomor WhatsApp", en: "WhatsApp number" }), { type: "tel", autoComplete: "tel", placeholder: "08…" })}
            {kolom("lokasi", t({ id: "Lokasi kavling", en: "Plot location" }), { placeholder: t({ id: "Kota atau kecamatan", en: "City or district" }) })}
            <div>
              <label htmlFor="tahap" className="text-white/85">{t({ id: "Posisi sekarang", en: "Where you are now" })}</label>
              <select id="tahap" name="tahap" value={d.tahap} onChange={ubah("tahap")} className={`${kelas} [&>option]:text-tinta`}>
                {POSISI.map((p) => <option key={p.id} value={p.id}>{t(p)}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="cerita" className="text-white/85">{t({ id: "Cerita singkat (boleh dikosongkan)", en: "Short description (optional)" })}</label>
              <textarea id="cerita" name="cerita" rows={3} value={d.cerita} onChange={ubah("cerita")} className={kelas} />
            </div>
            <p className="max-w-[60ch] text-white/75 md:col-span-2">{t({ id: "Nama dan nomor Anda hanya dipakai untuk membalas konsultasi ini.", en: "Your name and number are only used to reply to this enquiry." })}</p>
            <div className="flex flex-wrap items-center gap-5 md:col-span-2">
              <button type="submit" disabled={status === "kirim"} className="cursor-pointer bg-white px-8 py-4 text-lg font-medium text-tinta transition-colors hover:bg-lampu disabled:opacity-60">
                {status === "kirim" ? t({ id: "Mengirim…", en: "Sending…" }) : t({ id: "Kirim cerita", en: "Send" })}
              </button>
              {status === "gagal" && <p role="alert" className="text-lampu">{t(pesan)}</p>}
            </div>
          </form>
        )}
        </div>
      </div>
      <footer className="wadah pb-10">
        <div className="flex flex-col gap-4 pt-8 lg:pt-10 md:flex-row md:items-center md:justify-between">
        <p className="judul text-[1.6rem]">Archava</p>
        <p className="max-w-[60ch] text-white/75">{t({ id: "Archava adalah perusahaan fiktif untuk konsep desain ini. Rumah pada halaman ini dibuat dalam 3D.", en: "Archava is a fictional company made for this design concept. The house on this page was created in 3D." })}</p>
        </div>
      </footer>
    </section>
  );
}
