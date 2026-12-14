import type { TileLayer, WMSOptions } from "leaflet";

/** Warna diambil dari token CSS agar peta sama dengan bagian situs lain. Hanya di browser. */
export function token(nama: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(nama).trim();
}

/** Gaya peta dasar 100% open data untuk Peta Risiko (Ketentuan Teknis §10). */
export type GayaPetaDasar = "jalan" | "topografi" | "satelit";

export const DAFTAR_GAYA_PETA: readonly {
  id: GayaPetaDasar;
  label: string;
  labelPendek: string;
  keterangan: string;
}[] = [
  {
    id: "jalan",
    label: "Jalan",
    labelPendek: "Jalan",
    keterangan: "Peta jalan dan wilayah © kontributor OpenStreetMap (ODbL)",
  },
  {
    id: "topografi",
    label: "Topografi",
    labelPendek: "Topo",
    keterangan: "Peta kontur ketinggian & relief lereng OpenTopoMap (CC-BY-SA 3.0, data OSM & SRTM)",
  },
  {
    id: "satelit",
    label: "Satelit",
    labelPendek: "Satelit",
    keterangan: "Citra satelit bebas awan Copernicus Sentinel-2 Cloudless oleh EOX (CC BY 4.0) dengan label OpenStreetMap",
  },
] as const;

/**
 * Susun lapisan ubin dasar untuk Leaflet di `tilePane` (z-index 200), selalu di bawah
 * pane `zona` (WMS PVMBG, z-index 250), `hujan` (BMKG, z-index 300), dan penanda.
 */
export function buatLapisanDasar(L: typeof import("leaflet"), gaya: GayaPetaDasar): TileLayer[] {
  if (gaya === "topografi") {
    return [
      L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
        subdomains: "abc",
        maxZoom: 18,
        maxNativeZoom: 17,
        zIndex: 1,
        attribution:
          '&copy; <a href="https://opentopomap.org" target="_blank" rel="noopener noreferrer">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer">CC-BY-SA</a>), &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OSM</a>, SRTM',
      }),
    ];
  }
  if (gaya === "satelit") {
    return [
      L.tileLayer(
        "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/GoogleMapsCompatible/{z}/{y}/{x}.jpg",
        {
          maxZoom: 18,
          maxNativeZoom: 14,
          zIndex: 1,
          attribution:
            '<a href="https://s2maps.eu" target="_blank" rel="noopener noreferrer">Sentinel-2</a> oleh EOX (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>)',
        },
      ),
      L.tileLayer(
        "https://tiles.maps.eox.at/wmts/1.0.0/overlay_bright_3857/default/GoogleMapsCompatible/{z}/{y}/{x}.png",
        {
          maxZoom: 18,
          maxNativeZoom: 14,
          zIndex: 2,
          opacity: 0.85,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OSM</a>',
        },
      ),
    ];
  }
  return [
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      zIndex: 1,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
    }),
  ];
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
