import { z } from "zod";
import { TitikSchema, WaktuSchema } from "./umum";

export const GempaSchema = z.object({
  id: z.string(),
  judul: z.string(),
  /** local_datetime, selalu WIB. */
  waktuKejadian: WaktuSchema,
  magnitudo: z.number(),
  kedalamanKm: z.number(),
  titik: TitikSchema,
  lokasi: z.string(),
  kotaTerdekat: z.string(),
  /** Sering null. Bukan nilai per kabupaten. */
  intensitasMmi: z.string().nullable(),
  berpotensiTsunami: z.boolean(),
  deskripsiHtml: z.string(),
  rekomendasiHtml: z.string(),
  peta: z.string().nullable(),
});
export type Gempa = z.infer<typeof GempaSchema>;
