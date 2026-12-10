import type { TanggapanGerakanTanah } from "@/kontrak";

const KATA_TINGKAT = new Set(["rendah", "menengah", "sedang", "tinggi"]);
const KATA_SAMBUNG = new Set(["zona", "kerentanan", "gerakan", "tanah", "sangat", "hingga", "sampai", "dan", "atau"]);

/**
 * Teks kerentanan dari sumber hanya dipakai bila memang berupa tingkat, mis. "Menengah hingga Tinggi"
 * atau "Zona kerentanan gerakan tanah tinggi". Teks lain (mis. kutipan kondisi morfologi dari laporan)
 * dianggap belum dinilai, supaya tidak tampil di kolom kerentanan dan tidak salah dibaca sebagai tingkat.
 */
export function kerentananSah(teks: string | null): string | null {
  const bersih = teks?.trim();
  if (!bersih || bersih.length > 60) return null;
  const kata = bersih.toLowerCase().split(/[\s,./–-]+/).filter(Boolean);
  const semuaDikenal = kata.every((k) => KATA_TINGKAT.has(k) || KATA_SAMBUNG.has(k));
  const adaTingkat = kata.some((k) => KATA_TINGKAT.has(k));
  return semuaDikenal && adaTingkat ? bersih : null;
}

/**
 * Jumlah batang meter (1–3) untuk teks kerentanan dari sumber, mis. "Menengah hingga Tinggi" → 3.
 * Teks aslinya selalu ikut ditampilkan; meter hanya bantuan baca. Teks yang tidak dikenali → null (tanpa meter).
 */
export function tingkatKerentanan(teks: string | null): 1 | 2 | 3 | null {
  const sah = kerentananSah(teks);
  if (!sah) return null;
  const t = sah.toLowerCase();
  if (t.includes("tinggi")) return 3;
  if (t.includes("menengah") || t.includes("sedang")) return 2;
  if (t.includes("rendah")) return 1;
  return null;
}

/** "Bogor, Jawa Barat" persis dari sumber, tanpa menebak awalan Kab./Kota. */
export const wilayah = (g: Pick<TanggapanGerakanTanah, "kabupaten" | "provinsi">) => `${g.kabupaten}, ${g.provinsi}`;

/** "Kec. Megamendung · Sukamaju" */
export const wilayahRinci = (g: Pick<TanggapanGerakanTanah, "kecamatan" | "kelurahan">) =>
  [g.kecamatan && `Kec. ${g.kecamatan}`, g.kelurahan].filter(Boolean).join(" · ");
