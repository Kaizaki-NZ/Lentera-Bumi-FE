"use client";

import { ArrowRight } from "lucide-react";
import { LABEL_ARSIP } from "@/komponen/Atribusi";
import Link from "next/link";
import { hurufJudul } from "@/klien/format";
import { useData } from "@/klien/useData";
import { AngkaBergulir } from "@/komponen/AngkaBergulir";
import { BadgeLevel } from "@/komponen/BadgeLevel";
import { SkalaLevel } from "@/komponen/SkalaLevel";
import { diAtasNormal, muatGunung, waktuLengkap } from "./data";
import css from "./beranda.module.css";

/**
 * Kartu "Status hari ini" di hero Beranda (arah desain 4.0): jumlah gunung di atas Normal, sebaran
 * level resmi dalam satu batang, dan gunung dengan level tertinggi. Angka apa adanya dari PVMBG,
 * tanpa skor buatan. Data dari cache server yang sama dengan pita dan kartu Gunung Api.
 */
export function StatusHariIni({ className }: { className?: string }) {
  const data = useData(muatGunung, "gunung:semua");

  if (data.status === "memuat") {
    // Kerangka berbentuk sama dengan isi akhir (pola "skeleton to content", riset UI 13 Des 2026),
    // supaya kartu tidak melompat saat data tiba.
    return (
      <section className={`${css.status} ${className ?? ""}`} aria-busy="true" aria-label="Memuat status gunung api hari ini">
        <p className={css.statusJudul}>Status hari ini</p>
        <div aria-hidden="true" className={css.statusKerangka}>
          <span data-bentuk="angka" />
          <span data-bentuk="batang" />
          <span data-bentuk="baris" />
          <span data-bentuk="baris" />
          <span data-bentuk="baris" />
        </div>
      </section>
    );
  }

  if (data.status !== "berhasil") {
    return (
      <section className={`${css.status} ${className ?? ""}`} aria-label="Status gunung api hari ini">
        <p className={css.statusJudul}>Status hari ini</p>
        <p className={css.statusKosong}>Status belum bisa dimuat. Coba muat ulang halaman.</p>
      </section>
    );
  }

  const { data: daftar, meta } = data.hasil;
  const atas = diAtasNormal(daftar);
  const jumlah: [number, number, number, number] = [1, 2, 3, 4].map(
    (n) => daftar.filter((g) => g.level.angka === n).length,
  ) as [number, number, number, number];
  const waktu = waktuLengkap(meta.diperbaruiSumber ?? meta.diambil);

  return (
    <section className={`${css.status} ${className ?? ""}`} aria-labelledby="judul-status">
      <div className={css.statusKepala}>
        <h2 id="judul-status" className={css.statusJudul}>
          Status hari ini
        </h2>
        {waktu && (
          <span className={css.monoData} data-basi={meta.basi || undefined}>
            {meta.basi ? `${LABEL_ARSIP} · ${waktu}` : waktu}
          </span>
        )}
      </div>

      <p className={css.statusAngka}>
        <AngkaBergulir nilai={atas.length} className={css.statusBesar} />
        <span>
          gunung api di atas Normal
          <span className={css.statusDari}> dari {daftar.length} yang dipantau</span>
        </span>
      </p>

      <SkalaLevel jumlah={jumlah} />

      {atas.length > 0 && (
        <ul className={css.statusDaftar}>
          {atas.slice(0, 3).map((g) => (
            <li key={g.kode ?? g.nama} data-level={g.level.angka}>
              <span className={css.statusNama}>
                {g.nama}
                <span className={css.kecil}>{hurufJudul(g.provinsi)}</span>
              </span>
              <BadgeLevel level={g.level} />
            </li>
          ))}
        </ul>
      )}

      <Link href="/gunung-api" className={css.tautanPanah}>
        Lihat semua gunung api <ArrowRight size={18} aria-hidden="true" />
      </Link>

      <p className={css.statusSumber}>
        Sumber: {meta.sumber}. Lentera Bumi bukan kanal peringatan resmi PVMBG.
      </p>
    </section>
  );
}
