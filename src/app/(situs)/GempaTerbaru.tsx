"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { api } from "@/klien/api";
import { useData } from "@/klien/useData";
import { Atribusi } from "@/komponen/Atribusi";
import { BarisGempa } from "./gempa/KartuGempa";
import css from "./beranda.module.css";

/** Ringkasan kajian gempa terbaru di beranda (desain M01), menaut ke halaman Gempa Bumi. */
export function GempaTerbaru() {
  const data = useData(() => api.gempa.terbaru(), "gempa:terbaru");

  return (
    <section aria-labelledby="judul-gempa-terbaru" className={css.bagian}>
      <h2 id="judul-gempa-terbaru" className={css.subjudul}>
        Gempa terbaru
      </h2>
      {data.status === "memuat" && <div className={`${css.kartu} ${css.kerangka}`} aria-busy="true" aria-label="Memuat gempa terbaru" />}
      {data.status === "gagal" && (
        <div className={css.gagal} role="alert">
          <p>{data.galat.message}</p>
          <button type="button" className={css.tombol} onClick={data.ulangi}>
            Coba lagi
          </button>
        </div>
      )}
      {data.status === "berhasil" && (
        <>
          <BarisGempa g={data.hasil.data} />
          <Link href="/gempa" className={css.tautanSemua}>
            Semua kajian gempa
            <ChevronRight size={16} aria-hidden="true" />
          </Link>
          <Atribusi meta={data.hasil.meta} />
        </>
      )}
    </section>
  );
}
