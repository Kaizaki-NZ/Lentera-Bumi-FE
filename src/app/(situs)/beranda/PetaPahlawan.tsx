"use client";

import Link from "next/link";
import { hurufJudul } from "@/klien/format";
import { useData } from "@/klien/useData";
import { BadgeLevel } from "@/komponen/BadgeLevel";
import { diAtasNormal, jamDiperbarui, muatGunung, posisi } from "./data";
import { PetaTitik } from "./PetaTitik";
import css from "./beranda.module.css";

/** Kolom kanan hero: peta gelap, callout gunung dengan level tertinggi, dan keterangan peta. */
export function PetaPahlawan() {
  const data = useData(muatGunung, "gunung:semua");

  if (data.status !== "berhasil") {
    return (
      <div className={css.heroPeta} aria-busy={data.status === "memuat"}>
        <PetaTitik gunung={[]} nada="gelap" />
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
  const titik = puncak ? posisi(puncak.titik.lat, puncak.titik.lng) : null;

  return (
    <div className={css.heroPeta}>
      <PetaTitik gunung={gunung} nada="gelap">
        {puncak && titik && (
          <div
            className={css.callout}
            data-balik={titik.x > 55 || undefined}
            data-bawah={titik.y < 50 || undefined}
            style={{ left: `${titik.x}%`, top: `${titik.y}%` }}
          >
            <span className={css.calloutGaris} aria-hidden="true" />
            <Link
              href={puncak.kode ? `/gunung-api/${encodeURIComponent(puncak.kode)}` : "/gunung-api"}
              className={css.calloutKartu}
            >
              <BadgeLevel level={puncak.level} />
              <span className={css.labelKuat}>
                {puncak.nama} · {hurufJudul(puncak.provinsi)}
              </span>
              {jam && (
                <span className={css.monoData}>{meta.basi ? `Data terakhir ${jam}` : `Diperbarui ${jam}`}</span>
              )}
            </Link>
          </div>
        )}
      </PetaTitik>
      <p className={css.heroKeterangan}>{gunung.length} gunung api ditampilkan · warna = level, ukuran = level</p>
    </div>
  );
}
