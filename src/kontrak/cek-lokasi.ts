import { z } from "zod";
import { GunungApiRingkasSchema } from "./gunung-api";
import { TanggapanGerakanTanahSchema } from "./gerakan-tanah";
import { TitikSchema } from "./umum";

/** Body POST /api/cek-lokasi. */
export const PermintaanCekTitikSchema = TitikSchema;

export const HasilCekTitikSchema = z.object({
  jenis: z.literal("titik"),
  provinsi: z.string(),
  kabupaten: z.string(),
  krb: z
    .object({
      gunung: GunungApiRingkasSchema.nullable(),
      tingkat: z.union([z.literal(1), z.literal(2), z.literal(3)]),
      keterangan: z.string(),
      jarakKePuncakKm: z.number().nullable(),
    })
    .nullable(),
  /** volcano_advisory. BUKAN KRB; jangan pernah tampilkan sebagai tingkat KRB. */
  pemodelan: z.object({ nama: z.string(), keterangan: z.string() }).nullable(),
  gerakanTanah: z.object({ tingkat: z.string(), keterangan: z.string() }).nullable(),
  gempa: z.object({ kelas: z.string(), keterangan: z.string() }).nullable(),
  tsunami: z
    .object({ tingkat: z.string(), wilayah: z.string(), tahun: z.string() })
    .nullable(),
  gunungTerdekat: z.array(GunungApiRingkasSchema.extend({ jarakKm: z.number() })),
  rekomendasiHtml: z.string().nullable(),
});
export type HasilCekTitik = z.infer<typeof HasilCekTitikSchema>;

/** Hasil dari pilihan kecamatan: tingkat kabupaten saja, tanpa zona. */
export const HasilCekWilayahSchema = z.object({
  jenis: z.literal("wilayah"),
  kecamatan: z.string(),
  kabupaten: z.string(),
  provinsi: z.string(),
  gunungApi: z.array(GunungApiRingkasSchema),
  gerakanTanahTerbaru: z.array(TanggapanGerakanTanahSchema).max(5),
});
export type HasilCekWilayah = z.infer<typeof HasilCekWilayahSchema>;
