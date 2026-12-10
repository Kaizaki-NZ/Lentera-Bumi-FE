/**
 * Penjawab tiruan untuk src/klien saat NEXT_PUBLIC_API_TIRUAN=1.
 * Kembalikan objek berbentuk persis respons /api (docs/KONTRAK-API.md).
 */
import * as d from "./data";

type Penjawab = (cocok: RegExpMatchArray, url: URL, body: unknown) => unknown;

const rute: [string, RegExp, Penjawab][] = [
  ["GET", /^\/api\/gunung-api$/, (_, url) => {
    const minLevel = Number(url.searchParams.get("minLevel") ?? 1);
    return { data: d.daftarGunungApi.filter((g) => g.level.angka >= minLevel), meta: d.meta("2026-12-10T14:00:00+07:00") };
  }],
  ["GET", /^\/api\/gunung-api\/KRA$/, () => ({ data: d.detailKra, meta: d.meta("2026-12-05T00:00:00+07:00") })],
  ["GET", /^\/api\/gempa\/terbaru$/, () => ({ data: d.gempaTerbaru, meta: d.meta("2026-12-10T09:20:00+07:00", true) })],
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
  ["POST", /^\/api\/cek-lokasi$/, () => ({ data: d.cekTitikMerapi, meta: d.meta("2026-12-10T14:00:00+07:00") })],
];

export class TiruanBelumAda extends Error {}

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
