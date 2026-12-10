import { z } from "zod";

// Tanpa JIT: Zod biasanya menguji `new Function` untuk mempercepat parse,
// dan uji itu ditolak CSP kita (tanpa 'unsafe-eval') sehingga muncul galat CSP di konsol.
z.config({ jitless: true });

/** Teks atribusi wajib. Selalu sama di setiap respons (docs/KONTRAK-API.md §2.1). */
export const SUMBER = "MAGMA Indonesia, PVMBG" as const;

export const MetaSchema = z.object({
  sumber: z.literal(SUMBER),
  /** Waktu terbit/pembaruan dari MAGMA, ISO 8601 dengan offset. */
  diperbaruiSumber: z.string().nullable(),
  /** Kapan server kita mengambil data dari MAGMA, ISO 8601. */
  diambil: z.string(),
  /** true bila melewati ambang kesegaran (§5). Frontend menampilkan "Data lama". */
  basi: z.boolean(),
  /** Halaman MAGMA Indonesia terkait, untuk tautan "Lihat di MAGMA". */
  tautanSumber: z.string().nullable(),
});
export type Meta = z.infer<typeof MetaSchema>;

/** Pembungkus semua respons berhasil: { data, meta }. */
export const respons = <T extends z.ZodType>(data: T) =>
  z.object({ data, meta: MetaSchema });
export type Respons<T> = { data: T; meta: Meta };

/** Daftar berhalaman. */
export const berhalaman = <T extends z.ZodType>(item: T) =>
  z.object({
    item: z.array(item),
    halaman: z.number().int().min(1),
    totalHalaman: z.number().int().min(0),
  });

export const KodeGalatSchema = z.enum([
  "MASUKAN_TIDAK_SAH",
  "TIDAK_DITEMUKAN",
  "TERLALU_SERING",
  "SUMBER_TIDAK_TERSEDIA",
  "GALAT_SERVER",
]);
export type KodeGalat = z.infer<typeof KodeGalatSchema>;

export const RespGagalSchema = z.object({
  galat: z.object({
    kode: KodeGalatSchema,
    /** Teks Indonesia yang aman ditampilkan ke warga. */
    pesan: z.string(),
  }),
});
export type RespGagal = z.infer<typeof RespGagalSchema>;

export const LevelSchema = z.object({
  angka: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  label: z.enum(["Normal", "Waspada", "Siaga", "Awas"]),
  /** Persis dari MAGMA, mis. "Level III (Siaga)". */
  teks: z.string(),
});
export type Level = z.infer<typeof LevelSchema>;

/** Titik koordinat. Batas sesuai rentang Location Awareness (Indonesia). */
export const TitikSchema = z.object({
  lat: z.number().min(-11.5).max(6.5),
  lng: z.number().min(94.5).max(141.5),
});
export type Titik = z.infer<typeof TitikSchema>;

export const ZonaWaktuSchema = z.enum(["WIB", "WITA", "WIT"]);

export const WaktuSchema = z.object({
  /** "2026-12-05 12:39:00", persis dari sumber. */
  lokal: z.string(),
  zona: ZonaWaktuSchema,
  iso: z.string().nullable(),
});
export type Waktu = z.infer<typeof WaktuSchema>;
