import type { WMSOptions } from "leaflet";

/** Warna diambil dari token CSS agar peta sama dengan bagian situs lain. Hanya di browser. */
export function token(nama: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(nama).trim();
}

/** Di bawah zoom ini lapisan WMS PVMBG tidak dimuat sama sekali. */
export const ZOOM_MIN_WMS = 6;

/**
 * Opsi WMS "sopan" untuk GeoServer PVMBG (Ketentuan Teknis 3.4 dan 10.1, peringatan CSIRT ESDM 11 Des 2026).
 * Satu geser atau zoom bisa meminta ±20 ubin, jadi:
 * - ubin baru dimuat hanya setelah peta diam, tidak selama digeser atau di-zoom;
 * - ubin cadangan di luar layar dibatasi satu baris;
 * - tidak dimuat di zoom nasional (di bawah 6), di mana seluruh Indonesia butuh ratusan ubin.
 */
export const opsiWmsSopan: WMSOptions & { tiled: boolean } = {
  format: "image/png",
  transparent: true,
  version: "1.1.1",
  tiled: true,
  opacity: 0.65,
  minZoom: ZOOM_MIN_WMS,
  updateWhenIdle: true,
  updateWhenZooming: false,
  keepBuffer: 1,
  attribution: "Zona: MAGMA Indonesia, PVMBG (bukan kanal peringatan resmi)",
};
