import type { NextConfig } from "next";

/**
 * Backend ada di repo terpisah. Frontend tetap memanggil /api/* di domainnya sendiri,
 * lalu Next.js meneruskannya ke BACKEND_URL. Akibatnya:
 * - tidak perlu CORS, dan alamat backend tidak muncul di kode klien;
 * - service worker cukup meng-cache satu origin.
 * BACKEND_URL dibaca saat `next build` dan `next dev`, jadi harus ada sebelum build.
 */
const backendUrl = process.env.BACKEND_URL?.replace(/\/+$/, "");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,

  async rewrites() {
    if (!backendUrl) return [];
    return [{ source: "/api/:path*", destination: `${backendUrl}/api/:path*` }];
  },

  async headers() {
    return [
      {
        // Service worker selalu diambil versi terbaru.
        source: "/sw.js",
        headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          // GPS hanya untuk halaman kita sendiri; kamera dan mikrofon tidak dipakai.
          { key: "Permissions-Policy", value: "geolocation=(self), camera=(), microphone=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
