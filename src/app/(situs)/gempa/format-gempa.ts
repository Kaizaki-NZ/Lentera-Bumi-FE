import type { Waktu } from "@/kontrak";

/** Singkatan provinsi dan wilayah yang ditulis MAGMA dengan huruf kapital dan tetap kapital. */
const SINGKATAN = new Set([
  "DIY", "DKI", "NTT", "NTB", "NAD", "JABAR", "JATENG", "JATIM", "SUMUT", "SUMBAR", "SUMSEL", "SULUT", "SULTENG",
  "SULSEL", "SULBAR", "SULTRA", "KALBAR", "KALTENG", "KALSEL", "KALTIM", "KALTARA", "MALUT", "PAPBAR", "HALSEL", "HALBAR",
  "HALTIM", "HALUT", "BABEL", "KEPRI",
]);

/**
 * "38 km BaratDaya GARUT-JABAR" → "38 km Barat Daya Garut, JABAR".
 * Hanya merapikan huruf dan pemisah; kata dan angka dari sumber tidak diubah.
 */
export function rapikanLokasi(teks: string) {
  return teks
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\s*-\s*/g, ", ")
    .split(/(\s+|,\s|\.)/)
    .map((k) => {
      if (!/[A-Za-z]/.test(k) || k === "km") return k;
      if (SINGKATAN.has(k.toUpperCase())) return k.toUpperCase();
      return k.toLowerCase().replace(/[a-z]/, (h) => h.toUpperCase());
    })
    .join("")
    .replace(/\.(?=[A-Za-z])/g, ". ");
}

/** 4.6 → "4,6" (selalu satu angka desimal, seperti di MAGMA). */
export const magnitudo = (m: number) => m.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const kedalaman = (km: number) => `${km.toLocaleString("id-ID", { maximumFractionDigits: 1 })} km`;

export const koordinat = (lat: number, lng: number) =>
  `${Math.abs(lat).toLocaleString("id-ID", { maximumFractionDigits: 2 })}° ${lat < 0 ? "LS" : "LU"} · ${Math.abs(lng).toLocaleString("id-ID", { maximumFractionDigits: 2 })}° BT`;

const tanggalPendek = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const hariWib = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" });

/**
 * Hari dari waktu sumber (WIB untuk gempa): "Hari ini", "Kemarin", atau "9 Des 2026".
 * Dibandingkan dengan tanggal hari ini di WIB, bukan zona perangkat.
 */
export function hari(w: Waktu, sekarang = new Date()) {
  const tgl = w.lokal.slice(0, 10);
  const hariIni = hariWib.format(sekarang);
  const kemarin = hariWib.format(new Date(sekarang.getTime() - 86_400_000));
  if (w.zona === "WIB" && tgl === hariIni) return "Hari ini";
  if (w.zona === "WIB" && tgl === kemarin) return "Kemarin";
  const d = new Date(`${tgl}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? tgl : tanggalPendek.format(d);
}

/** "14:12 WIB" atau dengan detik "14:12:08 WIB", persis jam sumber. */
export const jam = (w: Waktu, detik = false) => `${w.lokal.slice(11, detik ? 19 : 16)} ${w.zona}`;

const ROMAWI = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

/**
 * Rentang skala MMI yang disebut di teks intensitas sumber, mis. "II-III MMI di Garut" → [2, 3].
 * Teks aslinya tetap ditampilkan; rentang ini hanya untuk menandai skala.
 */
export function rentangMmi(teks: string | null): [number, number] | null {
  if (!teks) return null;
  const temuan = teks.toUpperCase().match(/\b(?:XII|XI|X|IX|VIII|VII|VI|V|IV|III|II|I)\b/g);
  if (!temuan) return null;
  const angka = temuan.map((r) => ROMAWI.indexOf(r) + 1);
  return [Math.min(...angka), Math.max(...angka)];
}

/** Gempa yang intensitasnya dilaporkan, artinya dirasakan warga. */
export const dirasakan = (mmi: string | null) => Boolean(mmi && mmi.trim());

/** Pecah rekomendasi jadi butir bila sumber menulisnya sebagai daftar <li> atau paragraf bernomor. */
export function butirRekomendasi(html: string): string[] | null {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const li = [...doc.querySelectorAll("li")].map((e) => e.textContent?.trim() ?? "").filter(Boolean);
  if (li.length > 1) return li;
  const p = [...doc.querySelectorAll("p")].map((e) => e.textContent?.trim() ?? "").filter(Boolean);
  const bernomor = p.filter((t) => /^\d+[.)]\s/.test(t));
  return bernomor.length > 1 && bernomor.length === p.length ? bernomor.map((t) => t.replace(/^\d+[.)]\s+/, "")) : null;
}

/** Hanya proxy gambar kita (/api/gambar, kontrak §3.6) atau tautan https. */
export const urlAman = (u: string | null) => {
  if (!u) return null;
  if (u.startsWith("/api/gambar?")) return u;
  try {
    return new URL(u).protocol === "https:" ? u : null;
  } catch {
    return null;
  }
};
