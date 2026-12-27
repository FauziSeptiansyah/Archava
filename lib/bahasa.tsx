"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Bahasa, Dua } from "./dua";

const KUNCI = "bahasa";
const Konteks = createContext<{ bahasa: Bahasa; ganti: () => void }>({ bahasa: "id", ganti: () => {} });

export function PenyediaBahasa({ children }: { children: ReactNode }) {
  const [bahasa, setBahasa] = useState<Bahasa>("id");

  useEffect(() => {
    try { if (localStorage.getItem(KUNCI) === "en") setBahasa("en"); } catch { /* penyimpanan diblokir: pakai Indonesia */ }
  }, []);
  useEffect(() => { document.documentElement.lang = bahasa; }, [bahasa]);

  const ganti = useCallback(() => {
    const baru: Bahasa = bahasa === "id" ? "en" : "id";
    setBahasa(baru);
    try { localStorage.setItem(KUNCI, baru); } catch { /* pilihan tidak diingat, tetapi tetap berganti */ }
  }, [bahasa]);

  return <Konteks.Provider value={{ bahasa, ganti }}>{children}</Konteks.Provider>;
}

/** t() memilih teks sesuai bahasa yang aktif. */
export function useBahasa() {
  const { bahasa, ganti } = useContext(Konteks);
  return { bahasa, ganti, t: (d: Dua) => d[bahasa] };
}
