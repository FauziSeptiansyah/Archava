import type { Metadata } from "next";
import TidakDitemukan from "@/components/TidakDitemukan";

export const metadata: Metadata = { title: "Halaman tidak ditemukan | Archava" };

export default function NotFound() {
  return <TidakDitemukan />;
}
