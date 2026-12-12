"use client";

import Link from "next/link";
import type { GunungApiRingkas } from "@/kontrak";
import { hurufJudul } from "@/klien/format";
import { butirRekomendasi } from "@/klien/rekomendasi";
import { useData } from "@/klien/useData";
import { BadgeLevel } from "@/komponen/BadgeLevel";
import { muatDetail, teksPolos } from "./data";
import css from "./beranda.module.css";

/**
 * Satu butir rekomendasi PVMBG apa adanya untuk kartu: yang pertama menyebut jarak, radius,
 * atau sektor; bila tidak ada, butir pertama. Kartu memotongnya jadi tiga baris.
 */
export function ringkasRekomendasi(html: string) {
  const butir = butirRekomendasi(html);
  if (!butir) return teksPolos(html);
  return butir.find((b) => /\d\s*(km|kilometer)\b|\bradius\b|\bsektor\b/i.test(b)) ?? butir[0];
}

/** Kartu/Gunung Api. `tanpaRekomendasi` untuk daftar panjang (tidak memuat detail tiap gunung). */
export function KartuGunungApi({
  g,
  waktu,
  tanpaRekomendasi = false,
}: {
  g: GunungApiRingkas;
  waktu: string | null;
  tanpaRekomendasi?: boolean;
}) {
  const muat = !tanpaRekomendasi && g.kode;
  const detail = useData(
    () => (muat ? muatDetail(g.kode as string) : Promise.reject(new Error("tidak dimuat"))),
    muat ? `gunung:${g.kode}` : `gunung-tanpa:${g.nama}`,
  );
  const rekomendasi =
    detail.status === "berhasil" ? ringkasRekomendasi(detail.hasil.data.laporanTerakhir.rekomendasiHtml) : null;
  const pengganti =
    tanpaRekomendasi || detail.status === "gagal" ? "Buka untuk membaca rekomendasi resmi PVMBG." : "Memuat rekomendasi…";
  return (
    <Link href={g.kode ? `/gunung-api/${encodeURIComponent(g.kode)}` : "/gunung-api"} className={css.kartuGunung} data-kartu-hover>
      <span className={css.kartuGunungAtas}>
        <BadgeLevel level={g.level} />
        {waktu && <span className={css.monoData}>{waktu}</span>}
      </span>
      <span className={css.judulS}>{g.nama}</span>
      <span className={css.kecil}>
        {hurufJudul(g.provinsi)} · {g.elevasi.toLocaleString("id-ID")} m
      </span>
      <span className={css.garis} aria-hidden="true" />
      <span className={css.rekomendasi}>{rekomendasi ?? pengganti}</span>
    </Link>
  );
}
