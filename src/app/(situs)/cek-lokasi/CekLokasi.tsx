"use client";

import { useCallback, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Titik } from "@/kontrak";
import { PemilihLokasi } from "./PemilihLokasi";
import { Hasil } from "./Hasil";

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
  const [titik, setTitik] = useState<{ titik: Titik; dariPeta: boolean } | null>(null);
  const [bukaPeta, setBukaPeta] = useState(false);

  const pilihTitik = useCallback(
    (t: Titik, dariPeta = false) => {
      setTitik({ titik: t, dariPeta });
      if (idKecamatan) router.replace(path, { scroll: false });
    },
    [idKecamatan, path, router],
  );

  const pilihTitikPeta = useCallback((t: Titik) => pilihTitik(t, true), [pilihTitik]);

  const pilihKecamatan = useCallback(
    (id: string) => {
      setTitik(null);
      router.push(`${path}?kecamatan=${encodeURIComponent(id)}`, { scroll: false });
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

  if (titik) return <Hasil pilihan={{ jenis: "titik", ...titik }} onGanti={ganti} onGps={pilihTitik} />;
  if (idKecamatan)
    return (
      <Hasil pilihan={{ jenis: "wilayah", id: idKecamatan }} onGanti={ganti} onGps={pilihTitik} onPeta={kePeta} />
    );
  return <PemilihLokasi key={String(bukaPeta)} onTitik={pilihTitik} onTitikPeta={pilihTitikPeta} onKecamatan={pilihKecamatan} awalPeta={bukaPeta} />;
}
