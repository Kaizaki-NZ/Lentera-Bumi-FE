import type { TanggapanGerakanTanah } from "@/kontrak";

/**
 * Jumlah batang meter (1–3) untuk teks kerentanan dari sumber, mis. "Menengah hingga Tinggi" → 3.
 * Teks aslinya selalu ikut ditampilkan; meter hanya bantuan baca. Teks yang tidak dikenali → null (tanpa meter).
 */
export function tingkatKerentanan(teks: string | null): 1 | 2 | 3 | null {
  if (!teks) return null;
  const t = teks.toLowerCase();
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
