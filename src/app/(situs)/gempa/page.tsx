import type { Metadata } from "next";
import Link from "next/link";
import { DaftarGempa } from "./DaftarGempa";
import css from "./gempa.module.css";

export const metadata: Metadata = {
  title: "Gempa bumi",
  description: "Kajian gempa bumi dari PVMBG: magnitudo, kedalaman, seberapa terasa, potensi tsunami, dan rekomendasinya.",
};

export default function HalamanGempa() {
  return (
    <div className={css.halaman}>
      <nav aria-label="Lokasi halaman" className={css.remah}>
        <Link href="/">Beranda</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Gempa bumi</span>
      </nav>
      <header className={css.kepala}>
        <h1 className={css.judul}>Gempa Bumi</h1>
        <p className={css.lead}>
          Kajian geologi PVMBG untuk gempa yang dirasakan atau bermagnitudo 5 ke atas: seberapa terasa, apakah
          berpotensi tsunami, dan apa yang perlu dilakukan. Untuk info gempa seketika, ikuti BMKG.
        </p>
      </header>
      <DaftarGempa />
    </div>
  );
}
