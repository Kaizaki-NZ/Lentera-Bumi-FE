/**
 * Mengekspor skema di src/kontrak ke JSON Schema (docs/kontrak/*.schema.json)
 * untuk repo backend, apa pun bahasanya. Jalankan: npm run kontrak:ekspor
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import * as k from "../src/kontrak";

const daftar = z.array;

const skema: Record<string, z.ZodType> = {
  // Bentuk umum
  "respons-gagal": k.RespGagalSchema,
  meta: k.MetaSchema,
  // Respons per endpoint (docs/KONTRAK-API.md §3)
  "GET.gunung-api": k.respons(daftar(k.GunungApiRingkasSchema)),
  "GET.gunung-api.kode": k.respons(k.GunungApiDetailSchema),
  "GET.gunung-api.kode.tren-gempa": k.respons(k.TrenGempaSchema),
  "GET.gunung-api.kode.kamera": k.respons(daftar(k.KameraSchema)),
  "GET.gempa": k.respons(k.berhalaman(k.GempaSchema)),
  "GET.gempa.terbaru": k.respons(k.GempaSchema),
  "GET.gempa.id": k.respons(k.GempaSchema),
  "GET.gerakan-tanah": k.respons(k.berhalaman(k.TanggapanGerakanTanahSchema)),
  "GET.gerakan-tanah.id": k.respons(k.TanggapanGerakanTanahSchema),
  "GET.wilayah": k.respons(daftar(k.WilayahSchema)),
  "POST.cek-lokasi.body": k.PermintaanCekTitikSchema,
  "POST.cek-lokasi": k.respons(k.HasilCekTitikSchema),
  "GET.cek-lokasi.kecamatan.id": k.respons(k.HasilCekWilayahSchema),
  "GET.push.kunci-publik": k.respons(k.KunciPublikSchema),
  "POST.push.langganan.body": k.BuatLanggananSchema,
  "PATCH.push.langganan.id.body": k.UbahLanggananSchema,
  "POST.push.langganan": k.respons(k.LanggananSchema),
  "pesan-push": k.PesanPushSchema,
  "GET.kabar-terbaru": k.respons(k.KabarTerbaruSchema),
  "GET.laporan-khusus": k.respons(k.berhalaman(k.LaporanKhususRingkasSchema)),
  "GET.laporan-khusus.route": k.respons(k.LaporanKhususSchema),
  "GET.gunung-api.kode.mawar-abu": k.respons(k.MawarAbuSchema),
  "GET.statistik": k.respons(k.StatistikSchema),
  "GET.peta.layer": k.respons(k.DaftarLayerWmsSchema),
  "POST.evakuasi.titik-aman.body": k.PermintaanTitikAmanSchema,
  "POST.evakuasi.titik-aman": k.respons(k.HasilTitikAmanSchema),
};

const tujuan = join(import.meta.dirname, "..", "docs", "kontrak");
mkdirSync(tujuan, { recursive: true });
for (const [nama, s] of Object.entries(skema)) {
  const json = z.toJSONSchema(s, { target: "draft-2020-12" });
  writeFileSync(join(tujuan, `${nama}.schema.json`), JSON.stringify({ title: nama, ...json }, null, 2) + "\n");
}
console.log(`${Object.keys(skema).length} skema ditulis ke docs/kontrak/`);
