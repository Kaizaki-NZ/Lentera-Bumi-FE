/**
 * Penjawab tiruan untuk src/klien saat NEXT_PUBLIC_API_TIRUAN=1.
 * Kembalikan objek berbentuk persis respons /api (docs/KONTRAK-API.md).
 */
import * as d from "./data";

type Penjawab = (cocok: RegExpMatchArray, url: URL) => unknown;

const rute: [string, RegExp, Penjawab][] = [
  ["GET", /^\/api\/gunung-api$/, (_, url) => {
    const minLevel = Number(url.searchParams.get("minLevel") ?? 1);
    return { data: d.daftarGunungApi.filter((g) => g.level.angka >= minLevel), meta: d.meta("2026-12-10T14:00:00+07:00") };
  }],
  ["GET", /^\/api\/gunung-api\/KRA$/, () => ({ data: d.detailKra, meta: d.meta("2026-12-05T00:00:00+07:00") })],
  ["GET", /^\/api\/gempa\/terbaru$/, () => ({ data: d.gempaTerbaru, meta: d.meta("2026-12-10T09:20:00+07:00", true) })],
  ["GET", /^\/api\/wilayah\/provinsi$/, () => ({ data: d.provinsi, meta: d.meta(null) })],
  ["POST", /^\/api\/cek-lokasi$/, () => ({ data: d.cekTitikMerapi, meta: d.meta("2026-12-10T14:00:00+07:00") })],
];

export class TiruanBelumAda extends Error {}

export async function dataTiruan(path: string, metode = "GET"): Promise<unknown> {
  const url = new URL(path, "http://tiruan.local");
  for (const [m, pola, jawab] of rute) {
    const cocok = url.pathname.match(pola);
    if (m === metode && cocok) {
      await new Promise((r) => setTimeout(r, 300)); // tiru latensi jaringan
      return structuredClone(jawab(cocok, url));
    }
  }
  throw new TiruanBelumAda(`Data tiruan belum ada untuk ${metode} ${url.pathname}. Tambahkan di mocks/index.ts.`);
}
