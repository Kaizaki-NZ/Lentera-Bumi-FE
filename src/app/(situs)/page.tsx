import { DaftarGunungApi } from "./DaftarGunungApi";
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
      </section>
      <DaftarGunungApi />
    </div>
  );
}
