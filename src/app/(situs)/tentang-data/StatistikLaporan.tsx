"use client";

import { api } from "@/klien/api";
import { useData } from "@/klien/useData";
import { Atribusi } from "@/komponen/Atribusi";
import css from "./tentang-data.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";
import { Selengkapnya } from "@/komponen/Selengkapnya";

const PERIODE_HARI = 7;

/** Jumlah laporan resmi PVMBG pekan ini (kontrak v0.3, GET /api/statistik). Angka apa adanya dari dasbor MAGMA. */
export function StatistikLaporan() {
  const data = useData(() => api.statistik(PERIODE_HARI), `statistik:${PERIODE_HARI}`);
  if (data.status === "gagal") return null;
  const s = data.status === "berhasil" ? data.hasil.data : null;
  const angka = [
    { singkat: "VAR", nama: "Laporan aktivitas gunung api", nilai: s?.var },
    { singkat: "VEN", nama: "Laporan letusan", nilai: s?.ven },
    { singkat: "VONA", nama: "Peringatan abu untuk penerbangan", nilai: s?.vona },
  ];
  return (
    <section aria-labelledby="judul-statistik" className={css.bagian} aria-busy={data.status === "memuat"}>
      <div className={css.bagianKepala}>
        <JudulPerKata id="judul-statistik" className={css.judulBagian}>
          {`Laporan resmi ${PERIODE_HARI} hari terakhir`}
        </JudulPerKata>
        <Selengkapnya>
          <p>
            Jumlah laporan yang diterbitkan PVMBG, dibaca dari dasbor MAGMA Indonesia. Setiap laporan ini menjadi sumber
            status dan kabar di Lentera Bumi.
          </p>
        </Selengkapnya>
      </div>
      <ul className={css.statistik} data-kartu-grup>
        {angka.map((a) => (
          <li key={a.singkat}>
            <span className={css.statistikAngka}>{a.nilai?.toLocaleString("id-ID") ?? "…"}</span>
            <span className={css.statistikSingkat}>{a.singkat}</span>
            <span className={css.ket}>{a.nama}</span>
          </li>
        ))}
      </ul>
      {data.status === "berhasil" && <Atribusi meta={data.hasil.meta} ringkas />}
    </section>
  );
}
