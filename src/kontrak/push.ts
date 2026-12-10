import { z } from "zod";
import { TitikSchema } from "./umum";

export const JenisKabarSchema = z.enum([
  "gunung-api",
  "gempa",
  "abu-vulkanik",
  "gerakan-tanah",
]);
export type JenisKabar = z.infer<typeof JenisKabarSchema>;

export const LokasiLanggananSchema = z.discriminatedUnion("jenis", [
  /** Server membulatkan ke 0,05° sebelum menyimpan. */
  TitikSchema.extend({ jenis: z.literal("titik") }),
  z.object({ jenis: z.literal("kecamatan"), idKecamatan: z.string().min(1) }),
]);
export type LokasiLangganan = z.infer<typeof LokasiLanggananSchema>;

export const BuatLanggananSchema = z.object({
  /** PushSubscription.toJSON() */
  langgananPush: z.object({
    endpoint: z.url(),
    keys: z.object({ p256dh: z.string().min(1), auth: z.string().min(1) }),
  }),
  lokasi: LokasiLanggananSchema,
  jenis: z.array(JenisKabarSchema).min(1),
});
export type BuatLangganan = z.infer<typeof BuatLanggananSchema>;

export const UbahLanggananSchema = z.object({
  jenis: z.array(JenisKabarSchema).min(1).optional(),
  lokasi: LokasiLanggananSchema.optional(),
});

/** Respons tidak pernah memuat titik, baik tepat maupun dibulatkan. */
export const LanggananSchema = z.object({
  id: z.uuid(),
  wilayah: z.string(),
  ringkasanZona: z.string().nullable(),
  jenis: z.array(JenisKabarSchema),
  menerimaGempa: z.boolean(),
  dibuat: z.string(),
  kabarTerakhir: z.object({ judul: z.string(), waktu: z.string() }).nullable(),
});
export type Langganan = z.infer<typeof LanggananSchema>;

export const KunciPublikSchema = z.object({ kunci: z.string() });

/** Isi pesan push, dikirim backend dan dibaca service worker. */
export const PesanPushSchema = z.object({
  judul: z.string(),
  /** Wajib memuat sumber, jam terbit, dan "Bukan kanal peringatan resmi." */
  isi: z.string(),
  /** Path internal, mis. "/gunung-api/MER". */
  tautan: z.string().startsWith("/"),
  tag: z.string(),
  waktuSumber: z.string(),
});
export type PesanPush = z.infer<typeof PesanPushSchema>;
