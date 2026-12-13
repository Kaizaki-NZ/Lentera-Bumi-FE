"use client";

/**
 * Langganan push sisi perangkat (PRD R11, docs/KONTRAK-API.md §3.7).
 * Yang disimpan di perangkat hanya id langganan dan nama wilayahnya.
 */
import type { JenisKabar, Langganan, LokasiLangganan } from "@/kontrak";
import { api, GalatApi } from "./api";

const KUNCI_SIMPAN = "lentera:langganan";
const KUNCI_DAFTAR = "lentera:langganan-daftar";
export const MAKS_LANGGANAN = 3;

export type Dukungan = "didukung" | "perlu-pasang-ios" | "tidak-didukung";

export function cekDukungan(): Dukungan {
  if (typeof window === "undefined") return "tidak-didukung";
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const terpasang = window.matchMedia("(display-mode: standalone)").matches;
  if (ios && !terpasang) return "perlu-pasang-ios";
  const ada = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  return ada ? "didukung" : "tidak-didukung";
}

export type LanggananTersimpan = { id: string; wilayah: string };

function simpanDaftar(daftar: LanggananTersimpan[]) {
  const unik: LanggananTersimpan[] = [];
  for (const item of daftar) {
    if (!item || typeof item.id !== "string" || typeof item.wilayah !== "string") continue;
    if (unik.some((x) => x.id === item.id)) continue;
    unik.push({ id: item.id, wilayah: item.wilayah });
    if (unik.length >= MAKS_LANGGANAN) break;
  }
  if (unik.length === 0) {
    localStorage.removeItem(KUNCI_DAFTAR);
    localStorage.removeItem(KUNCI_SIMPAN);
  } else {
    localStorage.setItem(KUNCI_DAFTAR, JSON.stringify(unik));
    localStorage.setItem(KUNCI_SIMPAN, JSON.stringify(unik[0]));
  }
}

export function bacaSemuaLangganan(): LanggananTersimpan[] {
  if (typeof window === "undefined") return [];
  try {
    const mentahDaftar = localStorage.getItem(KUNCI_DAFTAR);
    if (mentahDaftar) {
      const parsed = JSON.parse(mentahDaftar);
      if (Array.isArray(parsed)) {
        return parsed
          .filter(
            (v): v is LanggananTersimpan =>
              Boolean(v && typeof v.id === "string" && typeof v.wilayah === "string"),
          )
          .slice(0, MAKS_LANGGANAN);
      }
    }
    const v = JSON.parse(localStorage.getItem(KUNCI_SIMPAN) ?? "null");
    if (v && typeof v.id === "string" && typeof v.wilayah === "string") {
      return [{ id: v.id, wilayah: v.wilayah }];
    }
    return [];
  } catch {
    return [];
  }
}

export function bacaLangganan(): LanggananTersimpan | null {
  return bacaSemuaLangganan()[0] ?? null;
}

function kunciKeByte(base64url: string) {
  const pad = "=".repeat((4 - (base64url.length % 4)) % 4);
  const biner = atob((base64url + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(biner, (c) => c.charCodeAt(0));
}

export class GalatPush extends Error {
  override name = "GalatPush";
}

/** Minta izin, daftarkan ke push service browser, lalu kirim langganan ke backend. */
export async function berlangganan(lokasi: LokasiLangganan, jenis: JenisKabar[]): Promise<Langganan> {
  const izin = await Notification.requestPermission();
  if (izin !== "granted") {
    throw new GalatPush(
      izin === "denied"
        ? "Notifikasi diblokir di browser ini. Izinkan notifikasi untuk situs ini di pengaturan browser, lalu coba lagi."
        : "Izin notifikasi belum diberikan.",
    );
  }

  let reg: ServiceWorkerRegistration;
  try {
    reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    await navigator.serviceWorker.ready;
  } catch {
    throw new GalatPush(
      "Browser ini tidak bisa memasang layanan notifikasi. Coba buka Lentera Bumi di Chrome, Edge, Firefox, atau Safari terbaru, dan pastikan tidak dalam mode penyamaran.",
    );
  }
  const { data: kunci } = await api.push.kunciPublik();

  let sub: PushSubscription | null;
  try {
    sub = await reg.pushManager.getSubscription();
    sub ??= await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: kunciKeByte(kunci.kunci),
    });
  } catch {
    throw new GalatPush("Layanan notifikasi browser sedang tidak bisa dihubungi. Periksa koneksi, lalu coba lagi.");
  }

  const json = sub.toJSON();
  const { data } = await api.push.buat({
    langgananPush: { endpoint: json.endpoint ?? "", keys: { p256dh: json.keys?.p256dh ?? "", auth: json.keys?.auth ?? "" } },
    lokasi,
    jenis,
  });
  const lama = bacaSemuaLangganan().filter((x) => x.id !== data.id);
  simpanDaftar([...lama, { id: data.id, wilayah: data.wilayah }]);
  return data;
}

/** Hapus satu langganan di backend; lepas langganan push browser hanya bila tidak ada rumah tersisa. */
export async function berhenti(id: string) {
  // Langganan yang sudah tidak ada di server (mis. dihapus karena kedaluwarsa) tetap dianggap berhasil
  // dihapus, supaya warga tidak terjebak di status "berlangganan" yang tidak bisa dimatikan.
  try {
    await api.push.hapus(id);
  } catch (e) {
    if (!(e instanceof GalatApi && e.kode === "TIDAK_DITEMUKAN")) throw e;
  }
  const sisa = bacaSemuaLangganan().filter((x) => x.id !== id);
  try {
    if (sisa.length === 0) {
      const reg = await navigator.serviceWorker.getRegistration("/");
      await (await reg?.pushManager.getSubscription())?.unsubscribe();
    }
  } finally {
    simpanDaftar(sisa);
  }
}

/** Putar nada peringatan singkat memakai Web Audio API (0 berkas eksternal, jalan saat tab terbuka). */
export function bunyikanNadaPeringatan(mendesak = true): void {
  if (typeof window === "undefined") return;
  const Ctx =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;
  try {
    const ctx = new Ctx();
    const nada = mendesak ? [880, 660, 880] : [660, 880];
    const mulai = ctx.currentTime + 0.02;
    nada.forEach((frek, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t0 = mulai + idx * 0.2;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(frek, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.22, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.17);
    });
    window.setTimeout(() => {
      void ctx.close().catch(() => undefined);
    }, 900);
  } catch {
    // Abaikan bila kebijakan autoplay browser menahan audio.
  }
}

/** Dengarkan sinyal push masuk dari Service Worker saat tab terbuka untuk memutar nada peringatan. */
export function dengarPushMasuk(): () => void {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return () => {};
  const handler = (event: MessageEvent) => {
    const data = event.data as { jenis?: string; mendesak?: boolean } | null;
    if (data?.jenis === "lentera-push-masuk") {
      bunyikanNadaPeringatan(Boolean(data.mendesak));
    }
  };
  navigator.serviceWorker.addEventListener("message", handler);
  return () => navigator.serviceWorker.removeEventListener("message", handler);
}

/** Tampilkan 1 notifikasi uji lokal (instan dengan timeout pengaman, ikon bahaya, & nada peringatan). */
export async function ujiNotifikasiLokal(wilayah?: string): Promise<void> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    throw new GalatPush("Browser ini belum mendukung notifikasi.");
  }
  const izin = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
  if (izin !== "granted") {
    throw new GalatPush("Izin notifikasi belum aktif di browser ini.");
  }

  bunyikanNadaPeringatan(true);
  const polaGetarDarurat = [600, 150, 600, 150, 600, 150, 800];
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(polaGetarDarurat);
    } catch {
      // Abaikan bila perangkat tidak mendukung vibrasi.
    }
  }

  const judul = "Uji Peringatan · Lentera Bumi";
  const body = `Notifikasi aktif${wilayah ? ` untuk ${wilayah}` : ""}. Ini pesan uji lokal di perangkat Anda. Bukan kanal peringatan resmi PVMBG.`;
  const tag = `uji-lokal-${Date.now()}`;

  if ("serviceWorker" in navigator) {
    try {
      let reg = await navigator.serviceWorker.getRegistration("/");
      if (!reg) {
        reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      }
      if (!reg.active) {
        await Promise.race([
          navigator.serviceWorker.ready,
          new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error("timeout")), 3_000)),
        ]);
      }
      await reg.showNotification(judul, {
        body,
        tag,
        lang: "id",
        icon: "/ikon/ikon-bahaya-192.png",
        badge: "/ikon/lencana-96.png",
        requireInteraction: true,
        silent: false,
        data: { tautan: "/rumah" },
        ...({
          renotify: true,
          vibrate: polaGetarDarurat,
          actions: [{ action: "buka", title: "Lihat arahan" }],
        } as NotificationOptions),
      });
      return;
    } catch {
      // Fallback instan ke Notification API standar bila SW belum aktif / timeout 3 detik
    }
  }

  new Notification(judul, {
    body,
    tag,
    lang: "id",
    icon: "/ikon/ikon-bahaya-192.png",
    requireInteraction: true,
    silent: false,
  });
}
