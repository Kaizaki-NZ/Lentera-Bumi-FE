"use client";

import { useState } from "react";
import { bacaTitipan, useDaftarRumah } from "@/klien/rumah";
import { Aktivasi } from "./Aktivasi";
import { TampilanRumah } from "./TampilanRumah";
import css from "./rumah.module.css";

/**
 * Siaga Rumah. Tanpa rumah tersimpan → aktivasi; dengan rumah → tampilan mode rumah yang aktif.
 * Bisa menyimpan beberapa rumah (mis. rumah orang tua); notifikasi tetap untuk satu rumah.
 * Rumah dibaca dari perangkat setelah hidrasi, jadi render server hanya menampilkan kerangka.
 */
export function Rumah() {
  const daftar = useDaftarRumah();
  // "Jadikan rumah saya" dari Cek Lokasi membuka aktivasi walau rumah lama sudah ada.
  const [aksi, setAksi] = useState<"ubah" | "tambah" | null>(() => (bacaTitipan() !== null ? "ubah" : null));

  if (daftar === undefined) {
    return <div className={css.kerangka} aria-busy="true" />;
  }
  const rumah = daftar.daftar[daftar.aktif] ?? null;
  if (!rumah || aksi) {
    return (
      <Aktivasi
        tambah={aksi === "tambah" && rumah !== null}
        jumlahRumah={daftar.daftar.length}
        onBatal={rumah && aksi ? () => setAksi(null) : undefined}
        // Rumah baru tersimpan sebelum langkah notifikasi; tahan aktivasi tetap tampil sampai warga selesai.
        onTersimpan={() => setAksi((a) => a ?? "ubah")}
        onSelesai={() => setAksi(null)}
      />
    );
  }
  return (
    <TampilanRumah
      key={daftar.aktif}
      rumah={rumah}
      daftar={daftar}
      onUbah={() => setAksi("ubah")}
      onTambah={() => setAksi("tambah")}
    />
  );
}
