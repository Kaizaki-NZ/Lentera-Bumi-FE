/**
 * DATA TIRUAN untuk pengembangan frontend. Bukan data MAGMA.
 * Bentuknya mengikuti src/kontrak dan contoh respons di dokumentasi MAGMA Open API v2.
 * Nilai level dan waktu di sini sengaja tidak mencerminkan keadaan sebenarnya.
 */
import type {
  Gempa,
  GunungApiDetail,
  GunungApiRingkas,
  HasilCekTitik,
  Meta,
  Wilayah,
} from "@/kontrak";
import { SUMBER } from "@/kontrak";

export const meta = (diperbaruiSumber: string | null, basi = false): Meta => ({
  sumber: SUMBER,
  diperbaruiSumber,
  diambil: "2026-12-10T14:21:03+07:00",
  basi,
  tautanSumber: "https://magma.esdm.go.id",
});

export const daftarGunungApi: GunungApiRingkas[] = [
  {
    kode: "LWK",
    nama: "Lewotobi Laki-laki",
    kabupaten: "Flores Timur",
    provinsi: "Nusa Tenggara Timur",
    titik: { lat: -8.542, lng: 122.775 },
    elevasi: 1584,
    level: { angka: 4, label: "Awas", teks: "Level IV (Awas)" },
    berlakuSejak: "2026-12-07",
    adaVona: true,
  },
  {
    kode: "MER",
    nama: "Merapi",
    kabupaten: "Sleman",
    provinsi: "DI Yogyakarta",
    titik: { lat: -7.542, lng: 110.446 },
    elevasi: 2968,
    level: { angka: 3, label: "Siaga", teks: "Level III (Siaga)" },
    berlakuSejak: "2026-11-04",
    adaVona: false,
  },
  {
    kode: "SMR",
    nama: "Semeru",
    kabupaten: "Lumajang",
    provinsi: "Jawa Timur",
    titik: { lat: -8.108, lng: 112.92 },
    elevasi: 3676,
    level: { angka: 3, label: "Siaga", teks: "Level III (Siaga)" },
    berlakuSejak: "2026-12-05",
    adaVona: true,
  },
  {
    kode: "KRA",
    nama: "Anak Krakatau",
    kabupaten: "Lampung Selatan",
    provinsi: "Lampung",
    titik: { lat: -6.102, lng: 105.423 },
    elevasi: 157,
    level: { angka: 2, label: "Waspada", teks: "Level II (Waspada)" },
    berlakuSejak: "2026-10-12",
    adaVona: false,
  },
  {
    // Contoh nama yang tidak cocok dengan volcano/list: kode null, tanpa tautan detail.
    kode: null,
    nama: "Ili Lewotolok",
    kabupaten: "Lembata",
    provinsi: "Nusa Tenggara Timur",
    titik: { lat: -8.272, lng: 123.505 },
    elevasi: 1423,
    level: { angka: 2, label: "Waspada", teks: "Level II (Waspada)" },
    berlakuSejak: null,
    adaVona: false,
  },
  {
    kode: "AGU",
    nama: "Agung",
    kabupaten: "Karangasem",
    provinsi: "Bali",
    titik: { lat: -8.343, lng: 115.508 },
    elevasi: 3142,
    level: { angka: 1, label: "Normal", teks: "Level I (Normal)" },
    berlakuSejak: "2026-03-01",
    adaVona: false,
  },
];

export const detailKra: GunungApiDetail = {
  ...daftarGunungApi[3],
  laporanTerakhir: {
    nomor: "202612042400",
    tanggal: "2026-12-04",
    periode: "00:00–24:00 WIB",
    visual: "Gunung api terlihat jelas hingga tertutup kabut 0-III. Asap kawah tidak teramati.",
    klimatologi: "Cuaca cerah hingga berawan, angin lemah hingga sedang ke arah utara dan timur laut.",
    gempa: [
      "1 kali gempa Low Frequency dengan amplitudo 8.0 mm dan lama gempa 11.0 detik.",
      "1 kali gempa Vulkanik Dangkal dengan amplitudo 32.0 mm dan lama gempa 10.0 detik.",
    ],
    rekomendasiHtml:
      "<ol><li>Masyarakat dan pengunjung tidak diperbolehkan memasuki wilayah dalam radius 2 km dari kawah aktif.</li></ol>",
    foto: null,
  },
  letusanTerakhir: null,
  vonaTerakhir: null,
  laporanKhusus: [],
  helicorder: null,
};

export const gempaTerbaru: Gempa = {
  id: "tiruan-gempa-1",
  judul: "Tanggapan Kejadian Gempa Bumi (data tiruan)",
  waktuKejadian: { lokal: "2026-12-10 09:12:44", zona: "WIB", iso: "2026-12-10T02:12:44Z" },
  magnitudo: 5.1,
  kedalamanKm: 10,
  titik: { lat: -8.31, lng: 110.12 },
  lokasi: "Samudra Hindia, selatan Bantul",
  kotaTerdekat: "Bantul",
  intensitasMmi: null,
  berpotensiTsunami: false,
  deskripsiHtml: "<p>Deskripsi tiruan untuk pengembangan antarmuka.</p>",
  rekomendasiHtml: "<p>Rekomendasi tiruan untuk pengembangan antarmuka.</p>",
  peta: null,
};

export const provinsi: Wilayah[] = [
  { id: "34", nama: "DI YOGYAKARTA" },
  { id: "35", nama: "JAWA TIMUR" },
  { id: "53", nama: "NUSA TENGGARA TIMUR" },
];

export const cekTitikMerapi: HasilCekTitik = {
  jenis: "titik",
  provinsi: "JAWA TENGAH",
  kabupaten: "MAGELANG",
  krb: {
    gunung: daftarGunungApi[1],
    tingkat: 2,
    keterangan: "Kawasan Rawan Bencana II (data tiruan)",
    jarakKePuncakKm: 9.4,
  },
  pemodelan: null,
  gerakanTanah: { tingkat: "Tinggi", keterangan: "Zona kerentanan gerakan tanah tinggi (data tiruan)" },
  gempa: { kelas: "Kawasan Rawan Bencana Gempabumi Rendah", keterangan: "MMI < VI (data tiruan)" },
  tsunami: null,
  gunungTerdekat: [{ ...daftarGunungApi[1], jarakKm: 9.4 }],
  rekomendasiHtml: "<p>Rekomendasi tiruan dari VAR terbaru.</p>",
};
