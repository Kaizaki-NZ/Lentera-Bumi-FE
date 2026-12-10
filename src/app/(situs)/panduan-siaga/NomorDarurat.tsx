import { ArrowRight, Phone } from "lucide-react";
import Link from "next/link";
import { NOMOR_DARURAT } from "./konten";
import css from "./panduan.module.css";

/** Nomor darurat nasional. Semua bisa langsung ditekan untuk menelepon. */
export function NomorDarurat() {
  return (
    <section className={css.darurat} aria-labelledby="judul-darurat">
      <h2 id="judul-darurat" className={css.judulDarurat}>
        <Phone size={20} aria-hidden="true" />
        Nomor darurat
      </h2>
      <ul className={css.daftarNomor}>
        {NOMOR_DARURAT.map((n) => (
          <li key={n.nomor}>
            <a href={`tel:${n.nomor}`} className={css.nomor}>
              <span className={css.angkaNomor}>{n.nomor}</span>
              <span className={css.ketNomor}>
                <span className="sr-only">Telepon {n.nomor}, </span>
                {n.ket}
              </span>
              <ArrowRight size={18} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
      <p className={css.alisGelap}>
        Nomor BPBD kabupaten ada di hasil{" "}
        <Link href="/cek-lokasi" className={css.tautanTerang}>
          Cek Lokasi
        </Link>
        .
      </p>
    </section>
  );
}
