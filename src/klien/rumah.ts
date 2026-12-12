"use client";

import { useSyncExternalStore } from "react";
import { z } from "zod";
import type { HasilCekTitik, HasilCekWilayah, Level, TitikAmanKandidat, Titik } from "@/kontrak";
import { hurufJudul } from "./format";

/**
 * "Rumah saya" untuk Siaga Rumah. Disimpan di perangkat ini saja (localStorage), dan sengaja
 * tidak memuat koordinat rumah: hanya wilayah, kode gunung, tingkat KRB, jarak ke puncak yang
 * dibulatkan ke 1 km, arah kompas, dan titik kumpul pilihan (tempat umum).
 */
const KUNCI = "lentera:rumah";

const GunungRumahSchema = z.object({ kode: z.string(), nama: z.string() });

const TitikKumpulSchema = z.object({
  nama: z.string(),
  jenis: z.string(),
  /** Garis lurus dari rumah, dibulatkan 0,1 km. */
  jarakKm: z.number(),
  arah: z.string(),
  /** Koordinat tempat umum tujuan, untuk membuka arah di aplikasi peta. Bukan koordinat rumah. */
  tujuan: z.object({ lat: z.number(), lng: z.number() }),
  terverifikasi: z.boolean(),
});
export type TitikKumpul = z.infer<typeof TitikKumpulSchema>;

export const RumahSchema = z.object({
  versi: z.literal(1),
  jenis: z.enum(["titik", "wilayah"]),
  /** Untuk judul, mis. "Kab. Sleman, DI Yogyakarta" atau "Kec. Cangkringan, Kab. Sleman". */
  wilayah: z.string(),
  kabupaten: z.string(),
  /** Nama provinsi, untuk mencari nomor BPBD. Opsional: rumah yang disimpan sebelum 13 Des belum punya. */
  provinsi: z.string().optional(),
  /** Id kecamatan (kode wilayah MAGMA), hanya untuk rumah yang dipilih per kecamatan. Bukan koordinat. */
  idKecamatan: z.string().optional(),
  /** Gunung yang statusnya diikuti. Titik: gunung pemilik KRB atau gunung terdekat. Wilayah: semua gunung di kabupaten. */
  gunung: z.array(GunungRumahSchema),
  /** true bila rumah masuk KRB gunung pertama di `gunung`. */
  dalamKrb: z.boolean(),
  krb: z.union([z.literal(1), z.literal(2), z.literal(3)]).nullable(),
  jarakKm: z.number().int().nullable(),
  /** Arah rumah dilihat dari puncak, mis. "selatan". */
  arah: z.string().nullable(),
  gerakanTanah: z.string().nullable(),
  gempa: z.string().nullable(),
  tsunami: z.string().nullable(),
  titikKumpul: TitikKumpulSchema.nullable(),
  disimpan: z.string(),
});
export type Rumah = z.infer<typeof RumahSchema>;

/* ───────────── Simpanan (sinkron antar-tab) ───────────── */

const pendengar = new Set<() => void>();

function langganan(ubah: () => void) {
  pendengar.add(ubah);
  window.addEventListener("storage", ubah);
  return () => {
    pendengar.delete(ubah);
    window.removeEventListener("storage", ubah);
  };
}

function bacaMentah() {
  try {
    return localStorage.getItem(KUNCI);
  } catch {
    return null;
  }
}

const cacheUrai = new Map<string, Rumah | null>();
function urai(mentah: string | null): Rumah | null {
  if (!mentah) return null;
  if (cacheUrai.has(mentah)) return cacheUrai.get(mentah) ?? null;
  let hasil: Rumah | null = null;
  try {
    const v = RumahSchema.safeParse(JSON.parse(mentah));
    hasil = v.success ? v.data : null;
  } catch {
    hasil = null;
  }
  cacheUrai.set(mentah, hasil);
  return hasil;
}

function kabari() {
  pendengar.forEach((p) => p());
}

export function simpanRumah(rumah: Rumah) {
  try {
    localStorage.setItem(KUNCI, JSON.stringify(RumahSchema.parse(rumah)));
  } catch {
    // Penyimpanan diblokir; halaman tetap jalan selama tab terbuka tidak dijamin.
  }
  kabari();
}

export function hapusRumah() {
  try {
    localStorage.removeItem(KUNCI);
  } catch {
    // abaikan
  }
  kabari();
}

/** `undefined` selama render server dan hidrasi pertama; `null` bila belum ada rumah. */
export function useRumah(): Rumah | null | undefined {
  const mentah = useSyncExternalStore(langganan, bacaMentah, () => undefined);
  return mentah === undefined ? undefined : urai(mentah);
}

/* ───────────── Titipan dari Cek Lokasi (hanya di memori) ───────────── */

export type TitipanLokasi =
  | { jenis: "titik"; titik: Titik; dariPeta: boolean }
  | { jenis: "wilayah"; id: string };

let titipan: TitipanLokasi | null = null;

/**
 * "Jadikan rumah saya" di Cek Lokasi menitipkan pilihan di memori modul sebelum pindah ke /rumah.
 * Tidak lewat URL atau penyimpanan, jadi koordinat tidak pernah tertulis.
 */
export function titipLokasi(t: TitipanLokasi) {
  titipan = t;
}

/** Dibaca tanpa dihapus, supaya aman dipanggil dua kali oleh StrictMode; hapus dengan `buangTitipan`. */
export function bacaTitipan(): TitipanLokasi | null {
  return titipan;
}

export function buangTitipan() {
  titipan = null;
}

/* ───────────── Mode ───────────── */

export type Mode = 1 | 2 | 3 | 4;

/** Mode selalu 1:1 dengan level resmi PVMBG. Tidak ada skor buatan. */
export const MODE: Record<Mode, { nama: string; level: Level["label"]; ringkas: string }> = {
  1: { nama: "Bersiap", level: "Normal", ringkas: "Waktu yang tepat untuk menyiapkan keluarga." },
  2: { nama: "Periksa", level: "Waspada", ringkas: "Periksa kesiapan keluarga dan ikuti kabar resmi." },
  3: { nama: "Siap mengungsi", level: "Siaga", ringkas: "Siapkan keluarga untuk berangkat bila diminta petugas." },
  4: { nama: "Darurat", level: "Awas", ringkas: "Ikuti arahan petugas dan menuju titik kumpul." },
};

/* ───────────── Membangun data rumah dari hasil cek lokasi ───────────── */

const ARAH = ["utara", "timur laut", "timur", "tenggara", "selatan", "barat daya", "barat", "barat laut"];

/** Arah titik `ke` dilihat dari titik `dari`, delapan mata angin. */
export function arahKompas(dari: Titik, ke: Titik) {
  const rad = (d: number) => (d * Math.PI) / 180;
  const y = Math.sin(rad(ke.lng - dari.lng)) * Math.cos(rad(ke.lat));
  const x =
    Math.cos(rad(dari.lat)) * Math.sin(rad(ke.lat)) -
    Math.sin(rad(dari.lat)) * Math.cos(rad(ke.lat)) * Math.cos(rad(ke.lng - dari.lng));
  const derajat = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  return ARAH[Math.round(derajat / 45) % 8];
}

export function jadiTitikKumpul(k: TitikAmanKandidat): TitikKumpul {
  return {
    nama: k.nama,
    jenis: k.jenis,
    jarakKm: Math.round(k.jarakGarisLurusKm * 10) / 10,
    arah: k.arahKompas.toLowerCase(),
    tujuan: { lat: Math.round(k.titik.lat * 1e5) / 1e5, lng: Math.round(k.titik.lng * 1e5) / 1e5 },
    terverifikasi: k.terverifikasiAmanMagma,
  };
}

/** Data rumah dari hasil per titik. Koordinat rumah hanya dipakai di sini untuk arah, lalu dibuang. */
export function rumahDariTitik(hasil: HasilCekTitik, titik: Titik, titikKumpul: TitikKumpul | null): Rumah {
  const gunungKrb = hasil.krb?.gunung ?? null;
  const terdekat = hasil.gunungTerdekat[0] ?? null;
  const g = gunungKrb ?? terdekat;
  const jarakKm = hasil.krb?.jarakKePuncakKm ?? (gunungKrb ? null : (terdekat?.jarakKm ?? null));
  return {
    versi: 1,
    jenis: "titik",
    wilayah: `${hurufJudul(hasil.kabupaten)}, ${hurufJudul(hasil.provinsi)}`,
    kabupaten: hurufJudul(hasil.kabupaten),
    provinsi: hurufJudul(hasil.provinsi),
    gunung: g?.kode ? [{ kode: g.kode, nama: g.nama }] : [],
    dalamKrb: Boolean(hasil.krb && gunungKrb),
    krb: hasil.krb?.tingkat ?? null,
    jarakKm: jarakKm === null ? null : Math.max(1, Math.round(jarakKm)),
    arah: g ? arahKompas(g.titik, titik) : null,
    gerakanTanah: hasil.gerakanTanah ? `Kerentanan ${hasil.gerakanTanah.tingkat.toLowerCase()}` : null,
    gempa: hasil.gempa?.kelas ?? null,
    tsunami: hasil.tsunami ? `Rawan ${hasil.tsunami.tingkat.toLowerCase()}` : null,
    titikKumpul,
    disimpan: new Date().toISOString(),
  };
}

/** Data rumah dari pilihan kecamatan: tingkat kabupaten, tanpa zona dan tanpa titik kumpul. */
export function rumahDariWilayah(hasil: HasilCekWilayah, idKecamatan: string): Rumah {
  return {
    versi: 1,
    jenis: "wilayah",
    wilayah: `Kec. ${hurufJudul(hasil.kecamatan)}, ${hurufJudul(hasil.kabupaten)}`,
    kabupaten: hurufJudul(hasil.kabupaten),
    provinsi: hurufJudul(hasil.provinsi),
    idKecamatan,
    gunung: hasil.gunungApi.flatMap((g) => (g.kode ? [{ kode: g.kode, nama: g.nama }] : [])),
    dalamKrb: false,
    krb: null,
    jarakKm: null,
    arah: null,
    gerakanTanah: null,
    gempa: null,
    tsunami: null,
    titikKumpul: null,
    disimpan: new Date().toISOString(),
  };
}

/** Tautan arah ke titik kumpul di aplikasi peta. Asal perjalanan diisi aplikasi peta sendiri. */
export function tautanArah(t: TitikKumpul) {
  return `https://www.google.com/maps/dir/?api=1&destination=${t.tujuan.lat},${t.tujuan.lng}&travelmode=walking`;
}

/** Teks "Kabari keluarga". Tanpa koordinat, karena bisa diteruskan ke grup mana pun. */
export function teksKabari(rumah: Rumah, mode: Mode, gunung: string | null, levelTeks: string | null) {
  const baris = [`Kabar dari rumah (${rumah.wilayah}).`];
  if (gunung && levelTeks) baris.push(`Status resmi ${gunung}: ${levelTeks}. Mode rumah kami: ${MODE[mode].nama}.`);
  if (rumah.titikKumpul) {
    baris.push(
      mode >= 3
        ? `Kami menuju titik kumpul ${rumah.titikKumpul.nama}, arah ${rumah.titikKumpul.arah} dari rumah.`
        : `Titik kumpul keluarga: ${rumah.titikKumpul.nama}, arah ${rumah.titikKumpul.arah} dari rumah.`,
    );
  }
  baris.push(
    "Darurat: 112 (bebas pulsa).",
    "Sumber status: MAGMA Indonesia, PVMBG. Lentera Bumi bukan kanal peringatan resmi PVMBG.",
  );
  return baris.join("\n");
}
