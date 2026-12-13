import { z } from "zod";
import { SUMBER } from "./umum";

/**
 * Meta khusus direktori kontak. Backend akan mengganti `sumber` menjadi "Direktori Publik BPBD & BNPB"
 * (bukan data MAGMA). Urutan rilis aman: frontend ini dulu menerima kedua nilai, baru backend berganti.
 */
export const SUMBER_DIREKTORI = "Direktori Publik BPBD & BNPB" as const;

export const MetaDaruratSchema = z.object({
  sumber: z.enum([SUMBER_DIREKTORI, SUMBER]),
  diperbaruiSumber: z.string().nullable(),
  diambil: z.string(),
  basi: z.boolean(),
  tautanSumber: z.string().nullable(),
});
export type MetaDarurat = z.infer<typeof MetaDaruratSchema>;

export const responsDarurat = <T extends z.ZodType>(data: T) => z.object({ data, meta: MetaDaruratSchema });

/**
 * GET /api/darurat/kontak (backend v0.4.1). Nomor BPBD per kabupaten dan provinsi, plus nomor
 * darurat nasional. Tanpa koordinat. Direktori dikelola backend (src/data/bpbdContacts.ts),
 * frontend tidak pernah menulis nomor BPBD sendiri.
 */
export const KontakLembagaSchema = z.object({
  nama: z.string(),
  tingkat: z.enum(["kabupaten", "provinsi", "nasional"]),
  /** Untuk dibaca, mis. "0821-2510-1212" atau "(0274) 555585". */
  telepon: z.string().nullable(),
  /** Siap dipakai di href="tel:…". */
  teleponTel: z.string().nullable(),
  whatsapp: z.string().nullable(),
  /** Digit 62…, siap dipakai di https://wa.me/… */
  whatsappWa: z.string().nullable(),
  situsResmi: z.string().nullable(),
  catatan: z.string(),
});
export type KontakLembaga = z.infer<typeof KontakLembagaSchema>;

export const KontakDaruratSchema = z.object({
  wilayahDicari: z.object({
    kodeKabupaten: z.string().nullable(),
    kabupaten: z.string().nullable(),
    provinsi: z.string().nullable(),
  }),
  /** null bila kabupaten belum ada di direktori. */
  bpbdKabupaten: KontakLembagaSchema.nullable(),
  bpbdProvinsi: KontakLembagaSchema.nullable(),
  /** 112, 117 (BNPB), 115 (Basarnas), 119 (Kemenkes). */
  daruratNasional: z.array(KontakLembagaSchema),
  sumberDirektori: z.string(),
});
export type KontakDarurat = z.infer<typeof KontakDaruratSchema>;
