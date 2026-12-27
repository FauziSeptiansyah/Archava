import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const situs = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(situs),
  title: "Selasar | Arsitek dan kontraktor rumah",
  description: "Selasar merancang dan membangun rumah modern, dari kavling kosong sampai lampu pertama menyala.",
  openGraph: { title: "Selasar | Arsitek dan kontraktor rumah", locale: "id_ID", type: "website", images: ["/gambar/komplek.jpg"] },
};
export const viewport: Viewport = { themeColor: "#0c3b42" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preload" as="image" href="/frame/0000.webp" type="image/webp" />
      </head>
      <body>{children}</body>
    </html>
  );
}
