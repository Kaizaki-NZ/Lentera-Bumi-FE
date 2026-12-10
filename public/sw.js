/*
 * Service worker Lentera Bumi: notifikasi push, dan Panduan Siaga offline (PRD R9).
 * Cache offline seluruh situs (PRD R10) menyusul lewat Serwist.
 * Bentuk pesan push: PesanPush di src/kontrak/push.ts.
 */

/* Harus sama dengan CACHE_PANDUAN di src/app/(situs)/panduan-siaga/SimpanOffline.tsx. */
const CACHE_PANDUAN = "lentera-panduan-v1";
const ALAMAT_PANDUAN = "/panduan-siaga";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

/*
 * Panduan: jaringan dulu agar isinya selalu terbaru, cache bila offline.
 * Aset /_next/static/ ber-hash, jadi aman dilayani dari cache bila sudah tersimpan.
 * Permintaan lain tidak disentuh.
 */
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate" && url.pathname === ALAMAT_PANDUAN) {
    event.respondWith(
      fetch(req).catch(() =>
        caches
          .open(CACHE_PANDUAN)
          .then((c) => c.match(ALAMAT_PANDUAN))
          .then((r) => r || Response.error()),
      ),
    );
    return;
  }

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches
        .open(CACHE_PANDUAN)
        .then((c) => c.match(req))
        .then((r) => r || fetch(req)),
    );
  }
});

self.addEventListener("push", (event) => {
  let pesan;
  try {
    pesan = event.data ? event.data.json() : null;
  } catch {
    pesan = null;
  }
  if (!pesan || typeof pesan.judul !== "string") return;

  const tautan = typeof pesan.tautan === "string" && pesan.tautan.startsWith("/") ? pesan.tautan : "/";
  event.waitUntil(
    self.registration.showNotification(pesan.judul, {
      body: String(pesan.isi ?? ""),
      tag: String(pesan.tag ?? "lentera"),
      lang: "id",
      data: { tautan },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const tujuan = new URL(event.notification.data?.tautan ?? "/", self.location.origin);
  // Hanya buka halaman di situs kita sendiri.
  if (tujuan.origin !== self.location.origin) return;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((jendela) => {
      for (const j of jendela) {
        if (new URL(j.url).origin === tujuan.origin && "focus" in j) {
          j.navigate(tujuan.href);
          return j.focus();
        }
      }
      return self.clients.openWindow(tujuan.href);
    }),
  );
});
