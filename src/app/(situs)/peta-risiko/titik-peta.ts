import type { Gempa, GunungApiRingkas, Level, TanggapanGerakanTanah, Titik } from "@/kontrak";
import { hurufJudul, ROMAWI } from "@/klien/format";
import { jam, magnitudo, rapikanLokasi } from "../gempa/format-gempa";
import { kerentananSah, tingkatKerentanan } from "../gerakan-tanah/format-gerakan-tanah";

export type Lapisan = "gunung" | "gempa" | "longsor";

/** Satu penanda di peta sekaligus satu baris di daftar. */
export type TitikPeta = {
  id: string;
  lapisan: Lapisan;
  judul: string;
  sub: string;
  /** Teks kolom kanan daftar, mis. "III · Siaga". */
  ringkas: string;
  /** Teks saat penanda disorot di peta: cukup untuk mengenali titik tanpa membuka kartu. */
  tooltip: string;
  titik: Titik;
  /** Makin besar makin atas di daftar. */
  bobot: number;
  href: string | null;
  level?: Level;
  magnitudo?: number;
  kerentanan?: string | null;
};

export function dariGunung(g: GunungApiRingkas): TitikPeta {
  return {
    id: `gunung-${g.kode ?? g.nama}`,
    lapisan: "gunung",
    judul: g.nama,
    sub: `${hurufJudul(g.kabupaten)} · ${hurufJudul(g.provinsi)}`,
    ringkas: `${ROMAWI[g.level.angka]} · ${g.level.label}`,
    tooltip: `${g.nama} · ${ROMAWI[g.level.angka]} · ${g.level.label}`,
    titik: g.titik,
    // Level menentukan urutan; gunung di atas gempa dan gerakan tanah pada level yang sama.
    bobot: g.level.angka * 10 + 2,
    href: g.kode ? `/gunung-api/${encodeURIComponent(g.kode)}` : null,
    level: g.level,
  };
}

export function dariGempa(g: Gempa): TitikPeta {
  return {
    id: `gempa-${g.id}`,
    lapisan: "gempa",
    // Magnitudo tampil di kolom kanan daftar dan di label kartu, jadi judul cukup lokasinya.
    judul: rapikanLokasi(g.lokasi),
    sub: jam(g.waktuKejadian),
    ringkas: `M ${magnitudo(g.magnitudo)}`,
    // Magnitudo sudah ada di judul; tooltip menambah lokasi supaya gempa yang berdekatan bisa dibedakan.
    tooltip: `Gempa M ${magnitudo(g.magnitudo)} · ${rapikanLokasi(g.lokasi)}`,
    titik: g.titik,
    bobot: g.magnitudo >= 5 ? 21 : 11,
    href: `/gempa/${encodeURIComponent(g.id)}`,
    magnitudo: g.magnitudo,
  };
}

export function dariGerakanTanah(g: TanggapanGerakanTanah): TitikPeta {
  const tingkat = tingkatKerentanan(g.kerentanan);
  const kerentanan = kerentananSah(g.kerentanan);
  return {
    id: `longsor-${g.id}`,
    lapisan: "longsor",
    judul: `Gerakan tanah · ${hurufJudul(g.kabupaten)}`,
    sub: `${hurufJudul(g.provinsi)} · ${g.waktu.lokal.slice(0, 10)}`,
    ringkas: kerentanan ?? "Belum dinilai",
    tooltip: `Gerakan tanah · ${hurufJudul(g.kabupaten)} · ${kerentanan ?? "Belum dinilai"}`,
    titik: g.titik,
    bobot: (tingkat ?? 0) * 10,
    href: `/gerakan-tanah/${encodeURIComponent(g.id)}`,
    kerentanan,
  };
}

/** Nama jenis untuk pencarian, supaya "gempa" atau "longsor" tetap menemukan titiknya. */
const NAMA_LAPISAN: Record<Lapisan, string> = {
  gunung: "gunung api",
  gempa: "gempa bumi",
  longsor: "gerakan tanah longsor",
};

export function cocokCari(t: TitikPeta, cari: string) {
  const kata = cari.trim().toLowerCase();
  return !kata || `${NAMA_LAPISAN[t.lapisan]} ${t.judul} ${t.sub}`.toLowerCase().includes(kata);
}
