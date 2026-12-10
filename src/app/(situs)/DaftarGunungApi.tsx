"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { api } from "@/klien/api";
import { useData } from "@/klien/useData";
import { Atribusi } from "@/komponen/Atribusi";
import { LabelLevel } from "@/komponen/LabelLevel";
import css from "./beranda.module.css";

/** Contoh pola komponen data: memuat → berhasil / gagal, lalu atribusi. */
export function DaftarGunungApi() {
  const data = useData(() => api.gunungApi.daftar({ minLevel: 2 }), "gunung-api:min2");

  if (data.status === "memuat") {
    return (
      <ul className={css.daftar} aria-busy="true" aria-label="Memuat daftar gunung api">
        {[0, 1, 2].map((i) => (
          <li key={i} className={`${css.kartu} ${css.kerangka}`} />
        ))}
      </ul>
    );
  }

  if (data.status === "gagal") {
    return (
      <div className={css.gagal} role="alert">
        <p>{data.galat.message}</p>
        <button type="button" className={css.tombol} onClick={data.ulangi}>
          Coba lagi
        </button>
      </div>
    );
  }

  const urut = [...data.hasil.data].sort((a, b) => b.level.angka - a.level.angka);

  return (
    <section aria-labelledby="judul-daftar" className={css.bagian}>
      <h2 id="judul-daftar" className={css.subjudul}>
        {urut.length} gunung api di atas Normal
      </h2>
      <ul className={css.daftar}>
        {urut.map((g) => {
          const isi = (
            <>
              <div className={css.kartuAtas}>
                <h3 className={css.nama}>{g.nama}</h3>
                <LabelLevel level={g.level} />
              </div>
              <p className={css.wilayah}>
                {g.kabupaten}, {g.provinsi}
              </p>
              {g.berlakuSejak && <p className={css.sejak}>Berlaku sejak {g.berlakuSejak}</p>}
            </>
          );
          return (
            <li key={g.kode ?? g.nama}>
              {g.kode ? (
                <Link href={`/gunung-api/${encodeURIComponent(g.kode)}`} className={`${css.kartu} ${css.kartuTautan}`}>
                  {isi}
                  <ChevronRight className={css.panah} size={20} aria-hidden="true" />
                </Link>
              ) : (
                <div className={css.kartu}>{isi}</div>
              )}
            </li>
          );
        })}
      </ul>
      <Atribusi meta={data.hasil.meta} />
    </section>
  );
}
