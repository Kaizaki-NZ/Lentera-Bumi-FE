import type { Metadata, Viewport } from "next";
import { Fraunces, IBM_Plex_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

// next/font menyimpan berkas huruf di server kita saat build; tidak ada permintaan ke Google saat runtime.
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Lentera Bumi", template: "%s · Lentera Bumi" },
  // Umpan Atom kabar status gunung api (usulan kontrak v0.5, disajikan backend).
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
    <html lang="id" className={`${fraunces.variable} ${jakarta.variable} ${plexMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
