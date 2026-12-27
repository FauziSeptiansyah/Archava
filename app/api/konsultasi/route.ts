import { NextResponse } from "next/server";
import { alamatIp, cekBatas } from "@/lib/batas";
import { periksa, type IsianKonsultasi } from "@/lib/konsultasi";

/** Meneruskan isian form ke CONTACT_WEBHOOK_URL (n8n, Make, Slack, CRM, dll). */
export async function POST(req: Request) {
  let data: Partial<IsianKonsultasi>;
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ pesan: "Format data tidak dikenali." }, { status: 400 });
  }
  if (!data || typeof data !== "object") return NextResponse.json({ pesan: "Format data tidak dikenali." }, { status: 400 });

  const isian: IsianKonsultasi = {
    nama: String(data.nama ?? "").trim().slice(0, 120),
    whatsapp: String(data.whatsapp ?? "").trim().slice(0, 30),
    lokasi: String(data.lokasi ?? "").trim().slice(0, 200),
    tahap: String(data.tahap ?? "").trim().slice(0, 80),
    cerita: String(data.cerita ?? "").trim().slice(0, 3000),
  };
  const galat = periksa(isian);
  if (Object.keys(galat).length) return NextResponse.json({ pesan: "Periksa lagi isian form.", galat }, { status: 422 });

  // Dihitung setelah isian lolos, supaya orang yang salah ketik tidak ikut kena batas.
  const tunggu = cekBatas(alamatIp(req));
  if (tunggu) {
    const menit = Math.ceil(tunggu / 60);
    return NextResponse.json({ pesan: `Terlalu banyak kiriman. Coba lagi ${menit} menit lagi.` }, { status: 429, headers: { "Retry-After": String(tunggu) } });
  }

  const url = process.env.CONTACT_WEBHOOK_URL;
  if (!url) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[konsultasi] CONTACT_WEBHOOK_URL belum diisi. Data:", isian);
      return NextResponse.json({ ok: true });
    }
    console.error("[konsultasi] CONTACT_WEBHOOK_URL belum diisi, pesan tidak terkirim.");
    return NextResponse.json({ pesan: "Form belum bisa menerima pesan." }, { status: 503 });
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...isian, dikirim: new Date().toISOString() }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Webhook membalas ${res.status}`);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[konsultasi] gagal meneruskan:", e);
    return NextResponse.json({ pesan: "Pesan belum terkirim." }, { status: 502 });
  }
}
