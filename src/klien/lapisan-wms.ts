import { type DaftarLayerWms, type InfoLayerWms, WMS_PVMBG } from "@/kontrak";

/**
 * Nama lapisan prakiraan gerakan tanah bulanan: "pmbgi:prakiraan_{tahun}_{bulan}", bulan tanpa nol di depan.
 * Bulan dihitung di zona WIB agar sama dengan penerbitan PVMBG. `mundur` = jumlah bulan ke belakang.
 */
export function namaPrakiraan(sekarang: Date, mundur = 0) {
  const bagian = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "numeric" })
    .formatToParts(sekarang);
  const tahun = Number(bagian.find((b) => b.type === "year")?.value);
  const bulan = Number(bagian.find((b) => b.type === "month")?.value);
  const indeks = tahun * 12 + (bulan - 1) - mundur;
  return { namaLayer: `pmbgi:prakiraan_${Math.floor(indeks / 12)}_${(indeks % 12) + 1}`, tahun: Math.floor(indeks / 12), bulan: (indeks % 12) + 1 };
}

const NAMA_BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export const judulPrakiraan = (tahun: number, bulan: number) =>
  `Prakiraan Gerakan Tanah (${NAMA_BULAN[bulan - 1]} ${tahun})`;

const legenda = (namaLayer: string) => `/api/peta/wms?request=GetLegendGraphic&layer=${namaLayer}`;

const layer = (l: Omit<InfoLayerWms, "wmsUrlPublik" | "wmsUrlProxy" | "legendaUrl">): InfoLayerWms => ({
  ...l,
  wmsUrlPublik: WMS_PVMBG,
  wmsUrlProxy: "/api/peta/wms",
  legendaUrl: legenda(l.namaLayer),
});

/**
 * Daftar tujuh lapisan resmi yang diumumkan panitia (11 Des 2026). Dipakai hanya bila
 * GET /api/peta/layer belum tersedia atau gagal, supaya peta zona tetap tampil. Isinya sama dengan kontrak v0.4.
 */
export function daftarLayerCadangan(sekarang = new Date()): DaftarLayerWms {
  const p = namaPrakiraan(sekarang);
  return {
    versiWms: "1.1.1",
    srs: "EPSG:3857",
    modeDisarankan: "direct-leaflet-getmap",
    layer: [
      layer({
        id: "krb-gunung-api",
        namaLayer: "pmbgi:KRB_GA_2023_KSP",
        judul: "KRB Gunung Api",
        kategori: "gunung-api",
        ringkasan: "Kawasan Rawan Bencana gunung api: makin tinggi angkanya, makin dekat ke sumber bahaya.",
        defaultAktif: true,
      }),
      layer({
        id: "rekomendasi-gunung-api",
        namaLayer: "pmbgi:ga_rek",
        judul: "Zona Rekomendasi Gunung Api",
        kategori: "gunung-api",
        ringkasan: "Radius dan sektor yang direkomendasikan PVMBG untuk tidak dimasuki sesuai level saat ini.",
        defaultAktif: false,
      }),
      layer({
        id: "zkgt",
        namaLayer: "pmbgi:zkgt_indonesia",
        judul: "Zona Kerentanan Gerakan Tanah",
        kategori: "gerakan-tanah",
        ringkasan: "Seberapa mudah lereng di suatu tempat bergerak atau longsor.",
        defaultAktif: false,
      }),
      layer({
        id: "prakiraan-gerakan-tanah",
        namaLayer: p.namaLayer,
        // Tanpa nama bulan: daftar ini ikut dirender di HTML statis saat build, jadi teksnya tidak boleh
        // bergantung tanggal (bisa beda dengan saat dibuka). Nama layar tetap bulan berjalan.
        judul: "Prakiraan Gerakan Tanah Bulan Ini",
        kategori: "gerakan-tanah",
        ringkasan: "Prakiraan potensi gerakan tanah bulan ini yang diterbitkan PVMBG, berdasarkan curah hujan.",
        defaultAktif: false,
      }),
      layer({
        id: "krb-gempa",
        namaLayer: "pmbgi:krb_gempa_bumi_indonesia",
        judul: "KRB Gempa Bumi",
        kategori: "gempa",
        ringkasan: "Wilayah yang berpotensi mengalami guncangan kuat bila terjadi gempa.",
        defaultAktif: false,
      }),
      layer({
        id: "krb-tsunami",
        namaLayer: "pmbgi:krb_tsunami_indonesia",
        judul: "KRB Tsunami",
        kategori: "tsunami",
        ringkasan: "Kawasan pesisir yang rawan terlanda tsunami.",
        defaultAktif: false,
      }),
      layer({
        id: "potensi-tsunami",
        namaLayer: "pmbgi:peta_potensi_tsunami_indonesia",
        judul: "Potensi Tsunami",
        kategori: "tsunami",
        ringkasan: "Garis pantai yang berpotensi tsunami beserta tingkatnya.",
        defaultAktif: false,
      }),
    ],
  };
}

/** Lapisan prakiraan bulan sebelumnya, untuk mundur bila bulan berjalan belum terbit di GeoServer. */
export function prakiraanBulanLalu(l: InfoLayerWms): InfoLayerWms | null {
  const cocok = /^pmbgi:prakiraan_(\d{4})_(\d{1,2})$/.exec(l.namaLayer);
  if (!cocok) return null;
  const tahun = Number(cocok[1]);
  const bulan = Number(cocok[2]);
  const lalu = bulan === 1 ? { tahun: tahun - 1, bulan: 12 } : { tahun, bulan: bulan - 1 };
  const namaLayer = `pmbgi:prakiraan_${lalu.tahun}_${lalu.bulan}`;
  return { ...l, namaLayer, judul: judulPrakiraan(lalu.tahun, lalu.bulan), legendaUrl: legenda(namaLayer) };
}
