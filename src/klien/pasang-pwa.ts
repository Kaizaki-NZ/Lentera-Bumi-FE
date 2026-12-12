"use client";

import { useSyncExternalStore } from "react";

/**
 * "Pasang di Layar Utama". Chrome/Edge Android mengirim `beforeinstallprompt` sekali, sering sebelum
 * komponen mana pun dipasang, jadi event ditangkap di tingkat modul dan disimpan untuk dipakai tombol.
 * Safari iOS tidak punya event ini: tombol menampilkan panduan dua langkah.
 */
type EventPasang = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export type KeadaanPasang = "terpasang" | "bisa-dipasang" | "panduan-ios" | "tidak-tersedia";

let tertunda: EventPasang | null = null;
let terpasang = false;
const pendengar = new Set<() => void>();
const kabari = () => pendengar.forEach((p) => p());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    // Tahan prompt bawaan; warga memilih sendiri lewat tombol kita.
    e.preventDefault();
    tertunda = e as EventPasang;
    kabari();
  });
  window.addEventListener("appinstalled", () => {
    tertunda = null;
    terpasang = true;
    kabari();
  });
}

function baca(): KeadaanPasang {
  const mandiri =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (terpasang || mandiri) return "terpasang";
  if (tertunda) return "bisa-dipasang";
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return ios ? "panduan-ios" : "tidak-tersedia";
}

function langganan(ubah: () => void) {
  pendengar.add(ubah);
  return () => pendengar.delete(ubah);
}

export function useKeadaanPasang(): KeadaanPasang {
  return useSyncExternalStore(langganan, baca, () => "tidak-tersedia");
}

/** Membuka dialog pasang bawaan peramban. Hasilnya `true` bila warga menerima. */
export async function mintaPasang(): Promise<boolean> {
  const e = tertunda;
  if (!e) return false;
  tertunda = null;
  await e.prompt();
  const { outcome } = await e.userChoice;
  kabari();
  return outcome === "accepted";
}
