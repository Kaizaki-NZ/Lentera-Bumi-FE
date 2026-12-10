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

/* ───── v0.3: tren dan kamera (docs/KONTRAK-API.md §3.1) ───── */

export const JumlahHarianSchema = z.object({
  /** "2026-12-07", tanggal laporan harian (VAR) tanpa jam. */
  tanggal: z.string(),
  guguran: z.number().int().nonnegative(),
  hembusan: z.number().int().nonnegative(),
  vulkanikDangkal: z.number().int().nonnegative(),
  vulkanikDalam: z.number().int().nonnegative(),
  tektonikLokal: z.number().int().nonnegative(),
});
export type JumlahHarian = z.infer<typeof JumlahHarianSchema>;

export const TrenGempaSchema = z.object({
  kode: z.string(),
  nama: z.string(),
  /** Panjang jendela yang diminta, 1–90 hari. */
  hari: z.number().int(),
  posPengamatan: z.object({ stasiun: z.array(z.string()), pelapor: z.array(z.string()) }),
  riwayatStatus: z.object({
    berlakuSejak: z.string().nullable(),
    statusSaatIni: LevelSchema,
    /** Perubahan level yang tercatat di jendela itu, urut dari yang terlama. */
    transisi: z.array(z.object({ tanggal: z.string(), level: LevelSchema })),
  }),
  /** Murni hitungan per hari dari laporan harian, urut dari yang terlama. Bisa kosong. */
  jumlahGuguranPerHari: z.array(JumlahHarianSchema),
  rekomendasiHtml: z.string().nullable(),
  /** GeoJSON Polygon resmi CAP VEN, bila ada. Belum dipakai frontend. */
  poligonCapVen: z
    .object({ type: z.literal("Polygon"), coordinates: z.array(z.array(z.array(z.number()))) })
    .nullable(),
});
export type TrenGempa = z.infer<typeof TrenGempaSchema>;

export const KameraSchema = z.object({
  id: z.string(),
  /** Kode stasiun, mis. "GLD1". */
  stasiun: z.string(),
  /** "CCTV" | "IRCAM" | "THERMAL". Dibiarkan string agar sensor baru tidak mematahkan tampilan. */
  sensor: z.string(),
  /** Waktu pengambilan gambar, ISO 8601. */
  diambil: z.string(),
  /** URL gambar lewat proxy §3.6. */
  gambar: z.string(),
});
export type Kamera = z.infer<typeof KameraSchema>;
