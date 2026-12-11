import { hurufJudul } from "@/klien/format";
import type { LaporanKhususRingkas } from "@/kontrak";
import type { BahayaArtikel } from "./konten";

/** Jenis bahaya rilis untuk ikon sampul. Hanya membaca gunung terkait dan kata di judul asli. */
export function bahayaLaporan(l: LaporanKhususRingkas): BahayaArtikel {
  if (l.gunung) return "gunung";
  const j = l.judul.toUpperCase();
  if (j.includes("GEMPA")) return "gempa";
  if (j.includes("GERAKAN TANAH") || j.includes("LONGSOR")) return "longsor";
  if (j.includes("GUNUNG")) return "gunung";
  return "umum";
}

/** Judul rilis ditulis kapital semua di sumber; ditampilkan dengan huruf judul, kata-katanya tidak diubah. */
export const judulLaporan = (l: { judul: string }) =>
  hurufJudul(l.judul.replace(/\s+/g, " ").trim())
    // Angka Romawi level dan zona waktu tetap kapital, seperti di sumber.
    .replace(/\b(Ii|Iii|Iv)\b/g, (m) => m.toUpperCase())
    .replace(/\b(Wib|Wita|Wit)\b/g, (m) => m.toUpperCase())
    // "DI" hanya singkatan di "DI Yogyakarta" dan "DI Aceh"; selain itu kata depan "di".
    .replace(/\bDI (?!(Yogyakarta|Aceh)\b)/g, "di ")
    .replace(/\((\p{Ll})/gu, (_, h: string) => `(${h.toUpperCase()}`)
    // Kata tugas di tengah judul tetap huruf kecil, sesuai kaidah judul bahasa Indonesia.
    .replace(/(?<=\S )(Dari|Ke|Pada|Yang|Untuk|Dengan|Oleh)\b/g, (k) =>
      k.toLowerCase(),
    );

/** "Nomor : 1999.Lap/..." menjadi "No. 1999.Lap/...". */
export const nomorLaporan = (n: string | null) =>
  n ? `No. ${n.replace(/^Nomor\s*:\s*/i, "").trim()}` : null;

const formatTgl = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
export const tanggalLaporan = (ymd: string) => {
  const t = new Date(`${ymd}T00:00:00Z`);
  return Number.isNaN(t.getTime()) ? ymd : formatTgl.format(t);
};

/** Slug vsi.esdm.go.id: huruf kecil, angka, tanda hubung. Selain itu ditolak sebelum memanggil API. */
export const ROUTE_SAH = /^[a-z0-9-]{1,200}$/;
