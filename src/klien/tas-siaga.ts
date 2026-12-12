"use client";

import { useMemo, useSyncExternalStore } from "react";
import { ISI_TAS } from "@/app/(situs)/panduan-siaga/konten";

/** Centang isi tas siaga. Hanya di perangkat ini; dipakai Panduan Siaga dan Siaga Rumah. */
const KUNCI_SIMPAN = "lentera:tas-siaga";

const pendengar = new Set<() => void>();

function langganan(ubah: () => void) {
  pendengar.add(ubah);
  // Tab lain di perangkat yang sama ikut sinkron.
  window.addEventListener("storage", ubah);
  return () => {
    pendengar.delete(ubah);
    window.removeEventListener("storage", ubah);
  };
}

function bacaMentah() {
  try {
    return localStorage.getItem(KUNCI_SIMPAN) ?? "[]";
  } catch {
    return "[]";
  }
}

function urai(mentah: string): string[] {
  try {
    const v = JSON.parse(mentah);
    return Array.isArray(v) ? v.filter((x): x is string => (ISI_TAS as readonly string[]).includes(x)) : [];
  } catch {
    return [];
  }
}

export function useTasSiaga() {
  // Server selalu "[]"; nilai tersimpan dibaca setelah hydrate.
  const mentah = useSyncExternalStore(langganan, bacaMentah, () => "[]");
  const siap = useMemo(() => urai(mentah), [mentah]);

  function ubah(barang: string, centang: boolean) {
    const baru = centang ? [...siap, barang] : siap.filter((b) => b !== barang);
    try {
      localStorage.setItem(KUNCI_SIMPAN, JSON.stringify(baru));
    } catch {
      // Penyimpanan diblokir: centang tidak bisa disimpan.
    }
    pendengar.forEach((p) => p());
  }

  return { siap, ubah, total: ISI_TAS.length };
}
