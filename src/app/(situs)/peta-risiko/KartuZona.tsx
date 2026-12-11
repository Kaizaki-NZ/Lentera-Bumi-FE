"use client";

import { X } from "lucide-react";
import type { HasilTitikAman, Titik } from "@/kontrak";
import { api } from "@/klien/api";
import { ROMAWI, hurufJudul, jarak } from "@/klien/format";
import { useData } from "@/klien/useData";
import { Atribusi } from "@/komponen/Atribusi";
import { TitikAman } from "@/komponen/TitikAman";
import css from "./peta-risiko.module.css";

type Props = {
  /** Titik yang diketuk di peta, hanya di memori. Dikirim di body POST /api/cek-lokasi. */
  titik: Titik;
  onRute: (rute: HasilTitikAman | null) => void;
  onTutup: () => void;
};

/**
 * Inspeksi zona di titik yang diketuk. Memakai POST /api/cek-lokasi (my-location MAGMA), bukan
 * GetFeatureInfo lewat query string, karena koordinat titik peta tidak boleh masuk URL.
 */
export function KartuZona({ titik, onRute, onTutup }: Props) {
  // Kunci hanya hidup di memori komponen ini; tidak ditulis ke URL atau penyimpanan.
  const data = useData(() => api.cekLokasi.titik(titik), `${titik.lat},${titik.lng}`);

  return (
    <section className={`${css.kartu} ${css.kartuZona}`} aria-labelledby="judul-zona-titik" aria-live="polite">
      <div className={css.kartuAtas}>
        <span className={css.alis}>Zona resmi di titik ini</span>
        <button type="button" className={css.tutup} onClick={onTutup} aria-label="Tutup">
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      {data.status === "memuat" && <p className={css.kartuSub}>Membaca peta zonasi PVMBG…</p>}
      {data.status === "gagal" && (
        <div className={css.gagal} role="alert">
          <p className={css.kartuSub}>{data.galat.message}</p>
          <button type="button" className={css.tombolKedua} onClick={data.ulangi}>
            Coba lagi
          </button>
        </div>
      )}
      {data.status === "berhasil" && (
        <>
          <h2 id="judul-zona-titik" className={css.kartuJudul}>
            {hurufJudul(data.hasil.data.kabupaten)}
          </h2>
          <dl className={css.daftarZona}>
            <div>
              <dt>Gunung api</dt>
              <dd>
                {data.hasil.data.krb
                  ? `KRB ${ROMAWI[data.hasil.data.krb.tingkat]} ${data.hasil.data.krb.gunung?.nama ?? ""}`.trim() +
                    (data.hasil.data.krb.gunung ? ` · ${data.hasil.data.krb.gunung.level.teks}` : "")
                  : "Di luar KRB yang dipetakan"}
              </dd>
            </div>
            <div>
              <dt>Gerakan tanah</dt>
              <dd>
                {data.hasil.data.gerakanTanah
                  ? `Kerentanan ${data.hasil.data.gerakanTanah.tingkat.toLowerCase()}`
                  : "Di luar zona yang dipetakan"}
              </dd>
            </div>
            <div>
              <dt>Gempa bumi</dt>
              <dd>{data.hasil.data.gempa?.kelas ?? "Di luar zona yang dipetakan"}</dd>
            </div>
            <div>
              <dt>Tsunami</dt>
              <dd>
                {data.hasil.data.tsunami
                  ? `Rawan ${data.hasil.data.tsunami.tingkat.toLowerCase()}`
                  : "Di luar zona yang dipetakan"}
              </dd>
            </div>
            {data.hasil.data.pemodelan && (
              <div>
                <dt>Pemodelan · bukan KRB</dt>
                <dd>{data.hasil.data.pemodelan.nama}</dd>
              </div>
            )}
            {!data.hasil.data.krb && data.hasil.data.gunungTerdekat[0] && (
              <div>
                <dt>Gunung api terdekat</dt>
                <dd>
                  {data.hasil.data.gunungTerdekat[0].nama}, {jarak(data.hasil.data.gunungTerdekat[0].jarakKm)} ·{" "}
                  {data.hasil.data.gunungTerdekat[0].level.teks}
                </dd>
              </div>
            )}
          </dl>
          <Atribusi meta={data.hasil.meta} ringkas />
          <TitikAman titik={titik} onHasil={onRute} ringkas />
        </>
      )}
    </section>
  );
}
