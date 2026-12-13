import type { GunungApiRingkas } from "@/kontrak";
import { api } from "@/klien/api";
import { sekali } from "@/klien/sekali";

/** Semua gunung api (dipakai pita, peta, dan kartu beranda). */
export const muatGunung = () => sekali("gunung:semua", () => api.gunungApi.daftar());
/** Halaman pertama kajian gempa. */
export const muatGempa = () => sekali("gempa:halaman-1", () => api.gempa.daftar(1));
/** Halaman pertama tanggapan gerakan tanah. */
export const muatGerakanTanah = () => sekali("gerakan-tanah:halaman-1", () => api.gerakanTanah.daftar());
/** Detail satu gunung (untuk rekomendasi di kartu). */
/** Rilis resmi PVMBG (laporan khusus) dan letusan terbaru, dari backend v0.3. */
export const muatLaporanKhusus = () => sekali("kabar:laporan-khusus:1", () => api.kabar.laporanKhusus(1));
export const muatKabarTerbaru = () => sekali("kabar:terbaru", () => api.kabar.terbaru());
export const muatDetail = (kode: string) => sekali(`gunung:${kode}`, () => api.gunungApi.detail(kode));

/** Gunung di atas Normal, level tertinggi dahulu. */
export const diAtasNormal = (daftar: GunungApiRingkas[]) =>
  daftar.filter((g) => g.level.angka >= 2).sort((a, b) => b.level.angka - a.level.angka || a.nama.localeCompare(b.nama));

/**
 * Proyeksi equirectangular yang sama dengan gambar /gambar/peta-indonesia.webp (relief dan garis pantai
 * Natural Earth 1:10m): 94,6–141,4° BT dan 6,4° LU–11,2° LS. Hasilnya persen terhadap lebar dan tinggi gambar.
 */
export function posisi(lat: number, lng: number) {
  return { x: ((lng - 94.6) / 46.8) * 100, y: ((6.4 - lat) / 17.6) * 100 };
}

const formatJam = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZoneName: "short" });
const formatTanggalJam = new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" });

function tanggal(iso: string | null | undefined) {
  if (!iso) return null;
  const t = new Date(iso);
  return Number.isNaN(t.getTime()) ? null : t;
}

/** "14.20 WIB" */
export const jamDiperbarui = (iso: string | null | undefined) => {
  const t = tanggal(iso);
  return t ? formatJam.format(t).replace(".", ":") : null;
};

/** "09 Des 2026 · 14:20 WIB" */
export const waktuLengkap = (iso: string | null | undefined) => {
  const t = tanggal(iso);
  return t ? `${formatTanggalJam.format(t)} · ${jamDiperbarui(iso)}` : null;
};

/** Teks polos dari HTML rekomendasi yang sudah disanitasi backend. */
export function teksPolos(html: string) {
  if (typeof DOMParser === "undefined") return html.replace(/<[^>]+>/g, " ");
  return (new DOMParser().parseFromString(html, "text/html").body.textContent ?? "").replace(/\s+/g, " ").trim();
}
