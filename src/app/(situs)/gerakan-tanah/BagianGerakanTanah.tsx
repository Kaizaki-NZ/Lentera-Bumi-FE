"use client";

import Link from "next/link";
import { AlertTriangle, CheckCircle2, ChevronRight, Search } from "lucide-react";
import type { TanggapanGerakanTanah } from "@/kontrak";
import { hari } from "../gempa/format-gempa";
import { kerentananSah, tingkatKerentanan, wilayah, wilayahRinci } from "./format-gerakan-tanah";
import css from "./gerakan-tanah.module.css";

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

/** Satu tanggapan kejadian, menaut ke halaman detailnya. */
export function BarisGerakanTanah({ g }: { g: TanggapanGerakanTanah }) {
  return (
    <Link href={`/gerakan-tanah/${encodeURIComponent(g.id)}`} className={css.baris}>
      <span className={css.selLokasi}>
        <span className={css.barisJudul}>{wilayah(g)}</span>
        <span className={css.barisKet}>{wilayahRinci(g)}</span>
      </span>
      <span className={css.selKejadian}>
        <span className={css.barisWaktu}>
          {hari(g.waktu)} · {g.waktu.lokal.slice(11, 16)} {g.waktu.zona}
        </span>
        <span className={css.deskripsi}>{g.deskripsi}</span>
      </span>
      <span className={css.selKerentanan}>
        <span className={css.labelSel}>Kerentanan</span>
        <MeterKerentanan teks={g.kerentanan} />
      </span>
      <span className={css.selTanggapan}>
        <span className={css.labelSel}>Tanggapan</span>
        <StatusTanggapan rekomendasi={g.rekomendasi} />
      </span>
    </Link>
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
    <aside className={css.samping} aria-label="Tanda awal longsor">
      <section className={css.kartuPutih} aria-labelledby="judul-tanda">
        <h2 id="judul-tanda" className={css.judulKartu}>
          <AlertTriangle size={20} aria-hidden="true" />
          Tanda awal longsor
        </h2>
        <ul className={css.tanda}>
          {TANDA.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <Link href="/panduan-siaga?bahaya=longsor" className={css.tautanPanah}>
          Panduan lengkap tanah longsor
          <ChevronRight size={16} aria-hidden="true" />
        </Link>
      </section>
      <section className={css.kartuTindakan} aria-labelledby="judul-tindakan">
        <h2 id="judul-tindakan" className={css.tindakanJudul}>
          Melihat tanda-tanda ini?
        </h2>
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
