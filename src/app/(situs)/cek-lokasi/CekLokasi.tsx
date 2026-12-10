"use client";

import { useCallback, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Titik } from "@/kontrak";
import { PemilihLokasi } from "./PemilihLokasi";
import { Hasil } from "./Hasil";

/**
 * Dua jalur (PRD R4–R5):
 * - GPS → titik tepat, disimpan di memori saja (tidak di URL).
 * - Kecamatan → ?kecamatan=<id> di URL, supaya bisa dibagikan dan tombol kembali bekerja.
 */
export function CekLokasi() {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const idKecamatan = params.get("kecamatan");
  const [titik, setTitik] = useState<Titik | null>(null);

  const pilihTitik = useCallback(
    (t: Titik) => {
      setTitik(t);
      if (idKecamatan) router.replace(path, { scroll: false });
    },
    [idKecamatan, path, router],
  );

  const pilihKecamatan = useCallback(
    (id: string) => {
      setTitik(null);
      router.push(`${path}?kecamatan=${encodeURIComponent(id)}`, { scroll: false });
    },
    [path, router],
  );

  const ganti = useCallback(() => {
    setTitik(null);
    if (idKecamatan) router.push(path, { scroll: false });
  }, [idKecamatan, path, router]);

  if (titik) return <Hasil pilihan={{ jenis: "titik", titik }} onGanti={ganti} onGps={pilihTitik} />;
  if (idKecamatan)
    return <Hasil pilihan={{ jenis: "wilayah", id: idKecamatan }} onGanti={ganti} onGps={pilihTitik} />;
  return <PemilihLokasi onTitik={pilihTitik} onKecamatan={pilihKecamatan} />;
}
