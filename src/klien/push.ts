"use client";

/**
 * Langganan push sisi perangkat (PRD R11, docs/KONTRAK-API.md §3.7).
 * Yang disimpan di perangkat hanya id langganan dan nama wilayahnya.
 */
import type { JenisKabar, Langganan, LokasiLangganan } from "@/kontrak";
import { api, GalatApi } from "./api";

const KUNCI_SIMPAN = "lentera:langganan";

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

export function bacaLangganan(): LanggananTersimpan | null {
  try {
    const v = JSON.parse(localStorage.getItem(KUNCI_SIMPAN) ?? "null");
    return v && typeof v.id === "string" && typeof v.wilayah === "string" ? v : null;
  } catch {
    return null;
  }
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
  localStorage.setItem(KUNCI_SIMPAN, JSON.stringify({ id: data.id, wilayah: data.wilayah } satisfies LanggananTersimpan));
  return data;
}

/** Hapus langganan di backend dan di perangkat. */
export async function berhenti(id: string) {
  // Langganan yang sudah tidak ada di server (mis. dihapus karena kedaluwarsa) tetap dianggap berhasil
  // dihapus, supaya warga tidak terjebak di status "berlangganan" yang tidak bisa dimatikan.
  try {
    await api.push.hapus(id);
  } catch (e) {
    if (!(e instanceof GalatApi && e.kode === "TIDAK_DITEMUKAN")) throw e;
  }
  // Langganan di browser dan catatan lokal selalu dibersihkan, apa pun hasil langkah lain.
  try {
    const reg = await navigator.serviceWorker.getRegistration("/");
    await (await reg?.pushManager.getSubscription())?.unsubscribe();
  } finally {
    localStorage.removeItem(KUNCI_SIMPAN);
  }
}
