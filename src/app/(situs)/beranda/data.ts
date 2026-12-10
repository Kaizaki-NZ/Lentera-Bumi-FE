import type { GunungApiRingkas } from "@/kontrak";
import { api } from "@/klien/api";
import { sekali } from "@/klien/sekali";

/** Semua gunung api (dipakai pita, peta, dan kartu beranda). */
export const muatGunung = () => sekali("gunung:semua", () => api.gunungApi.daftar());
/** Halaman pertama kajian gempa. */
export const muatGempa = () => sekali("gempa:halaman-1", () => api.gempa.daftar(1));

/** Gunung di atas Normal, level tertinggi dahulu. */
export const diAtasNormal = (daftar: GunungApiRingkas[]) =>
  daftar.filter((g) => g.level.angka >= 2).sort((a, b) => b.level.angka - a.level.angka || a.nama.localeCompare(b.nama));

/**
 * Proyeksi equirectangular yang sama dengan gambar daratan di desain (Peta/Indonesia):
 * 94,6–139,76° BT dan 6,38° LU–9,31° LS. Hasilnya persen terhadap lebar dan tinggi gambar.
 */
export function posisi(lat: number, lng: number) {
  return { x: ((lng - 94.6) / 45.16) * 100, y: ((6.38 - lat) / 15.69) * 100 };
}

const formatJam = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZoneName: "short" });
export function jamDiperbarui(iso: string | null | undefined) {
  if (!iso) return null;
  const t = new Date(iso);
  return Number.isNaN(t.getTime()) ? null : formatJam.format(t);
}
