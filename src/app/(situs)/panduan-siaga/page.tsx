import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { NomorDarurat } from "./NomorDarurat";
import { PanduanBahaya, PanduanBahayaDariUrl } from "./PanduanBahaya";
import { SimpanOffline } from "./SimpanOffline";
import { TasSiaga } from "./TasSiaga";
import css from "./panduan.module.css";
import { Selengkapnya } from "@/komponen/Selengkapnya";

export const metadata: Metadata = {
  title: "Panduan siaga",
  description:
    "Langkah sebelum, saat, dan sesudah erupsi, gempa, tsunami, dan tanah longsor, isi tas siaga, dan nomor darurat. Bisa dibaca tanpa sinyal.",
};

export default function HalamanPanduanSiaga() {
  return (
    <div className={css.halaman} data-penuh>
      <header className={css.pahlawan}>
        <nav aria-label="Lokasi halaman" className={css.remah}>
          <Link href="/">Beranda</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Panduan Siaga</span>
        </nav>
        <div className={css.pahlawanIsi}>
          <div className={css.pahlawanTeks}>
            <h1 className={css.judul}>Panduan Siaga</h1>
            <p className={css.lead}>Sebelum, saat, sesudah bencana. Bisa dibaca tanpa sinyal.</p>
            <Selengkapnya>
              <p>Merujuk panduan BNPB, PVMBG, dan BMKG.</p>
            </Selengkapnya>
          </div>
          <SimpanOffline />
        </div>
      </header>

      <Suspense fallback={<PanduanBahaya awal="erupsi" />}>
        <PanduanBahayaDariUrl />
      </Suspense>

      <div className={css.pita}>
        <TasSiaga />
        <NomorDarurat />
      </div>

      <p className={css.sumber}>
        Disusun Lentera Bumi dari buku saku BNPB &ldquo;Tanggap Tangkas Tangguh Menghadapi Bencana&rdquo;, imbauan
        PVMBG, dan panduan evakuasi tsunami BMKG. Ini bukan kanal peringatan resmi PVMBG. Saat bencana, ikuti arahan
        BPBD dan petugas setempat. Penjelasan lebih panjang ada di <Link href="/artikel">Kabar &amp; artikel</Link>.
      </p>
    </div>
  );
}
