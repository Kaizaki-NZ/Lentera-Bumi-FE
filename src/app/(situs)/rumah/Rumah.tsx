"use client";

import { useState } from "react";
import { bacaTitipan, useRumah } from "@/klien/rumah";
import { Aktivasi } from "./Aktivasi";
import { TampilanRumah } from "./TampilanRumah";
import css from "./rumah.module.css";

/**
 * Siaga Rumah. Tanpa rumah tersimpan → aktivasi; dengan rumah → tampilan mode.
 * Rumah dibaca dari perangkat setelah hidrasi, jadi render server hanya menampilkan kerangka.
 */
export function Rumah() {
  const rumah = useRumah();
  // "Jadikan rumah saya" dari Cek Lokasi membuka aktivasi walau rumah lama sudah ada.
  const [ubah, setUbah] = useState(() => bacaTitipan() !== null);

  if (rumah === undefined) {
    return <div className={css.kerangka} aria-busy="true" />;
  }
  if (!rumah || ubah) {
    return (
      <Aktivasi
        onBatal={rumah && ubah ? () => setUbah(false) : undefined}
        // Rumah baru tersimpan sebelum langkah notifikasi; tahan aktivasi tetap tampil sampai warga selesai.
        onTersimpan={() => setUbah(true)}
        onSelesai={() => setUbah(false)}
      />
    );
  }
  return <TampilanRumah rumah={rumah} onUbah={() => setUbah(true)} />;
}
