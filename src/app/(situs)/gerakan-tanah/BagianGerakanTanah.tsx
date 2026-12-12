"use client";

import { AlertTriangle, CheckCircle2, Search } from "lucide-react";
import { kerentananSah, tingkatKerentanan } from "./format-gerakan-tanah";
import css from "./gerakan-tanah.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";

/**
 * Meter batang + teks, bukan warna merah/kuning: tidak tertukar dengan level gunung api
 * dan tetap terbaca oleh buta warna. Teks sumber selalu tampil apa adanya.
 */
export function MeterKerentanan({ teks, gelap }: { teks: string | null; gelap?: boolean }) {
  const tingkat = tingkatKerentanan(teks);
  return (
    <span className={`${css.meter} ${gelap ? css.meterGelap : ""}`}>
      {tingkat && (
        <span className={css.batang} aria-hidden="true">
          {[1, 2, 3].map((i) => (
            <span key={i} data-isi={i <= tingkat ? "" : undefined} style={{ height: `${6 + i * 4}px` }} />
          ))}
        </span>
      )}
      <span>{kerentananSah(teks) ?? "Belum dinilai"}</span>
    </span>
  );
}

/** Status tanggapan PVMBG: rekomendasi sudah terbit atau kajian lapangan masih berjalan (PRD R8). */
export function StatusTanggapan({ rekomendasi }: { rekomendasi: string | null }) {
  return rekomendasi ? (
    <span className={css.status}>
      <CheckCircle2 size={16} aria-hidden="true" />
      Rekomendasi terbit
    </span>
  ) : (
    <span className={`${css.status} ${css.statusBerjalan}`}>
      <Search size={16} aria-hidden="true" />
      Kajian lapangan berjalan
    </span>
  );
}

const TANDA = [
  "Retakan baru di tanah atau dinding rumah",
  "Pintu dan jendela tiba-tiba sulit dibuka",
  "Pohon atau tiang listrik miring",
  "Mata air baru muncul atau air sungai mendadak keruh",
  "Suara gemuruh dari arah lereng",
];

/** Tanda awal longsor dan apa yang dilakukan. Konten statis, sama di daftar dan detail. */
export function TandaAwal() {
  return (
    <aside className={css.samping} aria-label="Tanda awal longsor" data-kartu-grup>
      <section className={css.kartuPutih} aria-labelledby="judul-tanda">
        <JudulPerKata id="judul-tanda" className={css.judulKartu} ikon={<AlertTriangle size={20} aria-hidden="true" />}>
          {"Tanda awal longsor"}
        </JudulPerKata>
        <ul className={css.tanda}>
          {TANDA.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>
      <section className={css.kartuTindakan} aria-labelledby="judul-tindakan">
        <JudulPerKata id="judul-tindakan" className={css.tindakanJudul}>
          {"Melihat tanda-tanda ini?"}
        </JudulPerKata>
        <p>
          Segera menjauh dari lereng, beri tahu tetangga, lalu lapor ke BPBD atau hubungi{" "}
          <a href="tel:112" className={css.tautanTerang}>
            112
          </a>
          .
        </p>
      </section>
    </aside>
  );
}
