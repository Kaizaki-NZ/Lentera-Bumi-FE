import Link from "next/link";
import { DaftarGunungApi } from "./DaftarGunungApi";
import { GempaTerbaru } from "./GempaTerbaru";
import { GerakanTanahTerbaru } from "./GerakanTanahTerbaru";
import css from "./beranda.module.css";

export default function Beranda() {
  return (
    <div className={css.beranda}>
      <section aria-labelledby="judul-beranda" className={css.pembuka}>
        <h1 id="judul-beranda">Kondisi gunung api hari ini</h1>
        <p className={css.lead}>
          Status dari pengamatan resmi PVMBG, ditulis ulang dengan bahasa sehari-hari. Gunung dengan level tertinggi
          tampil paling atas.
        </p>
        <Link href="/cek-lokasi" className={css.tautanCek}>
          Cek bahaya di lokasi Anda →
        </Link>
        <Link href="/panduan-siaga" className={css.tautanCek}>
          Panduan siaga: sebelum, saat, sesudah bencana →
        </Link>
        <Link href="/peta-risiko" className={css.tautanCek}>
          Lihat semua bahaya di peta →
        </Link>
        <Link href="/artikel" className={css.tautanCek}>
          Kabar &amp; artikel: strategi warga →
        </Link>
      </section>
      <DaftarGunungApi />
      <GempaTerbaru />
      <GerakanTanahTerbaru />
    </div>
  );
}
