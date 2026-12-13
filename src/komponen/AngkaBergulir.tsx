"use client";

import { useEffect, useState } from "react";
import css from "./AngkaBergulir.module.css";

const DIGIT = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * Angka yang digitnya bergulir ke nilai baru, seperti odometer (pola "number flow", riset UI
 * 13 Des 2026: Skiper UI skiper37 dan Vengeance Stats Counter, ditulis ulang tanpa paket baru).
 * - Pembaca layar membaca angka utuh dari teks tersembunyi; gulungan digit aria-hidden.
 * - Muncul dari 0 saat pertama tampil, lalu bergulir lagi setiap kali nilainya berubah.
 * - Gerak dikurangi: CSS mematikan transisi, angka langsung tampil.
 */
export function AngkaBergulir({ nilai, className }: { nilai: number; className?: string }) {
  const teks = String(Math.max(0, Math.round(nilai)));
  // Render pertama memakai 0 di semua posisi, lalu bingkai berikutnya pindah ke digit asli.
  const [siap, setSiap] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setSiap(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <span className={`${css.angka} ${className ?? ""}`}>
      <span className="sr-only">{teks}</span>
      <span aria-hidden="true" className={css.baris}>
        {teks.split("").map((d, i) => (
          <span key={teks.length - i} className={css.kolom}>
            <span className={css.gulung} style={{ transform: `translateY(-${(siap ? Number(d) : 0) * 10}%)` }}>
              {DIGIT.map((x) => (
                <span key={x}>{x}</span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
