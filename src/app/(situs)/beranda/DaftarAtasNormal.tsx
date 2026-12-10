"use client";

import { hurufJudul } from "@/klien/format";
import { useData } from "@/klien/useData";
import { BadgeLevel } from "@/komponen/BadgeLevel";
import { diAtasNormal, muatGunung } from "./data";
import { PetaTitik } from "./PetaTitik";
import css from "./beranda.module.css";

/** Isi kartu Gunung Api di "Jelajahi fitur": gunung di atas Normal hari ini. */
export function DaftarAtasNormal() {
  const data = useData(muatGunung, "gunung:semua");
  if (data.status !== "berhasil") return <div className={css.kerangkaKotak} aria-busy={data.status === "memuat"} />;
  const daftar = diAtasNormal(data.hasil.data);
  return (
    <div className={css.daftarRingkas}>
      <p className={css.mono}>Di atas Normal hari ini · {daftar.length} gunung</p>
      <ul>
        {daftar.slice(0, 4).map((g) => (
          <li key={g.kode ?? g.nama}>
            <BadgeLevel level={g.level} />
            <span>
              <strong>{g.nama}</strong>
              <span className={css.kecil}>{hurufJudul(g.provinsi)}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Peta terang di kartu Peta Risiko. */
export function PetaRingkas() {
  const data = useData(muatGunung, "gunung:semua");
  return data.status === "berhasil" ? (
    <PetaTitik gunung={data.hasil.data} nada="terang" />
  ) : (
    <div className={`${css.peta} ${css.petaKosong}`} data-nada="terang" />
  );
}
