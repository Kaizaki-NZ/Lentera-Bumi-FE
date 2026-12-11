import { z } from "zod";

/**
 * Lapisan peta resmi PVMBG lewat WMS GeoServer publik (kontrak v0.4, docs/KONTRAK-API.md §3.9).
 * Ubin GetMap diambil langsung oleh browser dari host ESDM, supaya beban tidak menumpuk di satu IP server
 * kita (risiko blokir CSIRT ESDM). Legenda lewat proxy backend yang menyimpannya 24 jam.
 */

/** Satu-satunya host WMS yang boleh dipakai. Dicek juga di sini agar respons backend tidak bisa membelokkan peta. */
export const WMS_PVMBG = "https://vsi.esdm.go.id/data/api/public/geohazard/map-layer/wms" as const;

export const IdLayerWmsSchema = z.enum([
  "krb-gunung-api",
  "rekomendasi-gunung-api",
  "zkgt",
  "krb-gempa",
  "krb-tsunami",
  "potensi-tsunami",
  "prakiraan-gerakan-tanah",
]);
export type IdLayerWms = z.infer<typeof IdLayerWmsSchema>;

export const InfoLayerWmsSchema = z.object({
  id: IdLayerWmsSchema,
  /** Persis nama GeoServer, selalu berawalan workspace "pmbgi:". */
  namaLayer: z.string().regex(/^pmbgi:[A-Za-z0-9_]+$/),
  judul: z.string(),
  kategori: z.enum(["gunung-api", "gerakan-tanah", "gempa", "tsunami"]),
  /** Satu kalimat bahasa warga. */
  ringkasan: z.string(),
  wmsUrlPublik: z.literal(WMS_PVMBG),
  wmsUrlProxy: z.literal("/api/peta/wms"),
  /** Gambar legenda lewat proxy kita, mis. "/api/peta/wms?request=GetLegendGraphic&layer=pmbgi:...". */
  legendaUrl: z.string().startsWith("/api/peta/wms?"),
  defaultAktif: z.boolean(),
});
export type InfoLayerWms = z.infer<typeof InfoLayerWmsSchema>;

export const DaftarLayerWmsSchema = z.object({
  versiWms: z.literal("1.1.1"),
  srs: z.literal("EPSG:3857"),
  modeDisarankan: z.literal("direct-leaflet-getmap"),
  layer: z.array(InfoLayerWmsSchema),
});
export type DaftarLayerWms = z.infer<typeof DaftarLayerWmsSchema>;
