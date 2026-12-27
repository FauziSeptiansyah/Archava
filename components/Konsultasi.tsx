"use client";

import { useRef, useState, type FormEvent } from "react";
import { periksa, type Galat, type IsianKonsultasi } from "@/lib/konsultasi";

const KOSONG: IsianKonsultasi = { nama: "", whatsapp: "", lokasi: "", tahap: "Sudah punya kavling", cerita: "" };
const kelas = "scroll-mt-36 mt-1.5 block w-full border-b-2 border-white/45 bg-transparent py-2.5 text-lg text-white placeholder:text-white/55 focus:border-lampu focus:outline-none aria-invalid:border-lampu";

export default function Konsultasi({ pratinjau }: { pratinjau: boolean }) {
  const [d, setD] = useState(KOSONG);
  const [galat, setGalat] = useState<Galat>({});
  const [status, setStatus] = useState<"isi" | "kirim" | "terkirim" | "gagal">("isi");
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
    try {
      if (!pratinjau) {
        const res = await fetch("/api/konsultasi", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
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
      <label htmlFor={k} className="font-semibold">{label}</label>
      <input id={k} name={k} value={d[k]} onChange={ubah(k)} aria-invalid={!!galat[k]} aria-describedby={galat[k] ? `${k}-galat` : undefined} className={kelas} {...lain} />
      {galat[k] && <p id={`${k}-galat`} className="mt-1.5 text-lampu">{galat[k]}</p>}
    </div>
  );

  return (
    <section id="konsultasi" className="bg-kolam text-white">
      <div className="mx-auto grid max-w-[90rem] gap-12 px-5 pb-20 pt-24 md:grid-cols-[5fr_7fr] md:gap-16 md:px-10 md:pt-36">
        <div>
          <h2 className="judul text-[clamp(2.1rem,4.2vw,4rem)]">Ceritakan kavling Anda</h2>
          <p className="mt-6 max-w-[40ch] text-lg text-white/85">Belum punya gambar atau anggaran pasti juga tidak apa-apa. Lokasi dan kebutuhan keluarga sudah cukup untuk memulai.</p>
        </div>
        {status === "terkirim" ? (
          <div role="status" className="self-start">
            <h3 className="judul text-[2.2rem]">{pratinjau ? "Form berfungsi" : "Cerita Anda terkirim"}</h3>
            <p className="mt-3 max-w-[42ch] text-lg text-white/85">{pratinjau ? "Ini versi pratinjau, jadi datanya tidak dikirim ke mana pun." : "Kami akan menghubungi Anda lewat WhatsApp."}</p>
            <button type="button" onClick={() => setStatus("isi")} className="mt-6 cursor-pointer font-semibold underline underline-offset-6">Kirim cerita lain</button>
          </div>
        ) : (
          <form ref={form} onSubmit={kirim} noValidate className="grid gap-8 md:grid-cols-2">
            {kolom("nama", "Nama", { autoComplete: "name" })}
            {kolom("whatsapp", "Nomor WhatsApp", { type: "tel", autoComplete: "tel", placeholder: "08…" })}
            {kolom("lokasi", "Lokasi kavling", { placeholder: "Kota atau kecamatan" })}
            <div>
              <label htmlFor="tahap" className="font-semibold">Posisi sekarang</label>
              <select id="tahap" name="tahap" value={d.tahap} onChange={ubah("tahap")} className={`${kelas} [&>option]:text-tinta`}>
                <option>Sudah punya kavling</option>
                <option>Masih mencari kavling</option>
                <option>Sudah punya gambar</option>
                <option>Mau renovasi</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="cerita" className="font-semibold">Cerita singkat (boleh dikosongkan)</label>
              <textarea id="cerita" name="cerita" rows={3} value={d.cerita} onChange={ubah("cerita")} className={kelas} />
            </div>
            <div className="flex flex-wrap items-center gap-5 md:col-span-2">
              <button type="submit" disabled={status === "kirim"} className="cursor-pointer bg-lampu px-7 py-3.5 text-lg font-bold text-tinta hover:bg-white disabled:opacity-60">
                {status === "kirim" ? "Mengirim…" : "Kirim cerita"}
              </button>
              {status === "gagal" && <p role="alert" className="text-lampu">Belum terkirim. Periksa koneksi, lalu tekan Kirim cerita lagi.</p>}
            </div>
          </form>
        )}
      </div>
      <footer className="mx-auto max-w-[90rem] px-5 pb-10 text-white/75 md:px-10">
        <p className="border-t border-white/20 pt-6">Selasar adalah perusahaan fiktif untuk konsep desain ini. Rumah pada halaman ini dibuat dalam 3D.</p>
      </footer>
    </section>
  );
}
