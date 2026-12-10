"use client";

import { useEffect } from "react";
import { offlineDidukung, pasangServiceWorker } from "@/klien/offline";

/**
 * Memasang service worker setelah halaman selesai dimuat (PRD R10).
 * Hanya di build production: di `next dev`, cache aset akan menyajikan kode lama.
 */
export function PasangOffline() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !offlineDidukung()) return;
    const pasang = () => void pasangServiceWorker().catch(() => undefined);
    if (document.readyState === "complete") pasang();
    else window.addEventListener("load", pasang, { once: true });
    return () => window.removeEventListener("load", pasang);
  }, []);
  return null;
}
