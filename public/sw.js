/*
 * Service worker Lentera Bumi — saat ini hanya untuk notifikasi push.
 * Cache offline (PRD R10) menyusul lewat Serwist.
 * Bentuk pesan: PesanPush di src/kontrak/push.ts.
 */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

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
