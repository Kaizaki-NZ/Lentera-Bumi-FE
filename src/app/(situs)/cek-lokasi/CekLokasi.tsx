"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Titik } from "@/kontrak";
import { PemilihLokasi } from "./PemilihLokasi";
import { Hasil } from "./Hasil";
import css from "./cek-lokasi.module.css";

/**
 * Tiga jalur (PRD R4, R5, R19):
 * - GPS → titik tepat, disimpan di memori saja (tidak di URL).
 * - Titik di peta (R19) → sama dengan GPS: hasil per titik, di memori saja.
 * - Kecamatan → ?kecamatan=<id> di URL, supaya bisa dibagikan dan tombol kembali bekerja.
 */
export function CekLokasi() {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const idKecamatan = params.get("kecamatan");
  const [titik, setTitik] = useState<{
    titik: Titik;
    dariPeta: boolean;
  } | null>(null);
  const [bukaPeta, setBukaPeta] = useState(false);
  const modeTampilan = titik ? `titik:${titik.titik.lat},${titik.titik.lng}` : idKecamatan ? `kec:${idKecamatan}` : `pilih:${bukaPeta}`;

  // Kembalikan guliran ke atas tiap beralih antara pemilih lokasi dan hasil pengecekan
  // agar halaman tidak mendarat di footer saat tinggi konten berubah.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [modeTampilan]);

  const pilihTitik = useCallback(
    (t: Titik, dariPeta = false) => {
      setTitik({ titik: t, dariPeta });
      if (idKecamatan) router.replace(path, { scroll: false });
    },
    [idKecamatan, path, router],
  );

  const pilihTitikPeta = useCallback(
    (t: Titik) => pilihTitik(t, true),
    [pilihTitik],
  );

  const pilihKecamatan = useCallback(
    (id: string) => {
      setTitik(null);
      router.push(`${path}?kecamatan=${encodeURIComponent(id)}`, {
        scroll: false,
      });
    },
    [path, router],
  );

  const ganti = useCallback(() => {
    setTitik(null);
    setBukaPeta(false);
    if (idKecamatan) router.push(path, { scroll: false });
  }, [idKecamatan, path, router]);

  // Dari ringkasan kecamatan: kembali ke pemilih dengan peta sudah terbuka (R19).
  const kePeta = useCallback(() => {
    ganti();
    setBukaPeta(true);
  }, [ganti]);

  // Hasil memakai tata letak selebar layar (Figma 27:1592): pita gelap penuh, isi di bingkai 1280px.
  if (titik)
    return (
      <div className={css.hasilPenuh} data-penuh>
        <Hasil
          pilihan={{ jenis: "titik", ...titik }}
          onGanti={ganti}
          onGps={pilihTitik}
        />
      </div>
    );
  if (idKecamatan)
    return (
      <div className={css.hasilPenuh} data-penuh>
        <Hasil
          pilihan={{ jenis: "wilayah", id: idKecamatan }}
          onGanti={ganti}
          onGps={pilihTitik}
          onPeta={kePeta}
        />
      </div>
    );
  return (
    <PemilihLokasi
      key={String(bukaPeta)}
      onTitik={pilihTitik}
      onTitikPeta={pilihTitikPeta}
      onKecamatan={pilihKecamatan}
      awalPeta={bukaPeta}
      padat
    />
  );
}
