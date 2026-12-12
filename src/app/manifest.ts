import type { MetadataRoute } from "next";

/** Manifest PWA (PRD R10). Tanpa manifest, iPhone tidak bisa menerima push. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Lentera Bumi",
    short_name: "Lentera Bumi",
    description: "Status gunung api, gempa, dan gerakan tanah dari data resmi MAGMA Indonesia (PVMBG).",
    lang: "id",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f7f5ef",
    // Sama dengan viewport.themeColor di layout: kepala situs berwarna terang.
    theme_color: "#f7f5ef",
    icons: [
      { src: "/ikon/ikon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/ikon/ikon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/ikon/ikon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Siaga Rumah", url: "/rumah" },
      { name: "Panduan siaga", url: "/panduan-siaga" },
      { name: "Cek lokasi saya", url: "/cek-lokasi" },
    ],
  };
}
