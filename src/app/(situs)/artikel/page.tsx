import { ExternalLink, Library } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DaftarArtikel } from "./DaftarArtikel";
import css from "./artikel.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";

export const metadata: Metadata = {
  title: "Kabar & artikel",
  description:
    "Strategi warga dan penjelasan bencana geologi, ditulis dari panduan resmi BNPB, PVMBG, dan BMKG.",
};

const SUMBER = [
  {
    nama: "Badan Geologi · pers rilis",
    url: "https://vsi.esdm.go.id/press-release",
  },
  { nama: "PVMBG · MAGMA Indonesia", url: "https://magma.esdm.go.id" },
  { nama: "BNPB · panduan kesiapsiagaan", url: "https://bnpb.go.id" },
  { nama: "BMKG · gempa bumi dan tsunami", url: "https://www.bmkg.go.id" },
];

export default function HalamanArtikel() {
  return (
    <div className={css.halaman} data-penuh>
      {/* DaftarArtikel membaca ?kategori=; Suspense menjaga sisa halaman tetap statis. */}
      <Suspense>
        <DaftarArtikel
          kepala={
            <header className={css.kepala}>
              <nav aria-label="Lokasi halaman" className={css.remah}>
                <Link href="/">Beranda</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">Kabar &amp; artikel</span>
              </nav>
              <JudulPerKata as="h1" saatMuat className={css.judul}>
                {"Kabar & artikel"}
              </JudulPerKata>
              <p className={css.lead}>
                Kabar bencana geologi dari sumber resmi, dan strategi yang bisa
                dilakukan warga sebelum, saat, dan sesudahnya.
              </p>
            </header>
          }
          samping={
            <aside className={css.kotakGelap} aria-labelledby="judul-sumber">
              <JudulPerKata id="judul-sumber" className={css.kotakJudul} ikon={<Library size={20} aria-hidden="true" />}>
                {"Dari mana kabar ini?"}
              </JudulPerKata>
              <p>
                Kabar bencana adalah rilis resmi PVMBG, ditampilkan apa adanya
                dan selalu menautkan sumbernya. Strategi warga ditulis tim kami
                dan ditinjau dari panduan resmi.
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
      </Suspense>
    </div>
  );
}
