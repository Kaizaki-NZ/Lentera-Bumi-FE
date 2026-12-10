import { z } from "zod";

/** Provinsi, kabupaten/kota, atau kecamatan. Sumber tidak menyediakan koordinat. */
export const WilayahSchema = z.object({ id: z.string(), nama: z.string() });
export type Wilayah = z.infer<typeof WilayahSchema>;
