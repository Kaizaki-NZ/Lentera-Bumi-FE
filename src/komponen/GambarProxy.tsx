"use client";

import { useState } from "react";
import css from "./GambarProxy.module.css";

/**
 * Gambar resmi PVMBG lewat proxy /api/gambar (kontrak §3.6), tampil langsung di halaman.
 * Alamat lain tidak dirender. Bila gambar gagal dimuat (404 atau offline), figur disembunyikan
 * dan tautan teks di bawahnya tetap tersedia.
 */
export function GambarProxy({ src, alt, keterangan }: { src: string | null; alt: string; keterangan: string }) {
  const [gagal, setGagal] = useState(false);
  if (!src || !src.startsWith("/api/gambar?") || gagal) return null;
  return (
    <figure className={css.figur}>
      {/* eslint-disable-next-line @next/next/no-img-element -- gambar dari proxy /api/gambar, dikompres backend */}
      <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setGagal(true)} className={css.gambar} />
      <figcaption className={css.keterangan}>{keterangan}</figcaption>
    </figure>
  );
}
