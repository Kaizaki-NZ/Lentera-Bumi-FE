import type { Metadata } from "next";
import Link from "next/link";
import { preconnect } from "react-dom";
import { PetaRisiko } from "./PetaRisiko";
import css from "./peta-risiko.module.css";

export const metadata: Metadata = {
  title: "Peta risiko",
  description: "Gunung api, gempa terbaru, dan tanggapan gerakan tanah dari data MAGMA Indonesia, dalam satu peta.",
};

export default function HalamanPetaRisiko() {
  // Ubin OSM adalah elemen terbesar halaman ini: buka koneksi lebih awal.
  preconnect("https://tile.openstreetmap.org");
  return (
    <div className={css.halaman}>
      <nav aria-label="Lokasi halaman" className={css.remah}>
        <Link href="/">Beranda</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Peta risiko</span>
      </nav>
      <header className={css.kepala}>
        <h1 className={css.judul}>Peta Risiko</h1>
        <p className={css.lead}>Gunung api, gempa terbaru, dan tanggapan gerakan tanah di Indonesia, dalam satu peta.</p>
      </header>
      <PetaRisiko />
    </div>
  );
}
