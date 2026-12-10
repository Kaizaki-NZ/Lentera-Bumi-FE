"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { api } from "@/klien/api";
import { useData } from "@/klien/useData";
import { Atribusi } from "@/komponen/Atribusi";
import { hari } from "./gempa/format-gempa";
import { MeterKerentanan, StatusTanggapan } from "./gerakan-tanah/BagianGerakanTanah";
import { wilayah, wilayahRinci } from "./gerakan-tanah/format-gerakan-tanah";
import css from "./beranda.module.css";

/** Tiga tanggapan gerakan tanah terbaru di beranda, menaut ke halaman Gerakan Tanah. */
export function GerakanTanahTerbaru() {
  const data = useData(() => api.gerakanTanah.daftar({ halaman: 1 }), "gerakan-tanah:1");

  return (
    <section aria-labelledby="judul-gt-terbaru" className={css.bagian}>
      <h2 id="judul-gt-terbaru" className={css.subjudul}>
        Gerakan tanah terbaru
      </h2>
      {data.status === "memuat" && (
        <ul className={css.daftar} aria-busy="true" aria-label="Memuat gerakan tanah terbaru">
          {[0, 1, 2].map((i) => (
            <li key={i} className={`${css.kartu} ${css.kerangka}`} />
          ))}
        </ul>
      )}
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
          {data.hasil.data.item.length > 0 ? (
            <ul className={css.daftar}>
              {data.hasil.data.item.slice(0, 3).map((g) => (
                <li key={g.id}>
                  <Link href={`/gerakan-tanah/${encodeURIComponent(g.id)}`} className={`${css.kartu} ${css.kartuTautan}`}>
                    <h3 className={css.nama}>{wilayah(g)}</h3>
                    <p className={css.wilayah}>
                      {wilayahRinci(g)} · {hari(g.waktu)}
                    </p>
                    <div className={css.kartuAtas}>
                      <MeterKerentanan teks={g.kerentanan} />
                      <StatusTanggapan rekomendasi={g.rekomendasi} />
                    </div>
                    <ChevronRight className={css.panah} size={20} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className={css.wilayah}>Belum ada tanggapan gerakan tanah dari PVMBG yang bisa ditampilkan.</p>
          )}
          <Link href="/gerakan-tanah" className={css.tautanSemua}>
            Semua tanggapan gerakan tanah
            <ChevronRight size={16} aria-hidden="true" />
          </Link>
          <Atribusi meta={data.hasil.meta} />
        </>
      )}
    </section>
  );
}
