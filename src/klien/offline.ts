"use client";

/**
 * Pendaftaran service worker dan penyimpanan halaman untuk offline (PRD R9, R10).
 * Nama cache harus sama dengan public/sw.js.
 */

// Wajib sama dengan VERSI di public/sw.js: saat activate, sw.js menghapus semua cache lentera-* versi lain,
// jadi halaman yang disimpan ke nama cache lama hilang dan "Simpan untuk offline" tidak bekerja.
const VERSI = "v3";
const CACHE_ASET = `lentera-aset-${VERSI}`;
const CACHE_HALAMAN = `lentera-halaman-${VERSI}`;

export function offlineDidukung() {
  return "serviceWorker" in navigator && "caches" in window;
}

/**
 * Halaman yang dibuka sebelum service worker aktif belum lewat cache-nya.
 * Simpan halaman ini beserta CSS, JS, dan hurufnya (semuanya dari origin sendiri).
 */
export async function simpanHalamanIni() {
  const aset = performance
    .getEntriesByType("resource")
    .map((e) => new URL(e.name))
    .filter((u) => u.origin === location.origin && u.pathname.startsWith("/_next/static/"))
    .map((u) => u.href);

  const [cacheAset, cacheHalaman] = await Promise.all([caches.open(CACHE_ASET), caches.open(CACHE_HALAMAN)]);
  const halaman = location.origin + location.pathname;
  const hasil = await Promise.allSettled([
    cacheHalaman.add(halaman),
    ...[...new Set(aset)].map(async (u) => {
      if (!(await cacheAset.match(u))) await cacheAset.add(u);
    }),
  ]);
  // Yang wajib hanya halamannya; satu aset gagal tidak membatalkan semuanya.
  if (hasil[0].status === "rejected") throw hasil[0].reason;
}

export async function halamanTersimpan(path: string) {
  const cache = await caches.open(CACHE_HALAMAN);
  return Boolean(await cache.match(location.origin + path));
}

/** Daftarkan service worker, lalu simpan halaman pertama yang dibuka. */
export async function pasangServiceWorker() {
  await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  await navigator.serviceWorker.ready;
  await simpanHalamanIni();
}
