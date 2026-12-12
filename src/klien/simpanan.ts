"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Simpanan kecil di perangkat ini (localStorage) yang sinkron antar-komponen dan antar-tab.
 * Hanya untuk data milik warga sendiri (centang daftar periksa, catatan latihan). Tidak pernah koordinat.
 */
const pendengar = new Set<() => void>();

function langganan(ubah: () => void) {
  pendengar.add(ubah);
  window.addEventListener("storage", ubah);
  return () => {
    pendengar.delete(ubah);
    window.removeEventListener("storage", ubah);
  };
}

function baca(kunci: string) {
  try {
    return localStorage.getItem(kunci);
  } catch {
    return null;
  }
}

export function tulisSimpanan(kunci: string, nilai: string | null) {
  try {
    if (nilai === null) localStorage.removeItem(kunci);
    else localStorage.setItem(kunci, nilai);
  } catch {
    // Penyimpanan diblokir; nilai hanya bertahan selama halaman terbuka tidak dijamin.
  }
  pendengar.forEach((p) => p());
}

/** Nilai mentah (string) dari `kunci`; `null` saat render server atau bila belum ada. */
export function useSimpanan(kunci: string): [string | null, (nilai: string | null) => void] {
  const nilai = useSyncExternalStore(
    langganan,
    () => baca(kunci),
    () => null,
  );
  const tulis = useCallback((n: string | null) => tulisSimpanan(kunci, n), [kunci]);
  return [nilai, tulis];
}

/** Urai JSON dengan aman; `cadangan` bila kosong atau rusak. */
export function uraiJson<T>(mentah: string | null, periksa: (v: unknown) => v is T, cadangan: T): T {
  if (!mentah) return cadangan;
  try {
    const v: unknown = JSON.parse(mentah);
    return periksa(v) ? v : cadangan;
  } catch {
    return cadangan;
  }
}
