import type { Metadata } from "next";
import Link from "next/link";
import css from "./offline.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";

export const metadata: Metadata = {
  title: "Offline",
  robots: { index: false },
};

/**
 * Ditampilkan service worker bila halaman yang diminta belum pernah dibuka di perangkat ini
 * dan tidak ada sinyal (public/sw.js). Konten statis agar tersimpan sejak pemasangan.
 */
export default function HalamanOffline() {
  return (
    <section className={css.halaman} aria-labelledby="judul-offline">
      <p className={css.alis}>Tidak ada sinyal</p>
      <JudulPerKata as="h1" saatMuat id="judul-offline" className={css.judul}>
        {"Halaman ini belum tersimpan di perangkat Anda."}
      </JudulPerKata>
      <p className={css.lead}>
        Lentera Bumi menyimpan halaman yang pernah Anda buka. Halaman ini belum pernah dibuka, jadi belum bisa tampil
        tanpa sinyal. Panduan siaga dan status gunung api terakhir tetap bisa dibuka.
      </p>
      <div className={css.aksi}>
        <Link href="/panduan-siaga" className={css.tombolUtama}>
          Buka panduan siaga
        </Link>
        <Link href="/" className={css.tombolKedua}>
          Status gunung api terakhir
        </Link>
      </div>
      <p className={css.darurat}>
        Dalam keadaan darurat, telepon <a href="tel:112">112</a>. Panggilan darurat tetap bisa dilakukan walau
        tanpa paket data.
      </p>
    </section>
  );
}
