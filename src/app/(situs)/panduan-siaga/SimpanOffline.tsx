"use client";

import { ArrowRight, Check } from "lucide-react";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import css from "./panduan.module.css";

/** Harus sama dengan CACHE_PANDUAN di public/sw.js. */
const CACHE_PANDUAN = "lentera-panduan-v1";
const ALAMAT = "/panduan-siaga";

type Tahap = "menyimpan" | "tersimpan" | "gagal";

const tanpaLangganan = () => () => {};
const didukung = () => "serviceWorker" in navigator && "caches" in window;

/** Halaman ini beserta CSS, JS, dan hurufnya; semuanya dari origin sendiri. */
function daftarBerkas() {
  const aset = performance
    .getEntriesByType("resource")
    .map((e) => new URL(e.name))
    .filter((u) => u.origin === location.origin && u.pathname.startsWith("/_next/static/"))
    .map((u) => u.pathname + u.search);
  return [ALAMAT, ...new Set(aset)];
}

async function simpan() {
  await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  const cache = await caches.open(CACHE_PANDUAN);
  // Satu berkas gagal tidak boleh membatalkan semuanya; yang wajib hanya halamannya.
  const hasil = await Promise.allSettled(daftarBerkas().map((u) => cache.add(u)));
  if (hasil[0].status === "rejected") throw hasil[0].reason;
}

/**
 * Panduan disimpan otomatis saat halaman pertama kali dibuka (PRD R9).
 * Tombol untuk menyimpan ulang, atau mencoba lagi bila gagal.
 */
export function SimpanOffline() {
  // Di server dianggap didukung; tombol tetap nonaktif sampai penyimpanan otomatis selesai.
  const bisa = useSyncExternalStore(tanpaLangganan, didukung, () => true);
  const [tahap, setTahap] = useState<Tahap>("menyimpan");

  const jalankan = useCallback(async () => {
    setTahap("menyimpan");
    try {
      await simpan();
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
