import { z } from "zod";
import { LevelSchema, TitikSchema, WaktuSchema } from "./umum";

export const GunungApiRingkasSchema = z.object({
  /** ga_code, mis. "MER". null bila nama dari status tidak cocok dengan volcano/list. */
  kode: z.string().nullable(),
  nama: z.string(),
  kabupaten: z.string(),
  provinsi: z.string(),
  titik: TitikSchema,
  /** mdpl */
  elevasi: z.number(),
  level: LevelSchema,
  /** "2026-12-07" dari status-date. */
  berlakuSejak: z.string().nullable(),
  adaVona: z.boolean(),
  /** Tidak dikirim backend sejak v0.2.1; frontend boleh mengisinya sendiri setelah menghitung jarak di klien. */
  jarakKm: z.number().optional(),
});
export type GunungApiRingkas = z.infer<typeof GunungApiRingkasSchema>;

export const KodeWarnaPenerbanganSchema = z.enum(["GREEN", "YELLOW", "ORANGE", "RED"]);

export const GunungApiDetailSchema = GunungApiRingkasSchema.extend({
  laporanTerakhir: z.object({
    nomor: z.string(),
    tanggal: z.string(),
    periode: z.string(),
    visual: z.string(),
    klimatologi: z.string(),
    gempa: z.array(z.string()),
    /** Sudah disanitasi backend. */
    rekomendasiHtml: z.string(),
    foto: z.string().nullable(),
  }),
  letusanTerakhir: z
    .object({
      waktu: WaktuSchema,
      tingkatAktivitas: z.string(),
      visual: z.string(),
      instrumental: z.string(),
      rekomendasi: z.string(),
    })
    .nullable(),
  vonaTerakhir: z
    .object({
      nomor: z.string(),
      terbit: WaktuSchema,
      /** cu_code. Kode penerbangan, BUKAN level gunung api. */
      kodeWarnaPenerbangan: KodeWarnaPenerbanganSchema,
      ringkasan: z.string(),
    })
    .nullable(),
  laporanKhusus: z.array(
    z.object({ judul: z.string(), tanggal: z.string(), tautan: z.string() }),
  ),
  helicorder: z.string().nullable(),
});
export type GunungApiDetail = z.infer<typeof GunungApiDetailSchema>;
