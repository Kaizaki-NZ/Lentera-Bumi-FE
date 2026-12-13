import { z } from "zod";

/**
 * Kabar BMKG (kontrak v0.5.0, backend dda6a02). Sumbernya BMKG, bukan PVMBG, jadi
 * meta-nya terpisah dari MetaSchema: atribusi "BMKG" tidak boleh tercampur dengan
 * "MAGMA Indonesia, PVMBG". Kabar BMKG tidak pernah mengubah mode Siaga Rumah.
 */
export const SUMBER_BMKG = "BMKG" as const;

export const MetaBmkgSchema = z.object({
  sumber: z.literal(SUMBER_BMKG),
  diperbaruiSumber: z.string().nullable(),
  diambil: z.string(),
  basi: z.boolean(),
  tautanSumber: z.string().nullable(),
});
export type MetaBmkg = z.infer<typeof MetaBmkgSchema>;

export const responsBmkg = <T extends z.ZodType>(data: T) => z.object({ data, meta: MetaBmkgSchema });

/**
 * Satu peringatan dini cuaca (nowcast) dari feed CAP v1.2 BMKG. Teks disalin apa adanya;
 * `tingkat` adalah elemen CAP <severity>, bukan skor buatan kita.
 */
export const PeringatanCuacaSchema = z.object({
  id: z.string(),
  /** <headline>, mis. "Hujan Lebat disertai Petir di DI Yogyakarta". */
  judul: z.string(),
  /** <event>, mis. "Hujan Lebat". */
  kejadian: z.string(),
  tingkat: z.enum(["Extreme", "Severe", "Moderate", "Minor", "Unknown"]),
  /** Nama wilayah dari <areaDesc>, apa adanya. */
  wilayah: z.array(z.string()),
  berlakuMulai: z.string().nullable(),
  berlakuSampai: z.string().nullable(),
  /** <description>, teks polos (tanpa HTML). */
  deskripsi: z.string(),
  /** Halaman peringatan di situs BMKG. */
  tautan: z.string().nullable(),
});
export type PeringatanCuaca = z.infer<typeof PeringatanCuacaSchema>;

/** GET /api/bmkg/peringatan-cuaca?kabupaten=&provinsi= → peringatan yang wilayahnya menyebut kabupaten itu. */
export const DaftarPeringatanCuacaSchema = z.object({
  wilayahDicari: z.object({ kabupaten: z.string().nullable(), provinsi: z.string().nullable() }),
  peringatan: z.array(PeringatanCuacaSchema),
});
export type DaftarPeringatanCuaca = z.infer<typeof DaftarPeringatanCuacaSchema>;

/** GeoJSON Polygon dari `<area><polygon>` CAP; urutan koordinat [lng, lat], ring tertutup (backend v0.6.0). */
export const PoligonGeoJsonSchema = z.object({
  type: z.literal("Polygon"),
  coordinates: z.array(z.array(z.tuple([z.number(), z.number()]))),
});
export type PoligonGeoJson = z.infer<typeof PoligonGeoJsonSchema>;

/** GET /api/bmkg/peringatan-cuaca/peta?provinsi= → peringatan cuaca aktif se-Indonesia beserta poligonnya. */
export const PetaPeringatanCuacaSchema = z.object({
  totalAktif: z.number().int().min(0),
  peringatan: z.array(PeringatanCuacaSchema.extend({ poligon: z.array(PoligonGeoJsonSchema) })),
});
export type PetaPeringatanCuaca = z.infer<typeof PetaPeringatanCuacaSchema>;

/** GET /api/bmkg/gempa-terkini → gempa terkini menurut BMKG (autogempa), apa adanya. */
export const GempaBmkgSchema = z.object({
  waktu: z.string(),
  magnitudo: z.number(),
  kedalamanKm: z.number(),
  /** Mis. "Pusat gempa berada di laut 23 km barat daya Bantul". */
  wilayah: z.string(),
  /** Teks potensi dari BMKG, mis. "Tidak berpotensi tsunami". Disalin, tidak ditafsir. */
  potensi: z.string(),
  dirasakan: z.string().nullable(),
  tautan: z.string().nullable(),
});
export type GempaBmkg = z.infer<typeof GempaBmkgSchema>;
