/**
 * Penjawab tiruan untuk src/klien saat NEXT_PUBLIC_API_TIRUAN=1.
 * Kembalikan objek berbentuk persis respons /api (docs/KONTRAK-API.md).
 */
import * as d from "./data";
import { daftarLayerCadangan } from "@/klien/lapisan-wms";

type Penjawab = (cocok: RegExpMatchArray, url: URL, body: unknown) => unknown;

const rute: [string, RegExp, Penjawab][] = [
  ["GET", /^\/api\/gunung-api$/, (_, url) => {
    const minLevel = Number(url.searchParams.get("minLevel") ?? 1);
    return { data: d.daftarGunungApi.filter((g) => g.level.angka >= minLevel), meta: d.meta("2026-12-10T14:00:00+07:00") };
  }],
  ["GET", /^\/api\/gunung-api\/([^/]+)$/, (m) => {
    const detail = d.detailGunungApi(decodeURIComponent(m[1]).toUpperCase());
    if (!detail) throw new GalatTiruan(404, "TIDAK_DITEMUKAN", "Gunung api dengan kode itu tidak ada di data MAGMA.");
    return { data: detail, meta: d.meta("2026-12-10T06:00:00+07:00") };
  }],
  ["GET", /^\/api\/gunung-api\/([^/]+)\/tren-gempa$/, (m) => {
    const tren = d.trenGempa(decodeURIComponent(m[1]).toUpperCase());
    if (!tren) throw new GalatTiruan(404, "TIDAK_DITEMUKAN", "Gunung api dengan kode itu tidak ada di data MAGMA.");
    return { data: tren, meta: d.meta("2026-12-10T06:00:00+07:00") };
  }],
  ["GET", /^\/api\/gunung-api\/([^/]+)\/kamera$/, (m) => ({
    data: d.kamera(decodeURIComponent(m[1]).toUpperCase()),
    meta: d.meta("2026-12-10T08:15:00+07:00"),
  })],
  ["GET", /^\/api\/gempa$/, (_, url) => {
    // Halaman 1 berisi 4 kajian, halaman 2 sisanya: cukup untuk menguji "Muat lebih banyak".
    const halaman = Math.max(1, Number(url.searchParams.get("halaman") ?? 1));
    const item = halaman === 1 ? d.daftarGempa.slice(0, 4) : halaman === 2 ? d.daftarGempa.slice(4) : [];
    return { data: { item, halaman, totalHalaman: 2 }, meta: d.meta("2026-12-10T14:20:00+07:00") };
  }],
  ["GET", /^\/api\/gempa\/(?!terbaru$)([^/]+)$/, (m) => {
    const gempa = d.daftarGempa.find((g) => g.id === decodeURIComponent(m[1]));
    if (!gempa) throw new GalatTiruan(404, "TIDAK_DITEMUKAN", "Kajian gempa dengan id itu tidak ada di data MAGMA.");
    return { data: gempa, meta: d.meta("2026-12-10T14:20:00+07:00") };
  }],
  ["GET", /^\/api\/gempa\/terbaru$/, () => ({ data: d.gempaTerbaru, meta: d.meta("2026-12-10T09:20:00+07:00", true) })],
  ["GET", /^\/api\/gerakan-tanah$/, (_, url) => {
    // 4 tanggapan per halaman; ?kabupaten= dicocokkan tanpa peduli huruf besar/kecil, seperti backend.
    const kab = url.searchParams.get("kabupaten")?.toUpperCase();
    const semua = d.daftarGerakanTanah.filter((g) => !kab || g.kabupaten.toUpperCase() === kab);
    const halaman = Math.max(1, Number(url.searchParams.get("halaman") ?? 1));
    const totalHalaman = Math.ceil(semua.length / 4);
    return { data: { item: semua.slice((halaman - 1) * 4, halaman * 4), halaman, totalHalaman }, meta: d.meta("2026-12-09T08:00:00+07:00") };
  }],
  ["GET", /^\/api\/gerakan-tanah\/([^/]+)$/, (m) => {
    const tanggapan = d.daftarGerakanTanah.find((g) => g.id === decodeURIComponent(m[1]));
    if (!tanggapan) throw new GalatTiruan(404, "TIDAK_DITEMUKAN", "Tanggapan gerakan tanah dengan id itu tidak ada di data MAGMA.");
    return { data: tanggapan, meta: d.meta("2026-12-09T08:00:00+07:00") };
  }],
  ["GET", /^\/api\/wilayah\/provinsi$/, () => ({ data: d.provinsi, meta: d.meta(null) })],
  ["GET", /^\/api\/wilayah\/kabupaten$/, (_, url) => ({ data: d.kabupaten[url.searchParams.get("provinsi") ?? ""] ?? [], meta: d.meta(null) })],
  ["GET", /^\/api\/wilayah\/kecamatan$/, (_, url) => ({ data: d.kecamatan[url.searchParams.get("kabupaten") ?? ""] ?? [], meta: d.meta(null) })],
  ["GET", /^\/api\/cek-lokasi\/kecamatan\/([^/]+)$/, (m) => ({ data: d.cekWilayah(decodeURIComponent(m[1])), meta: d.meta("2026-12-10T14:00:00+07:00") })],
  ["GET", /^\/api\/push\/kunci-publik$/, () => ({ data: { kunci: d.kunciPublikTiruan }, meta: d.meta(null) })],
  ["POST", /^\/api\/push\/langganan$/, (_, __, body) => {
    const b = body as { lokasi: { jenis: string }; jenis: Parameters<typeof d.langgananTiruan>[1] };
    const titik = b.lokasi.jenis === "titik";
    return { data: d.langgananTiruan(titik ? "Kab. Magelang, Jawa Tengah" : "Kec. Cangkringan, Kab. Sleman", b.jenis, titik), meta: d.meta(null) };
  }],
  ["DELETE", /^\/api\/push\/langganan\/[^/]+$/, () => undefined],
  ["GET", /^\/api\/kabar-terbaru$/, () => ({ data: { letusanTerbaru: [d.letusanTiruan] }, meta: d.meta("2026-12-10T14:00:00+07:00") })],
  ["GET", /^\/api\/laporan-khusus$/, () => ({
    data: { item: [d.laporanKhususTiruan], halaman: 1, totalHalaman: 1 },
    meta: d.meta("2026-12-06T10:00:00+07:00"),
  })],
  ["GET", /^\/api\/laporan-khusus\/([^/]+)$/, (m) => {
    if (decodeURIComponent(m[1]) !== d.laporanKhususTiruan.route)
      throw new GalatTiruan(404, "TIDAK_DITEMUKAN", "Kabar dengan alamat itu tidak ada.");
    return { data: d.laporanKhususDetailTiruan, meta: d.meta("2026-12-06T10:00:00+07:00") };
  }],
  ["GET", /^\/api\/gunung-api\/([^/]+)\/mawar-abu$/, (m) => {
    const mawar = d.mawarAbu(decodeURIComponent(m[1]).toUpperCase());
    if (!mawar) throw new GalatTiruan(404, "TIDAK_DITEMUKAN", "Gunung api dengan kode itu tidak ada di data MAGMA.");
    return { data: mawar, meta: d.meta("2026-12-10T05:12:00+07:00") };
  }],
  ["GET", /^\/api\/statistik$/, (_, url) => ({
    data: d.statistikTiruan(Number(url.searchParams.get("periode") ?? 7)),
    meta: d.meta("2026-12-10T14:00:00+07:00"),
  })],
  ["GET", /^\/api\/peta\/layer$/, () => ({ data: daftarLayerCadangan(), meta: d.meta("2026-12-01T00:00:00+07:00") })],
  ["POST", /^\/api\/evakuasi\/titik-aman$/, (_, __, body) => {
    const b = body as { lat: number; lng: number; mode?: "kendaraan" | "jalan-kaki" };
    return { data: d.titikAmanTiruan({ lat: b.lat, lng: b.lng }, b.mode), meta: d.meta("2026-12-10T14:00:00+07:00") };
  }],
  ["GET", /^\/api\/darurat\/kontak$/, (_, url) => ({
    data: d.kontakDaruratTiruan(url.searchParams.get("kabupaten"), url.searchParams.get("provinsi")),
    meta: d.meta("2026-12-12T12:00:00+07:00"),
  })],
  ["GET", /^\/api\/bmkg\/peringatan-cuaca$/, (_, url) => ({
    data: d.peringatanCuacaTiruan(url.searchParams.get("kabupaten"), url.searchParams.get("provinsi")),
    meta: d.metaBmkg("2026-12-10T14:10:00+07:00"),
  })],
  ["GET", /^\/api\/bmkg\/peringatan-cuaca\/peta$/, () => ({ data: d.petaCuacaTiruan, meta: d.metaBmkg("2026-12-10T14:10:00+07:00") })],
  ["GET", /^\/api\/bmkg\/gempa-terkini$/, () => ({ data: d.gempaBmkgTiruan, meta: d.metaBmkg("2026-12-10T14:15:00+07:00") })],
  ["POST", /^\/api\/cek-lokasi$/, () => ({ data: d.cekTitikMerapi, meta: d.meta("2026-12-10T14:00:00+07:00") })],
];

export class TiruanBelumAda extends Error {}

/** Tiru respons gagal backend ({ galat }) dengan status HTTP-nya. */
export class GalatTiruan extends Error {
  constructor(
    public readonly status: number,
    public readonly kode: string,
    pesan: string,
  ) {
    super(pesan);
  }
  get respons() {
    return { galat: { kode: this.kode, pesan: this.message } };
  }
}

export async function dataTiruan(path: string, metode = "GET", body?: BodyInit | null): Promise<unknown> {
  const url = new URL(path, "http://tiruan.local");
  for (const [m, pola, jawab] of rute) {
    const cocok = url.pathname.match(pola);
    if (m === metode && cocok) {
      await new Promise((r) => setTimeout(r, 300)); // tiru latensi jaringan
      const json = typeof body === "string" ? JSON.parse(body) : undefined;
      return structuredClone(jawab(cocok, url, json));
    }
  }
  throw new TiruanBelumAda(`Data tiruan belum ada untuk ${metode} ${url.pathname}. Tambahkan di mocks/index.ts.`);
}
