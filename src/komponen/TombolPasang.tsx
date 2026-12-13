"use client";

import { useState } from "react";
import { MonitorSmartphone, Share, SquarePlus } from "lucide-react";
import { mintaPasang, useKeadaanPasang } from "@/klien/pasang-pwa";
import css from "./TombolPasang.module.css";

/**
 * Ajakan memasang Lentera Bumi ke Layar Utama supaya tab Rumah, titik kumpul, tas siaga, dan layar
 * Darurat bisa dibuka dari ikon tanpa membuka peramban, termasuk saat sinyal hilang.
 * Tidak tampil bila sudah terpasang atau peramban tidak mendukung.
 */
export function TombolPasang({ gelap }: { gelap?: boolean }) {
  const keadaan = useKeadaanPasang();
  const [panduan, setPanduan] = useState(false);

  if (keadaan === "terpasang" || keadaan === "tidak-tersedia") return null;

  return (
    <section className={css.pasang} data-gelap={gelap || undefined} aria-labelledby="judul-pasang">
      <MonitorSmartphone size={22} aria-hidden="true" className={css.ikon} />
      <div className={css.isi}>
        <h2 id="judul-pasang" className={css.judul}>
          Pasang di Layar Utama
        </h2>
        <p className={css.teks}>Buka tab Rumah dari ikon, tanpa peramban. Halaman yang tersimpan tetap terbuka saat sinyal hilang.</p>
        {keadaan === "bisa-dipasang" ? (
          <button type="button" className={css.tombol} onClick={() => void mintaPasang()}>
            Pasang sekarang
          </button>
        ) : (
          <>
            <button
              type="button"
              className={css.tombol}
              aria-expanded={panduan}
              aria-controls="panduan-pasang-ios"
              onClick={() => setPanduan((p) => !p)}
            >
              Cara memasang di iPhone
            </button>
            {panduan && (
              <ol id="panduan-pasang-ios" className={css.langkah}>
                <li>
                  Ketuk <Share size={16} aria-label="Bagikan" /> di bilah bawah Safari.
                </li>
                <li>
                  Pilih <SquarePlus size={16} aria-hidden="true" /> <strong>Tambahkan ke Layar Utama</strong>, lalu
                  Tambah.
                </li>
              </ol>
            )}
          </>
        )}
      </div>
    </section>
  );
}
