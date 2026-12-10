import type { Metadata } from "next";
import Link from "next/link";
import { CekZona } from "./CekZona";
import { DaftarGerakanTanah } from "./DaftarGerakanTanah";
import css from "./gerakan-tanah.module.css";

export const metadata: Metadata = {
  title: "Gerakan tanah",
  description:
    "Tanggapan kejadian gerakan tanah dari PVMBG, zona kerentanan di lokasi Anda, dan tanda awal longsor yang perlu diwaspadai.",
};

export default function HalamanGerakanTanah() {
  return (
    <div className={css.halaman}>
      <nav aria-label="Lokasi halaman" className={css.remah}>
        <Link href="/">Beranda</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Gerakan tanah</span>
      </nav>
      <header className={css.kepala}>
        <h1 className={css.judul}>Gerakan Tanah</h1>
        <p className={css.lead}>
          Kejadian gerakan tanah dan tanggapan lapangan PVMBG, ditambah zona kerentanan di lokasi Anda.
        </p>
      </header>
      <CekZona />
      <DaftarGerakanTanah />
    </div>
  );
}
