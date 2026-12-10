"use client";

import Link from "next/link";
import { hurufJudul } from "@/klien/format";
import { useData } from "@/klien/useData";
import { BadgeLevel } from "@/komponen/BadgeLevel";
import { diAtasNormal, jamDiperbarui, muatGunung } from "./data";
import { PetaTitik } from "./PetaTitik";
import css from "./beranda.module.css";

/** Kolom kanan hero: peta titik gunung api dan kartu gunung dengan level tertinggi saat ini. */
export function PetaPahlawan() {
  const data = useData(muatGunung, "gunung:semua");

  if (data.status !== "berhasil") {
    return (
      <div className={css.heroPeta} aria-busy={data.status === "memuat"}>
        <div className={`${css.peta} ${css.petaKosong}`} data-nada="gelap" />
        {data.status === "gagal" && (
          <p className={css.heroKeterangan} role="alert">
            Data gunung api belum bisa dimuat.{" "}
            <button type="button" className={css.tombolTeks} onClick={data.ulangi}>
              Coba lagi
            </button>
          </p>
        )}
      </div>
    );
  }

  const { data: gunung, meta } = data.hasil;
  const puncak = diAtasNormal(gunung)[0];
  const jam = jamDiperbarui(meta.diperbaruiSumber ?? meta.diambil);

  return (
    <div className={css.heroPeta}>
      <PetaTitik gunung={gunung} nada="gelap" />
      {puncak && (
        <Link
          href={puncak.kode ? `/gunung-api/${encodeURIComponent(puncak.kode)}` : "/gunung-api"}
          className={css.heroKartu}
        >
          <BadgeLevel level={puncak.level} />
          <span className={css.heroKartuNama}>{puncak.nama}</span>
          <span className={css.heroKartuSub}>
            {hurufJudul(puncak.kabupaten)}, {hurufJudul(puncak.provinsi)}
          </span>
          {jam && <span className={css.heroKartuWaktu}>{meta.basi ? `Data terakhir ${jam}` : `Diperbarui ${jam}`}</span>}
        </Link>
      )}
      <p className={css.heroKeterangan}>
        {gunung.length} gunung api ditampilkan · warna dan ukuran = level · sumber MAGMA Indonesia, PVMBG
      </p>
    </div>
  );
}
