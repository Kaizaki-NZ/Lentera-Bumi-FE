import { z } from "zod";
import { KodeWarnaPenerbanganSchema } from "./gunung-api";

/** GET /api/statistik?periode=7 (kontrak v0.3): jumlah laporan resmi PVMBG yang terbit dalam periode. */
export const StatistikSchema = z.object({
  periodeHari: z.number().int().min(1).max(365),
  /** Volcano Activity Report. */
  var: z.number().int().min(0),
  /** Volcano Eruption Notice. */
  ven: z.number().int().min(0),
  /** Volcano Observatory Notice for Aviation. */
  vona: z.number().int().min(0),
});
export type Statistik = z.infer<typeof StatistikSchema>;

/**
 * GET /api/gunung-api/{kode}/mawar-abu (kontrak v0.3): hitungan arah sebaran abu yang TERCATAT di VONA
 * setahun terakhir. Catatan sejarah, bukan prakiraan arah abu berikutnya.
 */
export const MawarAbuSchema = z.object({
  kode: z.string(),
  nama: z.string(),
  periodeMulai: z.string(),
  periodeSelesai: z.string(),
  totalVona: z.number().int().min(0),
  /** Arah 8 mata angin ("Utara", "Timur Laut", …) atau "Tidak Tercatat". Urut jumlah menurun. */
  distribusiArah: z.array(z.object({ arah: z.string(), jumlah: z.number().int().min(0) })),
  distribusiWarna: z.array(z.object({ warna: KodeWarnaPenerbanganSchema, jumlah: z.number().int().min(0) })),
});
export type MawarAbu = z.infer<typeof MawarAbuSchema>;
