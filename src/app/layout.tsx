import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

// Desain 2.0/3.0: satu huruf untuk seluruh situs.
// next/font menyimpan berkas huruf di server kita saat build; tidak ada permintaan ke Google saat runtime.
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
// Huruf data (jam, level, magnitudo, sumber): monospace agar angka sejajar dan terbaca seperti alat ukur. Lisensi OFL.
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap", weight: ["400", "500"] });

export const metadata: Metadata = {
  title: { default: "Lentera Bumi", template: "%s · Lentera Bumi" },
  // Umpan Atom kabar status gunung api (kontrak v0.5.0, disajikan backend).
  alternates: { types: { "application/atom+xml": [{ url: "/api/feed/kabar.xml", title: "Kabar Lentera Bumi" }] } },
  description:
    "Status gunung api, gempa, dan gerakan tanah dari data resmi MAGMA Indonesia (PVMBG), dalam bahasa yang mudah dipahami.",
  // iOS 16.4+: "Tambah ke Layar Utama" membuka situs sebagai aplikasi (PRD R10, syarat push R11).
  appleWebApp: { capable: true, title: "Lentera Bumi", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#f7f5ef",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${jakarta.variable} ${jetbrains.variable}`}>
      <body>{children}</body>
    </html>
  );
}
