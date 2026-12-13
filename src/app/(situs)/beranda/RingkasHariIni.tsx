"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useData } from "@/klien/useData";
import { hari, jam, magnitudo, rapikanLokasi } from "../gempa/format-gempa";
import { PetaRingkas } from "./DaftarAtasNormal";
import { muatGempa, muatGerakanTanah } from "./data";
import css from "./beranda.module.css";

const TUJUH_HARI_MS = 7 * 86_400_000;

/**
 * Empat kartu ringkas di bawah hero (desain Stitch, Des 2026): gempa terbaru, tanggapan gerakan tanah,
 * peta risiko, dan panduan siaga. Angka diambil apa adanya dari cache server; tidak ada angka contoh.
 */
export function RingkasHariIni() {
  const gempa = useData(muatGempa, "gempa:halaman-1");
  const tanah = useData(muatGerakanTanah, "gerakan-tanah:halaman-1");

  const terbaru = gempa.status === "berhasil" ? gempa.hasil.data.item[0] : undefined;

  const semuaTanah = tanah.status === "berhasil" ? tanah.hasil.data.item : [];
  const patokan = tanah.status === "berhasil" ? new Date(tanah.hasil.meta.diambil).getTime() : NaN;
  const tanah7 = semuaTanah.filter((t) => {
    const w = t.waktu.iso ? new Date(t.waktu.iso).getTime() : NaN;
    return Number.isFinite(w) && Number.isFinite(patokan) && patokan - w <= TUJUH_HARI_MS;
  });
  const tanahTerbaru = semuaTanah[0];

  return (
    <ul className={css.ringkas} data-kartu-grup>
      <li>
        <Link href={terbaru ? `/gempa/${encodeURIComponent(terbaru.id)}` : "/gempa"} className={css.ringkasKartu} data-kartu-hover>
          <span className={css.ringkasKepala}>
            Gempa terbaru <ArrowUpRight size={18} aria-hidden="true" />
          </span>
          {terbaru ? (
            <>
              <span className={css.ringkasAngka}>M {magnitudo(terbaru.magnitudo)}</span>
              <span className={css.ringkasIsi}>{rapikanLokasi(terbaru.kotaTerdekat || terbaru.lokasi)}</span>
              <span className={css.ringkasKaki}>
                {hari(terbaru.waktuKejadian)} · {jam(terbaru.waktuKejadian)}
              </span>
            </>
          ) : (
            <Memuat status={gempa.status} />
          )}
        </Link>
      </li>
      <li>
        <Link href="/gerakan-tanah" className={css.ringkasKartu} data-kartu-hover>
          <span className={css.ringkasKepala}>
            Gerakan tanah <ArrowUpRight size={18} aria-hidden="true" />
          </span>
          {tanah.status === "berhasil" ? (
            <>
              <span className={css.ringkasAngka}>
                {tanah7.length} <small>tanggapan</small>
              </span>
              <span className={css.ringkasIsi}>
                {tanahTerbaru
                  ? `Terbaru: ${tanahTerbaru.kabupaten}, ${tanahTerbaru.provinsi}`
                  : "Belum ada tanggapan PVMBG di halaman pertama."}
              </span>
              <span className={css.ringkasKaki}>7 hari terakhir · Tanggapan PVMBG</span>
            </>
          ) : (
            <Memuat status={tanah.status} />
          )}
        </Link>
      </li>
      <li>
        <Link href="/peta-risiko" className={css.ringkasKartu} data-kartu-hover>
          <span className={css.ringkasKepala}>
            Peta risiko <ArrowUpRight size={18} aria-hidden="true" />
          </span>
          <span className={css.ringkasPeta}>
            <PetaRingkas />
          </span>
          <span className={css.ringkasKaki}>Gunung api, gempa, dan gerakan tanah</span>
        </Link>
      </li>
      <li>
        <Link href="/panduan-siaga" className={css.ringkasKartu} data-kartu-hover>
          <span className={css.ringkasKepala}>
            Panduan siaga <ArrowUpRight size={18} aria-hidden="true" />
          </span>
          <span className={css.ringkasIsi}>
            Daftar perlengkapan tas siaga, perlindungan abu vulkanik, dan rute evakuasi keluarga.
          </span>
          <span className={css.ringkasKaki} data-tebal>
            Buka daftar periksa
          </span>
        </Link>
      </li>
    </ul>
  );
}

function Memuat({ status }: { status: "memuat" | "gagal" | "berhasil" }) {
  if (status === "gagal") return <span className={css.ringkasIsi}>Data belum bisa dimuat.</span>;
  return <span className={css.ringkasKerangka} aria-busy="true" aria-label="Memuat" />;
}
