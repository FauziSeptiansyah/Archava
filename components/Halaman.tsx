"use client";

import { useEffect } from "react";
import { mulaiGulir } from "@/lib/gulir";
import Navigasi from "./Navigasi";
import Pembangunan from "./Pembangunan";
import Denah from "./Denah";
import Layanan from "./Layanan";
import Bahan from "./Bahan";
import Konsultasi from "./Konsultasi";

type Props = {
  /** Mode contoh: form tidak mengirim data. */
  pratinjau?: boolean;
  gambar?: string;
  frame?: string;
};

export default function Halaman({ pratinjau = false, gambar = "/gambar", frame = "/frame" }: Props) {
  useEffect(() => mulaiGulir(), []);
  return (
    <>
      <Navigasi />
      <main>
        <Pembangunan frame={frame} />
        <Denah gambar={gambar} />
        <Layanan gambar={gambar} />
        <Bahan gambar={gambar} />
        <Konsultasi gambar={gambar} pratinjau={pratinjau} />
      </main>
    </>
  );
}
