"use client";

import { hurufJudul } from "@/klien/format";
import { useData } from "@/klien/useData";
import { BadgeLevel } from "@/komponen/BadgeLevel";
import { diAtasNormal, muatGunung } from "./data";
import { PetaTitik } from "./PetaTitik";
import css from "./beranda.module.css";

/** "Berstatus Siaga hari ini" di kartu Gunung Api. Bila tidak ada yang Siaga atau Awas, tampilkan yang di atas Normal. */
export function DaftarAtasNormal() {
  const data = useData(muatGunung, "gunung:semua");
  if (data.status !== "berhasil") return <div className={css.siagaSekarang} aria-busy={data.status === "memuat"} />;
  const atas = diAtasNormal(data.hasil.data);
  const siaga = atas.filter((g) => g.level.angka >= 3);
  const daftar = siaga.length ? siaga : atas;
  const label = siaga.length
    ? siaga.some((g) => g.level.angka === 4)
      ? "Berstatus Siaga dan Awas hari ini"
      : "Berstatus Siaga hari ini"
    : "Di atas Normal hari ini";
  return (
    <div className={css.siagaSekarang}>
      <p className={css.mono}>{label}</p>
      <ul>
        {daftar.slice(0, 4).map((g) => (
          <li key={g.kode ?? g.nama}>
            {/* Nama dan provinsi bertumpuk, pil level di kanan: tidak ada teks yang terpotong di kartu sempit. */}
            <span className={css.siagaTeks}>
              <span className={css.siagaNama}>{g.nama}</span>
              <span className={css.siagaProvinsi}>{hurufJudul(g.provinsi)}</span>
            </span>
            <BadgeLevel level={g.level} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Peta terang di kartu Peta Risiko. */
export function PetaRingkas() {
  const data = useData(muatGunung, "gunung:semua");
  return <PetaTitik gunung={data.status === "berhasil" ? data.hasil.data : []} nada="terang" />;
}
