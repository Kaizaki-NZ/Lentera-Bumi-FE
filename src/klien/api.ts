/**
 * Satu-satunya pintu frontend ke data. Hanya memanggil /api milik kita,
 * tidak pernah host MAGMA. Setiap respons divalidasi dengan skema kontrak.
 */
import { z } from "zod";
import {
  BuatLanggananSchema,
  DaftarLayerWmsSchema,
  DaftarPeringatanCuacaSchema,
  PetaPeringatanCuacaSchema,
  GempaBmkgSchema,
  GempaSchema,
  GunungApiDetailSchema,
  GunungApiRingkasSchema,
  HasilCekTitikSchema,
  HasilCekWilayahSchema,
  HasilTitikAmanSchema,
  KabarTerbaruSchema,
  KameraSchema,
  KodeGalat,
  KontakDaruratSchema,
  KunciPublikSchema,
  LanggananSchema,
  LaporanKhususRingkasSchema,
  LaporanKhususSchema,
  MawarAbuSchema,
  type PermintaanTitikAman,
  PermintaanTitikAmanSchema,
  RespGagalSchema,
  StatistikSchema,
  TanggapanGerakanTanahSchema,
  Titik,
  TrenGempaSchema,
  WilayahSchema,
  berhalaman,
  respons,
  responsBmkg,
  responsDarurat,
} from "@/kontrak";

export const MODE_TIRUAN = process.env.NEXT_PUBLIC_API_TIRUAN === "1";

export class GalatApi extends Error {
  constructor(
    public readonly kode: KodeGalat,
    public readonly status: number,
    pesan: string,
    public readonly cobaLagiDetik?: number,
  ) {
    super(pesan);
  }
}

/**
 * Validasi respons terhadap kontrak. Bila bentuknya tidak sesuai, warga mendapat pesan umum;
 * rincian ZodError (nama field, struktur internal) hanya dicatat di konsol untuk pengembang.
 */
function urai<S extends z.ZodType>(skema: S, data: unknown, path: string, status: number): z.infer<S> {
  const hasil = skema.safeParse(data);
  if (hasil.success) return hasil.data;
  console.error(`Respons ${path} tidak sesuai kontrak`, hasil.error.issues);
  throw new GalatApi(
    "GALAT_SERVER",
    status,
    "Data dari server belum bisa dibaca. Coba lagi sebentar lagi, atau buka MAGMA Indonesia langsung.",
  );
}

async function ambil<S extends z.ZodType>(
  path: string,
  skema: S,
  init: RequestInit = {},
): Promise<z.infer<S>> {
  const metode = init.method ?? "GET";

  if (MODE_TIRUAN) {
    const { dataTiruan, GalatTiruan } = await import("../../mocks");
    try {
      return urai(skema, await dataTiruan(path, metode, init.body), path, 200);
    } catch (e) {
      if (!(e instanceof GalatTiruan)) throw e;
      const { galat } = RespGagalSchema.parse(e.respons);
      throw new GalatApi(galat.kode, e.status, galat.pesan);
    }
  }

  let res: Response;
  try {
    res = await fetch(path, {
      ...init,
      headers: { Accept: "application/json", ...(init.body ? { "Content-Type": "application/json" } : {}), ...init.headers },
    });
  } catch {
    throw new GalatApi("SUMBER_TIDAK_TERSEDIA", 0, "Tidak ada koneksi. Periksa jaringan Anda lalu coba lagi.");
  }

  if (res.status === 204) return urai(skema, undefined, path, 204);
  const json: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    const gagal = RespGagalSchema.safeParse(json);
    const retry = Number(res.headers.get("Retry-After")) || undefined;
    throw gagal.success
      ? new GalatApi(gagal.data.galat.kode, res.status, gagal.data.galat.pesan, retry)
      : new GalatApi("GALAT_SERVER", res.status, "Terjadi galat di server. Coba lagi sebentar lagi.", retry);
  }
  const hasil = urai(skema, json, path, res.status);
  // Service worker memberi tanda ini saat offline dan data diambil dari cache (public/sw.js).
  if (res.headers.get("X-Lentera-Cache") === "lama") tandaiLama(hasil);
  return hasil;
}

function tandaiLama(hasil: unknown) {
  if (hasil && typeof hasil === "object" && "meta" in hasil) {
    const meta = (hasil as { meta: { basi: boolean } }).meta;
    meta.basi = true;
  }
}

const qs = (p: Record<string, string | number | undefined>) => {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(p)) if (v !== undefined) s.set(k, String(v));
  const t = s.toString();
  return t ? `?${t}` : "";
};

/**
 * Hanya nama wilayah yang benar-benar terisi (≥ 2 huruf) yang dikirim. Titik di laut atau pesisir bisa
 * tanpa kabupaten; `?kabupaten=&provinsi=` ditolak backend dengan 400.
 */
function wilayahTerisi(w: { kabupaten?: string; provinsi?: string }) {
  const bersih = (v?: string) => (v && v.trim().length >= 2 ? v.trim() : undefined);
  return { kabupaten: bersih(w.kabupaten), provinsi: bersih(w.provinsi) };
}

export const api = {
  kabar: {
    terbaru: () => ambil("/api/kabar-terbaru", respons(KabarTerbaruSchema)),
    laporanKhusus: (halaman = 1) =>
      ambil(`/api/laporan-khusus${qs({ halaman })}`, respons(berhalaman(LaporanKhususRingkasSchema))),
    detail: (route: string) => ambil(`/api/laporan-khusus/${encodeURIComponent(route)}`, respons(LaporanKhususSchema)),
  },
  gunungApi: {
    // Koordinat warga tidak pernah dikirim di query string (bisa tercatat di log proxy).
    // Urutan jarak dihitung di klien dari `titik` tiap gunung.
    daftar: (opsi: { minLevel?: number } = {}) =>
      ambil(`/api/gunung-api${qs({ minLevel: opsi.minLevel })}`, respons(z.array(GunungApiRingkasSchema))),
    detail: (kode: string) =>
      ambil(`/api/gunung-api/${encodeURIComponent(kode)}`, respons(GunungApiDetailSchema)),
    /** Riwayat status dan jumlah kejadian per hari, `hari` 1–90 (kontrak v0.3). */
    tren: (kode: string, hari = 30) =>
      ambil(`/api/gunung-api/${encodeURIComponent(kode)}/tren-gempa${qs({ hari })}`, respons(TrenGempaSchema)),
    /** Gambar kamera pengamatan terbaru; kosong bila gunung tidak punya kamera (kontrak v0.3). */
    kamera: (kode: string) =>
      ambil(`/api/gunung-api/${encodeURIComponent(kode)}/kamera`, respons(z.array(KameraSchema))),
    /** Arah sebaran abu tercatat di VONA setahun terakhir (kontrak v0.3). Sejarah, bukan prakiraan. */
    mawarAbu: (kode: string) =>
      ambil(`/api/gunung-api/${encodeURIComponent(kode)}/mawar-abu`, respons(MawarAbuSchema)),
  },
  /** Jumlah laporan resmi (VAR, VEN, VONA) dalam `periode` hari terakhir (kontrak v0.3). */
  statistik: (periode = 7) => ambil(`/api/statistik${qs({ periode })}`, respons(StatistikSchema)),
  peta: {
    /** Tujuh lapisan WMS resmi PVMBG (kontrak v0.4). */
    layer: () => ambil("/api/peta/layer", respons(DaftarLayerWmsSchema)),
  },
  evakuasi: {
    /** Koordinat hanya di body POST, sama seperti cek lokasi (kontrak v0.4). */
    titikAman: (permintaan: PermintaanTitikAman) =>
      ambil("/api/evakuasi/titik-aman", respons(HasilTitikAmanSchema), {
        method: "POST",
        body: JSON.stringify(PermintaanTitikAmanSchema.parse(permintaan)),
      }),
  },
  darurat: {
    /** Nomor BPBD kabupaten dan provinsi plus nomor nasional (backend v0.4.1). Nama wilayah, bukan koordinat. */
    kontak: (wilayah: { kabupaten?: string; provinsi?: string }) =>
      ambil(`/api/darurat/kontak${qs(wilayahTerisi(wilayah))}`, responsDarurat(KontakDaruratSchema)),
  },
  bmkg: {
    /** Peringatan dini cuaca BMKG untuk satu kabupaten (kontrak v0.5.0). */
    peringatanCuaca: (wilayah: { kabupaten?: string; provinsi?: string }) =>
      ambil(`/api/bmkg/peringatan-cuaca${qs(wilayahTerisi(wilayah))}`, responsBmkg(DaftarPeringatanCuacaSchema)),
    /** Gempa terkini menurut BMKG (kontrak v0.5.0). */
    gempaTerkini: () => ambil("/api/bmkg/gempa-terkini", responsBmkg(GempaBmkgSchema)),
    /** Poligon wilayah peringatan cuaca aktif se-Indonesia untuk lapisan Peta Risiko (backend v0.6.0). */
    petaCuaca: () => ambil("/api/bmkg/peringatan-cuaca/peta", responsBmkg(PetaPeringatanCuacaSchema)),
  },
  gempa: {
    daftar: (halaman = 1) => ambil(`/api/gempa${qs({ halaman })}`, respons(berhalaman(GempaSchema))),
    terbaru: () => ambil("/api/gempa/terbaru", respons(GempaSchema)),
    detail: (id: string) => ambil(`/api/gempa/${encodeURIComponent(id)}`, respons(GempaSchema)),
  },
  gerakanTanah: {
    daftar: (opsi: { halaman?: number; kabupaten?: string } = {}) =>
      ambil(`/api/gerakan-tanah${qs(opsi)}`, respons(berhalaman(TanggapanGerakanTanahSchema))),
    detail: (id: string) =>
      ambil(`/api/gerakan-tanah/${encodeURIComponent(id)}`, respons(TanggapanGerakanTanahSchema)),
  },
  wilayah: {
    provinsi: () => ambil("/api/wilayah/provinsi", respons(z.array(WilayahSchema))),
    kabupaten: (provinsi: string) =>
      ambil(`/api/wilayah/kabupaten${qs({ provinsi })}`, respons(z.array(WilayahSchema))),
    kecamatan: (kabupaten: string) =>
      ambil(`/api/wilayah/kecamatan${qs({ kabupaten })}`, respons(z.array(WilayahSchema))),
  },
  cekLokasi: {
    titik: (titik: Titik) =>
      ambil("/api/cek-lokasi", respons(HasilCekTitikSchema), { method: "POST", body: JSON.stringify(titik) }),
    kecamatan: (id: string) =>
      ambil(`/api/cek-lokasi/kecamatan/${encodeURIComponent(id)}`, respons(HasilCekWilayahSchema)),
  },
  push: {
    kunciPublik: () => ambil("/api/push/kunci-publik", respons(KunciPublikSchema)),
    buat: (body: z.input<typeof BuatLanggananSchema>) =>
      ambil("/api/push/langganan", respons(LanggananSchema), {
        method: "POST",
        body: JSON.stringify(BuatLanggananSchema.parse(body)),
      }),
    hapus: (id: string) =>
      ambil(`/api/push/langganan/${encodeURIComponent(id)}`, z.undefined(), { method: "DELETE" }),
  },
};
