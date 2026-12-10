"use client";

import { useCallback, useState } from "react";
import { TitikSchema, type Titik } from "@/kontrak";

export type StatusGps =
  | { tahap: "diam" }
  | { tahap: "meminta" }
  | { tahap: "gagal"; pesan: string };

const PESAN: Record<number, string> = {
  1: "Izin lokasi ditolak. Pilih kecamatan di bawah, atau izinkan lokasi di pengaturan browser lalu coba lagi.",
  2: "Lokasi tidak bisa ditentukan. Pastikan GPS menyala, atau pilih kecamatan di bawah.",
  3: "Menentukan lokasi terlalu lama. Coba lagi di tempat terbuka, atau pilih kecamatan di bawah.",
};

/**
 * Meminta titik GPS sekali. Titik hanya disimpan di memori halaman dan dikirim ke /api/cek-lokasi;
 * tidak pernah ditaruh di URL atau localStorage.
 */
export function useGps(padaTitik: (titik: Titik) => void) {
  const [status, setStatus] = useState<StatusGps>({ tahap: "diam" });

  const minta = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setStatus({ tahap: "gagal", pesan: "Perangkat ini tidak mendukung GPS di browser. Pilih kecamatan di bawah." });
      return;
    }
    setStatus({ tahap: "meminta" });
    navigator.geolocation.getCurrentPosition(
      (posisi) => {
        const titik = TitikSchema.safeParse({ lat: posisi.coords.latitude, lng: posisi.coords.longitude });
        if (!titik.success) {
          setStatus({ tahap: "gagal", pesan: "Lokasi Anda di luar wilayah Indonesia yang dicakup peta PVMBG." });
          return;
        }
        setStatus({ tahap: "diam" });
        padaTitik(titik.data);
      },
      (galat) => setStatus({ tahap: "gagal", pesan: PESAN[galat.code] ?? PESAN[2] }),
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
    );
  }, [padaTitik]);

  return { status, minta };
}
