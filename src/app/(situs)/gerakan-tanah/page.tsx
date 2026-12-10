import type { Metadata } from "next";
import Link from "next/link";
import { CekZona } from "./CekZona";
import { DaftarGerakanTanah } from "./DaftarGerakanTanah";
import tata from "./tata.module.css";

export const metadata: Metadata = {
  title: "Gerakan tanah",
  description:
    "Kejadian gerakan tanah dan tanggapan lapangan PVMBG, ditambah zona kerentanan di lokasi Anda.",
};

export default function HalamanGerakanTanah() {
  return (
    <div className={tata.halaman} data-penuh>
      <section className={tata.kepala}>
        <div className={tata.bingkai}>
          <nav aria-label="Lokasi halaman" className={tata.remah}>
            <Link href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Gerakan Tanah</span>
          </nav>
          <div className={tata.kepalaTata}>
            <h1 className={tata.judulXL}>Gerakan Tanah</h1>
            <p className={tata.lead}>
              Kejadian gerakan tanah dan tanggapan lapangan PVMBG, ditambah zona kerentanan di lokasi Anda.
            </p>
          </div>
        </div>
      </section>
      <CekZona />
      <DaftarGerakanTanah />
    </div>
  );
}
