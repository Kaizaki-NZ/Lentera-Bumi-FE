import { ExternalLink, Library } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { DaftarArtikel } from "./DaftarArtikel";
import css from "./artikel.module.css";

export const metadata: Metadata = {
  title: "Kabar & artikel",
  description:
    "Strategi warga dan penjelasan bencana geologi, ditulis dari panduan resmi BNPB, PVMBG, dan BMKG.",
};

const SUMBER = [
  { nama: "PVMBG · MAGMA Indonesia", url: "https://magma.esdm.go.id" },
  { nama: "BNPB · panduan kesiapsiagaan", url: "https://bnpb.go.id" },
  { nama: "BMKG · gempa bumi dan tsunami", url: "https://www.bmkg.go.id" },
];

export default function HalamanArtikel() {
  return (
    <div className={css.halaman} data-penuh>
      <DaftarArtikel
        kepala={
          <header className={css.kepala}>
            <nav aria-label="Lokasi halaman" className={css.remah}>
              <Link href="/">Beranda</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Kabar &amp; artikel</span>
            </nav>
            <h1 className={css.judul}>Kabar &amp; artikel</h1>
            <p className={css.lead}>
              Strategi yang bisa dilakukan warga sebelum, saat, dan sesudah
              bencana geologi, ditulis dari panduan resmi.
            </p>
          </header>
        }
        samping={
          <aside className={css.kotakGelap} aria-labelledby="judul-sumber">
            <h2 id="judul-sumber" className={css.kotakJudul}>
              <Library size={20} aria-hidden="true" />
              Dari mana tulisan ini?
            </h2>
            <p>
              Ditulis Tim Lentera Bumi dan merujuk panduan resmi. Tiap artikel
              mencantumkan sumbernya. Status gunung api dan data gempa tidak
              ditulis di artikel; lihat halaman data MAGMA.
            </p>
            <ul>
              {SUMBER.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.nama}
                    <ExternalLink size={14} aria-hidden="true" />
                    <span className="sr-only">(membuka situs lain)</span>
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        }
      />
    </div>
  );
}
