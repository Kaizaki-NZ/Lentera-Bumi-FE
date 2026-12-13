"use client";

import { useState, type ReactNode } from "react";
import css from "./artikel.module.css";

/**
 * Foto resmi PVMBG untuk sampul kabar (thumbnail laporan khusus, foto letusan, peta gempa, foto gerakan tanah),
 * selalu lewat proxy /api/gambar. Bila gambar gagal dimuat, kembali ke sampul ikon `cadangan`.
 */
export function FotoSampul({ src, besar, cadangan }: { src: string; besar: boolean; cadangan: ReactNode }) {
  const [gagal, setGagal] = useState(false);
  if (gagal) return <>{cadangan}</>;
  return (
    <div className={css.sampul} data-foto data-besar={besar || undefined} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- gambar dari proxy /api/gambar, ukuran sudah dikompres backend */}
      <img src={src} alt="" loading="lazy" decoding="async" onError={() => setGagal(true)} />
    </div>
  );
}
