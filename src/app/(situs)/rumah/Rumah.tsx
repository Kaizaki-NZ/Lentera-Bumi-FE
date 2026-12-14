"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/klien/api";
import { bacaTitipan, modeRumahDariPeta, useDaftarRumah, type Mode } from "@/klien/rumah";
import { sekali } from "@/klien/sekali";
import { useData } from "@/klien/useData";
import { Aktivasi } from "./Aktivasi";
import { TampilanRumah } from "./TampilanRumah";
import css from "./rumah.module.css";

/**
 * Siaga Rumah. Tanpa rumah tersimpan → aktivasi; dengan rumah → tampilan mode rumah yang aktif.
 * Bisa menyimpan beberapa rumah (mis. rumah orang tua); notifikasi untuk maks. 3 rumah per perangkat (MAKS_LANGGANAN).
 * Rumah dibaca dari perangkat setelah hidrasi, jadi render server hanya menampilkan kerangka.
 */
export function Rumah() {
  const daftar = useDaftarRumah();
  // "Jadikan rumah saya" dari Cek Lokasi membuka aktivasi walau rumah lama sudah ada.
  const [aksi, setAksi] = useState<"ubah" | "tambah" | null>(() => (bacaTitipan() !== null ? "ubah" : null));
  const indeksAktif = daftar?.aktif ?? -1;

  // Kembalikan guliran ke atas tiap berpindah antara tampilan rumah, aktivasi, atau ganti rumah aktif
  // agar halaman pendek (mis. langkah aktivasi / spinner memuat) tidak mendarat di footer.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [aksi, indeksAktif]);

  // Muat level semua gunung sekali saat ada >1 rumah, supaya tanda mode di pemilih rumah
  // langsung terlihat dan tidak berkedip tiap warga berpindah antar-rumah.
  const butuhDaftar = (daftar?.daftar.length ?? 0) > 1;
  const daftarGunung = useData(
    async () => (butuhDaftar ? (await sekali("gunung:semua", () => api.gunungApi.daftar())).data : null),
    butuhDaftar ? "semua" : "diam",
  );

  const modeDaftar = useMemo<(Mode | null)[]>(() => {
    if (!daftar || daftar.daftar.length <= 1 || daftarGunung.status !== "berhasil" || !daftarGunung.hasil) return [];
    const peta = new Map<string, Mode>();
    for (const g of daftarGunung.hasil) {
      if (g.kode) peta.set(g.kode.toUpperCase(), g.level.angka);
    }
    return daftar.daftar.map((r) => modeRumahDariPeta(r, peta));
  }, [daftar, daftarGunung]);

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
      modeDaftar={modeDaftar}
      onUbah={() => setAksi("ubah")}
      onTambah={() => setAksi("tambah")}
    />
  );
}
