import type { NextConfig } from "next";
import {
  PHASE_DEVELOPMENT_SERVER,
  PHASE_PRODUCTION_BUILD,
} from "next/constants";

/**
 * Build production tidak boleh memakai data tiruan: status tiruan yang tampil saat penjurian
 * membuat karya tidak layak dinilai. Untuk mencoba build lokal, set NEXT_PUBLIC_API_TIRUAN=0.
 */
function tolakTiruanDiProduksi(phase: string) {
  // `next typegen` (dipakai typecheck) memuat konfigurasi dengan fase yang sama; ia tidak menghasilkan build.
  const sedangTypegen = process.argv.includes("typegen");
  const buildProduksi = phase === PHASE_PRODUCTION_BUILD && !sedangTypegen;
  if (buildProduksi && process.env.NEXT_PUBLIC_API_TIRUAN === "1") {
    throw new Error(
      "Build production ditolak: NEXT_PUBLIC_API_TIRUAN=1. Set ke 0 dan isi BACKEND_URL sebelum `npm run build`.",
    );
  }
}

/**
 * Content-Security-Policy halaman. Gambar MAGMA selalu lewat proxy /api/gambar (KONTRAK §3.6).
 * Host luar hanya untuk ubin gambar peta open data dan WMS publik PVMBG (`connect-src` tetap `'self'`):
 * - ubin peta dasar OpenStreetMap (`tile.openstreetmap.org`, ODbL);
 * - ubin kontur/topografi OpenTopoMap (`*.tile.opentopomap.org`, CC-BY-SA 3.0) di Peta Risiko;
 * - ubin satelit bebas awan Copernicus Sentinel-2 & label OSM oleh EOX (`tiles.maps.eox.at`, CC BY 4.0) di Peta Risiko;
 * - ubin WMS publik PVMBG (`vsi.esdm.go.id`, kontrak v0.4). Panitia mengizinkan Leaflet memanggilnya langsung
 *   agar beban ubin tersebar ke IP warga, bukan menumpuk di IP server kita.
 *
 * script-src masih memakai 'unsafe-inline' karena Next.js menyisipkan skrip inline (data RSC).
 * Pengganti yang lebih ketat adalah nonce per permintaan, tetapi itu memaksa semua halaman dirender
 * dinamis dan mematikan halaman statis serta cache offline. Batas lainnya tetap berlaku: tidak ada
 * skrip dari host luar, tidak ada <object>, <base>, form ke luar, atau framing.
 */
function cspHalaman(pengembangan: boolean) {
  const aturan = {
    "default-src": ["'self'"],
    // Mode pengembangan butuh eval dan websocket untuk muat ulang cepat.
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      ...(pengembangan ? ["'unsafe-eval'"] : []),
    ],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      "https://tile.openstreetmap.org",
      "https://*.tile.opentopomap.org",
      "https://tiles.maps.eox.at",
      "https://vsi.esdm.go.id",
    ],
    "font-src": ["'self'"],
    "connect-src": ["'self'", ...(pengembangan ? ["ws:"] : [])],
    "worker-src": ["'self'"],
    "manifest-src": ["'self'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };
  return Object.entries(aturan)
    .map(([k, v]) => `${k} ${v.join(" ")}`)
    .join("; ");
}

const buatKonfigurasi = (pengembangan: boolean): NextConfig => ({
  // Server mandiri di .next/standalone untuk image Docker (Dockerfile, docs/DEPLOY-COOLIFY.md).
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,

  async headers() {
    return [
      {
        // Service worker selalu diambil versi terbaru.
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          // GPS hanya untuk halaman kita sendiri; kamera dan mikrofon tidak dipakai.
          {
            key: "Permissions-Policy",
            value: "geolocation=(self), camera=(), microphone=()",
          },
          { key: "Content-Security-Policy", value: cspHalaman(pengembangan) },
          // HSTS diabaikan browser di HTTP biasa, jadi aman juga untuk uji lokal.
          ...(pengembangan
            ? []
            : [
                {
                  key: "Strict-Transport-Security",
                  value: "max-age=31536000; includeSubDomains",
                },
              ]),
        ],
      },
    ];
  },
});

export default function konfigurasi(phase: string): NextConfig {
  tolakTiruanDiProduksi(phase);
  return buatKonfigurasi(phase === PHASE_DEVELOPMENT_SERVER);
}
