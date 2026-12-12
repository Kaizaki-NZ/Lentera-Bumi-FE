"use client";

import { Check } from "lucide-react";
import { useTasSiaga } from "@/klien/tas-siaga";
import { ISI_TAS } from "./konten";
import css from "./panduan.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";

/** Daftar isi tas siaga. Centang hanya disimpan di perangkat ini (localStorage). */
export function TasSiaga() {
  const { siap, ubah, total } = useTasSiaga();
  const jumlah = siap.length;

  return (
    <section className={css.tas} aria-labelledby="judul-tas">
      <div className={css.tasKepala}>
        <JudulPerKata id="judul-tas" className={css.judulBagian}>
          {"Tas siaga, cukup untuk 3 hari"}
        </JudulPerKata>
        <div className={css.kemajuan}>
          <p aria-live="polite" className={css.kemajuanTeks}>
            {jumlah} dari {total} siap
          </p>
          <div className={css.kemajuanBatang} aria-hidden="true">
            <span style={{ inlineSize: `${(jumlah / total) * 100}%` }} />
          </div>
        </div>
      </div>

      <ul className={css.daftarTas} data-kartu-grup>
        {ISI_TAS.map((barang) => {
          const dicentang = siap.includes(barang);
          return (
            <li key={barang}>
              <label className={css.barang}>
                <input
                  type="checkbox"
                  className={css.kotakAsli}
                  checked={dicentang}
                  onChange={(e) => ubah(barang, e.target.checked)}
                />
                <span className={css.kotak} aria-hidden="true">
                  <Check size={14} strokeWidth={3} />
                </span>
                <span className={css.namaBarang}>{barang}</span>
              </label>
            </li>
          );
        })}
      </ul>
      <p className={css.alis}>Centang tersimpan di perangkat Anda saja.</p>
    </section>
  );
}
