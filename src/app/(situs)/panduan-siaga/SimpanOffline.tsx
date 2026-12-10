"use client";

import { ArrowRight, Check } from "lucide-react";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { offlineDidukung, pasangServiceWorker } from "@/klien/offline";
import css from "./panduan.module.css";

type Tahap = "menyimpan" | "tersimpan" | "gagal";

const tanpaLangganan = () => () => {};

/** Di `next dev` service worker tidak dipasang (lihat PasangOffline). */
const AKTIF = process.env.NODE_ENV === "production";

/**
 * Panduan disimpan otomatis saat halaman pertama kali dibuka (PRD R9), bersama PasangOffline.
 * Tombol untuk menyimpan ulang, atau mencoba lagi bila gagal.
 */
export function SimpanOffline() {
  // Di server dianggap didukung; tombol tetap nonaktif sampai penyimpanan otomatis selesai.
  const bisa = useSyncExternalStore(tanpaLangganan, () => AKTIF && offlineDidukung(), () => true);
  const [tahap, setTahap] = useState<Tahap>("menyimpan");

  const jalankan = useCallback(async () => {
    setTahap("menyimpan");
    try {
      await pasangServiceWorker();
      setTahap("tersimpan");
    } catch {
      setTahap("gagal");
    }
  }, []);

  useEffect(() => {
    if (!bisa) return;
    // Tunggu halaman selesai memuat agar daftar aset lengkap.
    const mulai = () => void jalankan();
    if (document.readyState === "complete") mulai();
    else window.addEventListener("load", mulai, { once: true });
    return () => window.removeEventListener("load", mulai);
  }, [bisa, jalankan]);

  const pesan: Record<Tahap, string> = {
    menyimpan: "Menyimpan panduan…",
    tersimpan: "Tersimpan. Halaman ini bisa dibuka tanpa sinyal.",
    gagal: "Belum tersimpan untuk offline. Coba lagi, atau buka halaman ini di Chrome atau Safari.",
  };

  if (!bisa) {
    return <p className={css.statusOffline}>Browser ini belum bisa menyimpan halaman untuk offline.</p>;
  }

  return (
    <div className={css.offline}>
      <button
        type="button"
        className={css.tombolTerang}
        onClick={() => void jalankan()}
        disabled={tahap === "menyimpan"}
      >
        {tahap === "tersimpan" ? (
          <>
            <Check size={18} aria-hidden="true" />
            Simpan ulang
          </>
        ) : (
          <>
            Simpan untuk offline
            <ArrowRight size={18} aria-hidden="true" />
          </>
        )}
      </button>
      <p role="status" className={css.statusOffline}>
        {pesan[tahap]}
      </p>
    </div>
  );
}
