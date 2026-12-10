import { z } from "zod";
import { TitikSchema, WaktuSchema } from "./umum";

export const TanggapanGerakanTanahSchema = z.object({
  id: z.string(),
  judul: z.string(),
  waktu: WaktuSchema,
  diperbarui: z.string(),
  titik: TitikSchema,
  provinsi: z.string(),
  kabupaten: z.string(),
  kecamatan: z.string(),
  kelurahan: z.string(),
  /** Maks. 300 karakter + "…" dari sumber. */
  deskripsi: z.string(),
  /**
   * Tingkat kerentanan singkat, disalin dari sumber: "Rendah", "Menengah", "Tinggi",
   * "Menengah hingga Tinggi", atau "Zona kerentanan gerakan tanah tinggi".
   * null bila sumber tidak menyebut tingkatnya. Bukan kutipan kondisi daerah atau morfologi.
   */
  kerentanan: z.string().nullable(),
  /** null → tampilkan "Kajian lapangan berjalan". */
  rekomendasi: z.string().nullable(),
  foto: z.string().nullable(),
});
export type TanggapanGerakanTanah = z.infer<typeof TanggapanGerakanTanahSchema>;
