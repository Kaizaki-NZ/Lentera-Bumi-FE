import type { Metadata } from "next";
import { DaftarGunungApi } from "../DaftarGunungApi";
import css from "../beranda.module.css";

export const metadata: Metadata = {
  title: "Gunung Api",
  description: "Gunung api di atas Normal menurut PVMBG, level tertinggi di atas, dengan bahasa sehari-hari.",
};

export default function HalamanGunungApi() {
  return (
    <div className={css.beranda}>
      <section aria-labelledby="judul-gunung" className={css.pembuka}>
        <h1 id="judul-gunung">Gunung api hari ini</h1>
        <p className={css.lead}>
          Status dari pengamatan resmi PVMBG. Gunung dengan level tertinggi tampil paling atas.
        </p>
      </section>
      <DaftarGunungApi />
    </div>
  );
}
