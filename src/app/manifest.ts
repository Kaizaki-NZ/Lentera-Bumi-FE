import type { MetadataRoute } from "next";

/** Manifest PWA. Ikon menyusul (PRD R10); tanpa manifest, iPhone tidak bisa menerima push. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lentera Bumi",
    short_name: "Lentera Bumi",
    description: "Status gunung api, gempa, dan gerakan tanah dari data resmi MAGMA Indonesia (PVMBG).",
    lang: "id",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f7f5ef",
    theme_color: "#2e1c14",
  };
}
