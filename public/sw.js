/*
 * Service worker Lentera Bumi: offline (PRD R9, R10) dan notifikasi push (R11).
 *
 * Ditulis tangan, bukan Serwist: @serwist/next butuh build webpack, sedangkan proyek ini
 * memakai Turbopack. Strateginya sama dengan PRD R10:
 * - Aset /_next/static/ (ber-hash) dan ikon: cache-first.
 * - Panduan Siaga: cache-first, diperbarui di latar.
 * - Halaman lain: network-first, cadangan cache, lalu /offline.
 * - Data GET /api/*: network-first, cadangan cache bertanda X-Lentera-Cache: lama
 *   (src/klien/api.ts mengubahnya jadi label "Data lama").
 *
 * Nama cache harus sama dengan src/klien/offline.ts. Bentuk pesan push: src/kontrak/push.ts.
 */

const VERSI = "v3"; // v3: ikon merek baru (lentera), cache ikon lama dibuang
const CACHE_ASET = `lentera-aset-${VERSI}`;
const CACHE_HALAMAN = `lentera-halaman-${VERSI}`;
const CACHE_API = `lentera-api-${VERSI}`;
const SEMUA_CACHE = [CACHE_ASET, CACHE_HALAMAN, CACHE_API];

const HALAMAN_OFFLINE = "/offline";
const HALAMAN_AWAL = ["/", "/rumah", "/panduan-siaga", HALAMAN_OFFLINE];
const IKON_AWAL = ["/ikon/ikon-192.png", "/ikon/ikon-siaga-192.png", "/ikon/ikon-bahaya-192.png", "/ikon/lencana-96.png"];
const HALAMAN_CACHE_DULU = ["/panduan-siaga"];

/* API yang tidak boleh disimpan: langganan push bersifat pribadi dan selalu harus segar. */
const API_TANPA_CACHE = ["/api/push/"];

const BATAS_HALAMAN = 40;
const BATAS_API = 80;

self.addEventListener("install", (event) => {
  event.waitUntil(
    Promise.all([
      caches
        .open(CACHE_HALAMAN)
        // Satu halaman gagal tidak boleh menggagalkan pemasangan.
        .then((c) => Promise.allSettled(HALAMAN_AWAL.map((u) => c.add(u)))),
      caches
        .open(CACHE_ASET)
        .then((c) => Promise.allSettled(IKON_AWAL.map((u) => c.add(u)))),
    ]).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((nama) =>
        Promise.all(nama.filter((n) => n.startsWith("lentera-") && !SEMUA_CACHE.includes(n)).map((n) => caches.delete(n))),
      )
      .then(() => self.clients.claim()),
  );
});

/** Buang entri paling lama agar cache tidak tumbuh tanpa batas. */
async function rapikan(namaCache, batas) {
  const cache = await caches.open(namaCache);
  const kunci = await cache.keys();
  await Promise.all(kunci.slice(0, Math.max(0, kunci.length - batas)).map((k) => cache.delete(k)));
}

function simpan(namaCache, kunci, res, batas) {
  if (!res || !res.ok || res.type !== "basic") return Promise.resolve();
  return caches
    .open(namaCache)
    .then((c) => c.put(kunci, res))
    .then(() => (batas ? rapikan(namaCache, batas) : undefined));
}

/** Kunci halaman tanpa query: ?bahaya= dan sejenisnya dibaca di klien. */
function kunciHalaman(url) {
  return url.origin + url.pathname;
}

async function asetCacheDulu(event) {
  const cocok = await caches.match(event.request, { cacheName: CACHE_ASET });
  if (cocok) return cocok;
  const res = await fetch(event.request);
  event.waitUntil(simpan(CACHE_ASET, event.request, res.clone()));
  return res;
}

async function halamanCacheDulu(event, url) {
  const kunci = kunciHalaman(url);
  const segar = fetch(event.request).then((res) => {
    event.waitUntil(simpan(CACHE_HALAMAN, kunci, res.clone(), BATAS_HALAMAN));
    return res;
  });
  const cocok = await caches.match(kunci, { cacheName: CACHE_HALAMAN });
  if (cocok) {
    event.waitUntil(segar.catch(() => undefined));
    return cocok;
  }
  return segar.catch(() => cadanganHalaman(kunci));
}

async function halamanJaringanDulu(event, url) {
  const kunci = kunciHalaman(url);
  try {
    const res = await fetch(event.request);
    event.waitUntil(simpan(CACHE_HALAMAN, kunci, res.clone(), BATAS_HALAMAN));
    return res;
  } catch {
    return cadanganHalaman(kunci);
  }
}

async function cadanganHalaman(kunci) {
  const cocok = await caches.match(kunci, { cacheName: CACHE_HALAMAN });
  if (cocok) return cocok;
  const offline = await caches.match(new URL(HALAMAN_OFFLINE, self.location.origin).href, { cacheName: CACHE_HALAMAN });
  return offline || Response.error();
}

async function apiJaringanDulu(event) {
  try {
    const res = await fetch(event.request);
    event.waitUntil(simpan(CACHE_API, event.request, res.clone(), BATAS_API));
    return res;
  } catch {
    const cocok = await caches.match(event.request, { cacheName: CACHE_API });
    if (!cocok) return Response.error();
    const kepala = new Headers(cocok.headers);
    kepala.set("X-Lentera-Cache", "lama");
    return new Response(cocok.body, { status: cocok.status, statusText: cocok.statusText, headers: kepala });
  }
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/ikon/")) {
    event.respondWith(asetCacheDulu(event));
    return;
  }

  if (url.pathname.startsWith("/api/")) {
    if (API_TANPA_CACHE.some((p) => url.pathname.startsWith(p))) return;
    event.respondWith(apiJaringanDulu(event));
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith(
      HALAMAN_CACHE_DULU.includes(url.pathname) ? halamanCacheDulu(event, url) : halamanJaringanDulu(event, url),
    );
  }
  // Permintaan lain (mis. data RSC saat pindah halaman) dibiarkan ke jaringan.
  // Bila gagal saat offline, Next.js memuat ulang penuh, dan itu ditangani di atas.
});

/* ───── Push (PRD R11) ───── */

self.addEventListener("push", (event) => {
  let pesan;
  try {
    pesan = event.data ? event.data.json() : null;
  } catch {
    pesan = null;
  }
  if (!pesan || typeof pesan.judul !== "string") return;

  const tautan = typeof pesan.tautan === "string" && pesan.tautan.startsWith("/") ? pesan.tautan : "/";
  const gabungan = `${pesan.judul} ${pesan.isi ?? ""} ${pesan.tag ?? ""}`;
  const kritis = /\b(level\s*iv|awas|tsunami|red)\b/i.test(gabungan);
  const siaga = !kritis && /\b(level\s*iii|siaga|orange|letusan|erupsi|uji)\b/i.test(gabungan);
  const mendesak = kritis || siaga;
  const icon = kritis
    ? "/ikon/ikon-bahaya-192.png"
    : siaga
      ? "/ikon/ikon-siaga-192.png"
      : "/ikon/ikon-192.png";

  const vibrate = kritis
    ? [600, 150, 600, 150, 600, 150, 800]
    : siaga
      ? [500, 150, 500, 150, 700]
      : [350, 150, 350];

  event.waitUntil(
    Promise.all([
      self.registration.showNotification(pesan.judul, {
        body: String(pesan.isi ?? ""),
        tag: String(pesan.tag ?? "lentera"),
        lang: "id",
        icon,
        badge: "/ikon/lencana-96.png",
        requireInteraction: mendesak,
        renotify: true,
        silent: false,
        vibrate,
        actions: [{ action: "buka", title: "Lihat arahan" }],
        data: { tautan },
      }),
      self.clients
        .matchAll({ type: "window", includeUncontrolled: true })
        .then((jendela) => {
          for (const j of jendela) {
            j.postMessage({ jenis: "lentera-push-masuk", mendesak, judul: pesan.judul });
          }
        })
        .catch(() => undefined),
    ]),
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
