import { z } from "zod";
import { WaktuSchema } from "./umum";

/**
 * Kabar resmi PVMBG dari backend v0.3 (docs/KONTRAK-API.md §3.8).
 * Laporan khusus = rilis pers / laporan khusus di vsi.esdm.go.id, judul dan isi persis dari sumber.
 */
export const GunungTerkaitSchema = z.object({
  kode: z.string(),
  nama: z.string(),
});

export const LaporanKhususRingkasSchema = z.object({
  id: z.string(),
  /** Slug di vsi.esdm.go.id, dipakai untuk /kabar/{route}. */
  route: z.string(),
  judul: z.string(),
  nomorSurat: z.string().nullable(),
  /** "YYYY-MM-DD". */
  tanggal: z.string(),
  penulis: z.string().nullable(),
  gunung: GunungTerkaitSchema.nullable(),
  /** Lewat proxy /api/gambar?u=..., atau null. */
  thumbnail: z.string().nullable(),
  tautanSumber: z.string().nullable(),
});
export type LaporanKhususRingkas = z.infer<typeof LaporanKhususRingkasSchema>;

export const BerkasSchema = z.object({
  nama: z.string(),
  url: z.string(),
  keterangan: z.string().nullable().optional(),
});

export const LaporanKhususSchema = LaporanKhususRingkasSchema.extend({
  /** Sudah disanitasi backend; frontend menyaring lagi lewat <HtmlAman>. */
  contentHtml: z.string(),
  kategori: z.array(z.string()),
  tag: z.array(z.string()),
  lampiran: z.array(BerkasSchema),
  peta: z.array(BerkasSchema),
  gambar: z.array(BerkasSchema),
});
export type LaporanKhusus = z.infer<typeof LaporanKhususSchema>;

/** Satu letusan (VEN) terbaru dari ringkasan lintas bencana. */
export const LetusanTerbaruSchema = z.object({
  id: z.string(),
  kodeGunung: z.string(),
  namaGunung: z.string(),
  waktu: WaktuSchema,
  tingkatAktivitas: z.string().nullable(),
  visual: z.string().nullable(),
  /** Foto letusan lewat proxy /api/gambar (backend v0.3+). Opsional agar respons lama tetap lolos. */
  foto: z.string().nullable().optional(),
});
export type LetusanTerbaru = z.infer<typeof LetusanTerbaruSchema>;

/** GET /api/kabar-terbaru. Frontend hanya membaca letusanTerbaru; field lain dibiarkan. */
export const KabarTerbaruSchema = z.object({
  letusanTerbaru: z.array(LetusanTerbaruSchema),
});
export type KabarTerbaru = z.infer<typeof KabarTerbaruSchema>;
