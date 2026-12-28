import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { PenyediaBahasa } from "@/lib/bahasa";
import "./globals.css";

const situs = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(situs),
  title: "Archava | Arsitek dan kontraktor rumah",
  description: "Archava merancang dan membangun rumah modern, dari kavling kosong sampai lampu pertama menyala.",
  openGraph: { title: "Archava | Arsitek dan kontraktor rumah", locale: "id_ID", type: "website", images: ["/gambar/komplek.jpg"] },
};
export const viewport: Viewport = { themeColor: "#0c3b42" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preload" as="fetch" href="/frame/0000.webp" crossOrigin="anonymous" media="(min-width: 640px)" />
        <link rel="preload" as="fetch" href="/frame/kecil/0000.webp" crossOrigin="anonymous" media="(max-width: 639.98px)" />
      </head>
      <body><PenyediaBahasa>{children}</PenyediaBahasa></body>
    </html>
  );
}
