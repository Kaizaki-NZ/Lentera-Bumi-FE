import { z } from "zod";
import { KodeWarnaPenerbanganSchema } from "./gunung-api";
import { TitikSchema } from "./umum";

/**
 * Jalur ke titik aman (kontrak v0.4, docs/KONTRAK-API.md §3.10).
 * Navigasi pembantu untuk menjauhi zona bahaya tercatat PVMBG. Bukan jalur evakuasi resmi BPBD/BNPB,
 * dan bukan prakiraan: backend hanya membaca zona resmi (my-location), VONA terbaru, dan peta jalan OSM.
 * Koordinat hanya di body POST; backend tidak menyimpan, mencatat, atau meng-cache-nya.
 */

export const ModeRuteSchema = z.enum(["kendaraan", "jalan-kaki"]);
export type ModeRute = z.infer<typeof ModeRuteSchema>;

/** Body POST /api/evakuasi/titik-aman. */
export const PermintaanTitikAmanSchema = TitikSchema.extend({
  mode: ModeRuteSchema.optional(),
});
export type PermintaanTitikAman = z.infer<typeof PermintaanTitikAmanSchema>;

export const TitikAmanKandidatSchema = z.object({
  nama: z.string(),
  jenis: z.enum(["lapangan", "balai-desa", "sekolah", "fasilitas-kesehatan", "tempat-ibadah", "titik-luar-zona"]),
  titik: TitikSchema,
  jarakGarisLurusKm: z.number().min(0),
  arahKompas: z.string(),
  derajatKompas: z.number().min(0).max(360),
  /** true bila titik tujuan sudah dicek ulang ke my-location MAGMA dan berada di luar zona bahaya titik asal. */
  terverifikasiAmanMagma: z.boolean(),
  ringkasanZonaTujuan: z.string(),
});
export type TitikAmanKandidat = z.infer<typeof TitikAmanKandidatSchema>;

export const RuteEvakuasiSchema = z.object({
  sumberRouting: z.enum(["OSRM (OpenStreetMap)", "garis-kompas"]),
  mode: ModeRuteSchema,
  jarakKm: z.number().min(0),
  estimasiMenit: z.number().min(0).nullable(),
  /** Pasangan [lng, lat] seperti GeoJSON. */
  geometri: z.array(z.tuple([z.number(), z.number()])),
});
export type RuteEvakuasi = z.infer<typeof RuteEvakuasiSchema>;

export const HasilTitikAmanSchema = z.object({
  asalDalamZonaBahaya: z.boolean(),
  /** Salinan status bahaya resmi di titik asal, mis. "KRB II Merapi". */
  bahayaAsal: z.array(z.string()),
  arahAbuAktif: z
    .object({
      gunung: z.string(),
      /** Dari VONA resmi, mis. "Barat Daya". */
      arah: z.string(),
      kodeWarnaPenerbangan: KodeWarnaPenerbanganSchema,
      terbit: z.string(),
    })
    .nullable(),
  sektorAman: z.object({
    arahUtama: z.string(),
    derajat: z.number().min(0).max(360),
    alasan: z.string(),
  }),
  tujuanUtama: TitikAmanKandidatSchema,
  ruteUtama: RuteEvakuasiSchema,
  alternatif: z.array(TitikAmanKandidatSchema).max(2),
  peringatan: z.string(),
});
export type HasilTitikAman = z.infer<typeof HasilTitikAmanSchema>;
