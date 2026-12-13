/**
 * DATA TIRUAN untuk pengembangan frontend. Bukan data MAGMA.
 * Bentuknya mengikuti src/kontrak dan contoh respons di dokumentasi MAGMA Open API v2.
 * Nilai level dan waktu di sini sengaja tidak mencerminkan keadaan sebenarnya.
 */
import type {
  DaftarPeringatanCuaca,
  Gempa,
  GempaBmkg,
  PetaPeringatanCuaca,
  GunungApiDetail,
  KontakDarurat,
  KontakLembaga,
  MetaBmkg,
  GunungApiRingkas,
  HasilCekTitik,
  HasilCekWilayah,
  HasilTitikAman,
  Kamera,
  Langganan,
  MawarAbu,
  Meta,
  ModeRute,
  Statistik,
  TanggapanGerakanTanah,
  Titik,
  TrenGempa,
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

/** Detail tiruan untuk setiap gunung yang punya kode. Merapi dan Lewotobi diberi isi lebih lengkap. */
export function detailGunungApi(kode: string): GunungApiDetail | null {
  if (kode === "KRA") return detailKra;
  const g = daftarGunungApi.find((x) => x.kode === kode);
  if (!g) return null;
  const dasar: GunungApiDetail = {
    ...g,
    laporanTerakhir: {
      nomor: "202612100600",
      tanggal: "2026-12-10",
      periode: "00:00–06:00 WIB",
      visual: "Gunung api terlihat jelas. Asap kawah bertekanan lemah, putih, tipis, tinggi 50 m dari puncak (data tiruan).",
      klimatologi: "Cuaca cerah, angin lemah ke arah barat (data tiruan).",
      gempa: ["3 kali gempa Hembusan (data tiruan).", "1 kali gempa Vulkanik Dalam (data tiruan)."],
      rekomendasiHtml:
        "<ol><li>Masyarakat tidak beraktivitas dalam radius 3 km dari puncak (data tiruan).</li><li>Masyarakat agar mewaspadai bahaya lahar saat hujan di seputar gunung (data tiruan).</li></ol>",
      foto: null,
    },
    letusanTerakhir: null,
    vonaTerakhir: null,
    laporanKhusus: [],
    helicorder: null,
  };
  if (kode === "MER") {
    dasar.laporanTerakhir.gempa = [
      "45 kali gempa Guguran dengan amplitudo 3–18 mm (data tiruan).",
      "3 kali gempa Hybrid/Fase Banyak (data tiruan).",
      "1 kali gempa Vulkanik Dangkal (data tiruan).",
    ];
    dasar.laporanTerakhir.rekomendasiHtml =
      "<ol><li>Potensi bahaya saat ini berupa guguran lava dan awan panas pada sektor selatan–barat daya meliputi Sungai Boyong sejauh maksimal 5 km (data tiruan).</li>" +
      "<li>Pada sektor tenggara meliputi Sungai Woro sejauh maksimal 3 km dan Sungai Gendol 5 km (data tiruan).</li>" +
      "<li>Lontaran material vulkanik bila terjadi letusan eksplosif dapat menjangkau radius 3 km dari puncak (data tiruan).</li>" +
      "<li>Masyarakat agar mewaspadai bahaya lahar dan awan panas guguran terutama saat terjadi hujan di seputar Gunung Merapi (data tiruan).</li></ol>";
    dasar.laporanKhusus = [
      { judul: "Laporan Aktivitas Mingguan Gunung Merapi (data tiruan)", tanggal: "2026-12-05", tautan: "https://magma.esdm.go.id" },
    ];
  }
  if (kode === "LWK") {
    dasar.letusanTerakhir = {
      waktu: { lokal: "2026-12-09 21:14:00", zona: "WITA", iso: "2026-12-09T13:14:00Z" },
      tingkatAktivitas: "Level IV (Awas)",
      visual: "Tinggi kolom abu teramati 1.500 m di atas puncak, berwarna kelabu (data tiruan).",
      instrumental: "Terekam di seismogram dengan amplitudo maksimum 47 mm dan durasi 62 detik (data tiruan).",
      rekomendasi: "Masyarakat tidak melakukan aktivitas apa pun dalam radius 7 km dari pusat erupsi (data tiruan).",
    };
    dasar.vonaTerakhir = {
      nomor: "2026LWK51",
      terbit: { lokal: "2026-12-09 21:30:00", zona: "WITA", iso: "2026-12-09T13:30:00Z" },
      kodeWarnaPenerbangan: "ORANGE",
      ringkasan: "Abu vulkanik teramati setinggi sekitar 3.084 m di atas permukaan laut, bergerak ke barat (data tiruan).",
    };
  }
  return dasar;
}

type IsiGempa = Pick<Gempa, "magnitudo" | "kedalamanKm" | "lokasi" | "kotaTerdekat" | "intensitasMmi" | "berpotensiTsunami"> & {
  id: string;
  lokal: string;
  iso: string;
  titik: Gempa["titik"];
  peta?: boolean;
};

const buatGempa = (g: IsiGempa): Gempa => ({
  id: g.id,
  judul: `ANALISIS GEOLOGI KEJADIAN GEMPA BUMI DI ${g.lokasi} (DATA TIRUAN)`,
  waktuKejadian: { lokal: g.lokal, zona: "WIB", iso: g.iso },
  magnitudo: g.magnitudo,
  kedalamanKm: g.kedalamanKm,
  titik: g.titik,
  lokasi: g.lokasi,
  kotaTerdekat: g.kotaTerdekat,
  intensitasMmi: g.intensitasMmi,
  berpotensiTsunami: g.berpotensiTsunami,
  deskripsiHtml:
    `<p>Gempa bumi terjadi pada ${g.lokal} WIB dengan magnitudo ${g.magnitudo} dan kedalaman ${g.kedalamanKm} km (data tiruan).</p>` +
    "<p>Lokasi pusat gempa berada di laut. Daerah terdekat tersusun oleh batuan sedimen dan endapan aluvial yang sudah mengalami pelapukan, sehingga dapat memperkuat guncangan (data tiruan).</p>" +
    "<p>Berdasarkan posisi dan kedalamannya, kejadian ini diperkirakan berasosiasi dengan aktivitas sesar aktif (data tiruan).</p>",
  rekomendasiHtml:
    "<p>1. Masyarakat diimbau tetap tenang, mengikuti arahan serta informasi dari BPBD setempat (data tiruan).</p>" +
    "<p>2. Jangan terpancing isu yang tidak bertanggung jawab mengenai gempa bumi dan tsunami (data tiruan).</p>" +
    "<p>3. Periksa bangunan tempat tinggal; bila ada retakan, keluar dulu sebelum diperiksa petugas (data tiruan).</p>",
  peta: g.peta ? "/api/gambar?u=https%3A%2F%2Fvsi.esdm.go.id%2Fdata%2Fapi%2Ffiles%2Ftiruan-peta.png" : null,
});

export const daftarGempa: Gempa[] = [
  buatGempa({ id: "tiruan-gempa-1", lokal: "2026-12-10 14:12:08", iso: "2026-12-10T07:12:08Z", magnitudo: 4.6, kedalamanKm: 10, titik: { lat: -7.62, lng: 107.51 }, lokasi: "GARUT-JABAR", kotaTerdekat: "38 km BaratDaya GARUT-JABAR", intensitasMmi: "II-III MMI di Garut dan Tasikmalaya", berpotensiTsunami: false }),
  buatGempa({ id: "tiruan-gempa-2", lokal: "2026-12-10 09:47:31", iso: "2026-12-10T02:47:31Z", magnitudo: 3.9, kedalamanKm: 33, titik: { lat: -9.98, lng: 120.62 }, lokasi: "SUMBATIMUR-NTT", kotaTerdekat: "24 km TimurLaut SUMBATIMUR-NTT", intensitasMmi: null, berpotensiTsunami: false }),
  buatGempa({ id: "tiruan-gempa-3", lokal: "2026-12-09 22:05:12", iso: "2026-12-09T15:05:12Z", magnitudo: 5.1, kedalamanKm: 18, titik: { lat: -1.95, lng: 99.42 }, lokasi: "KEP.MENTAWAI-SUMBAR", kotaTerdekat: "112 km BaratDaya KEP.MENTAWAI-SUMBAR", intensitasMmi: "II MMI di Siberut", berpotensiTsunami: false, peta: true }),
  buatGempa({ id: "tiruan-gempa-4", lokal: "2026-12-09 17:30:44", iso: "2026-12-09T10:30:44Z", magnitudo: 3.2, kedalamanKm: 5, titik: { lat: -6.84, lng: 107.61 }, lokasi: "BANDUNGBARAT-JABAR", kotaTerdekat: "8 km Utara BANDUNGBARAT-JABAR", intensitasMmi: "III MMI di Lembang", berpotensiTsunami: false }),
  buatGempa({ id: "tiruan-gempa-5", lokal: "2026-12-09 03:18:02", iso: "2026-12-08T20:18:02Z", magnitudo: 4.1, kedalamanKm: 40, titik: { lat: -0.98, lng: 127.84 }, lokasi: "HALSEL-MALUT", kotaTerdekat: "56 km Tenggara HALSEL-MALUT", intensitasMmi: "II MMI di Labuha", berpotensiTsunami: false }),
  buatGempa({ id: "tiruan-gempa-6", lokal: "2026-12-07 11:48:20", iso: "2026-12-07T04:48:20Z", magnitudo: 7.1, kedalamanKm: 25, titik: { lat: -8.95, lng: 110.31 }, lokasi: "BANTUL-DIY", kotaTerdekat: "92 km Selatan BANTUL-DIY", intensitasMmi: "V-VI MMI di Bantul, IV MMI di Yogyakarta", berpotensiTsunami: true, peta: true }),
];

export const gempaTerbaru = daftarGempa[0];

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

export const kabupaten: Record<string, Wilayah[]> = {
  "34": [
    { id: "3404", nama: "KABUPATEN SLEMAN" },
    { id: "3402", nama: "KABUPATEN BANTUL" },
    { id: "3471", nama: "KOTA YOGYAKARTA" },
  ],
  "35": [{ id: "3508", nama: "KABUPATEN LUMAJANG" }],
  "53": [{ id: "5306", nama: "KABUPATEN FLORES TIMUR" }],
};

export const kecamatan: Record<string, Wilayah[]> = {
  "3404": [
    { id: "340409", nama: "CANGKRINGAN" },
    { id: "340408", nama: "PAKEM" },
    { id: "340410", nama: "TURI" },
    { id: "340401", nama: "DEPOK" },
  ],
  "3402": [{ id: "340201", nama: "BANTUL" }],
  "3471": [{ id: "347101", nama: "GONDOKUSUMAN" }],
  "3508": [{ id: "350817", nama: "PRONOJIWO" }],
  "5306": [{ id: "530608", nama: "WULANGGITANG" }],
};

type IsiGerakanTanah = Omit<TanggapanGerakanTanah, "judul" | "waktu" | "diperbarui" | "foto"> & {
  lokal: string;
  iso: string;
  foto?: boolean;
};

const buatGerakanTanah = (g: IsiGerakanTanah): TanggapanGerakanTanah => ({
  id: g.id,
  judul: `Tanggapan Gerakan Tanah di Kec. ${g.kecamatan}, Kab. ${g.kabupaten}, ${g.provinsi} (data tiruan)`,
  waktu: { lokal: g.lokal, zona: g.iso.endsWith("+0800") ? "WITA" : "WIB", iso: g.iso },
  diperbarui: g.lokal,
  titik: g.titik,
  provinsi: g.provinsi,
  kabupaten: g.kabupaten,
  kecamatan: g.kecamatan,
  kelurahan: g.kelurahan,
  deskripsi: g.deskripsi,
  kerentanan: g.kerentanan,
  rekomendasi: g.rekomendasi,
  // Sengaja menunjuk gambar yang tidak ada, supaya tampilan cadangan foto ikut teruji.
  foto: g.foto ? "/api/gambar?u=https%3A%2F%2Fmagma.esdm.go.id%2Ftiruan-foto-gerakan-tanah.jpg" : null,
});

const REKOMENDASI_TIRUAN =
  "Masyarakat yang tinggal di sekitar lokasi agar meningkatkan kewaspadaan, terutama saat dan setelah hujan deras. Jangan membangun di dekat tebing atau lereng yang terjal. Segera tutup retakan tanah dengan tanah lempung agar air hujan tidak meresap. Ikuti arahan BPBD dan aparat setempat (data tiruan).";

/** Urut dari yang terbaru, seperti respons /api/gerakan-tanah. */
export const daftarGerakanTanah: TanggapanGerakanTanah[] = [
  buatGerakanTanah({ id: "tiruan-gt-1", lokal: "2026-12-08 16:30:00", iso: "2026-12-08T16:30:00+0700", titik: { lat: -7.61, lng: 110.45 }, provinsi: "DI Yogyakarta", kabupaten: "Sleman", kecamatan: "Cangkringan", kelurahan: "Umbulharjo", deskripsi: "Longsoran tebing setinggi 4 meter menutup sebagian jalan desa setelah hujan deras sejak siang. Tidak ada korban jiwa; dua rumah di bawah tebing diungsikan sementara. Deskripsi tiruan untuk pengembangan antarmuka…", kerentanan: null, rekomendasi: null }),
  buatGerakanTanah({ id: "tiruan-gt-2", lokal: "2026-12-07 05:10:00", iso: "2026-12-07T05:10:00+0700", titik: { lat: -6.68, lng: 106.83 }, provinsi: "Jawa Barat", kabupaten: "Bogor", kecamatan: "Megamendung", kelurahan: "Sukamaju", deskripsi: "Gerakan tanah tipe longsoran bahan rombakan merusak 2 rumah dan menutup jalan desa sepanjang 15 meter. Material longsoran berupa tanah pelapukan bercampur bongkah batuan. Deskripsi tiruan untuk pengembangan antarmuka…", kerentanan: "Menengah hingga Tinggi", rekomendasi: REKOMENDASI_TIRUAN, foto: true }),
  buatGerakanTanah({ id: "tiruan-gt-3", lokal: "2026-12-04 21:45:00", iso: "2026-12-04T21:45:00+0700", titik: { lat: -0.3, lng: 100.2 }, provinsi: "Sumatera Barat", kabupaten: "Agam", kecamatan: "Palembayan", kelurahan: "Salareh Aia", deskripsi: "Retakan tanah sepanjang 40 meter dengan lebar 5–20 cm muncul di permukiman; 12 rumah terancam. Retakan bertambah setelah hujan dua hari berturut-turut. Deskripsi tiruan untuk pengembangan antarmuka…", kerentanan: "Tinggi", rekomendasi: null }),
  buatGerakanTanah({ id: "tiruan-gt-4", lokal: "2026-11-29 14:00:00", iso: "2026-11-29T14:00:00+0700", titik: { lat: -7.36, lng: 109.69 }, provinsi: "Jawa Tengah", kabupaten: "Banjarnegara", kecamatan: "Pejawaran", kelurahan: "Karangsari", deskripsi: "Longsoran menimpa 1 rumah hingga rusak berat. Lereng di belakang rumah dipotong tegak untuk perluasan bangunan tanpa penguat. Deskripsi tiruan untuk pengembangan antarmuka…", kerentanan: "Tinggi", rekomendasi: REKOMENDASI_TIRUAN }),
  buatGerakanTanah({ id: "tiruan-gt-5", lokal: "2026-11-25 07:20:00", iso: "2026-11-25T07:20:00+0700", titik: { lat: -6.86, lng: 107.92 }, provinsi: "Jawa Barat", kabupaten: "Sumedang", kecamatan: "Cimanggung", kelurahan: "Sindangpakuon", deskripsi: "Tebing jalan provinsi longsor dan menutup satu lajur. Lalu lintas dialihkan sementara. Deskripsi tiruan untuk pengembangan antarmuka…", kerentanan: "Menengah", rekomendasi: REKOMENDASI_TIRUAN }),
  buatGerakanTanah({ id: "tiruan-gt-6", lokal: "2026-11-21 18:05:00", iso: "2026-11-21T18:05:00+0800", titik: { lat: -2.93, lng: 119.9 }, provinsi: "Sulawesi Selatan", kabupaten: "Toraja Utara", kecamatan: "Sesean", kelurahan: "Lempo", deskripsi: "Longsoran merusak 4 rumah dan menyebabkan 3 orang luka ringan. Deskripsi tiruan untuk pengembangan antarmuka…", kerentanan: "Menengah", rekomendasi: REKOMENDASI_TIRUAN, foto: true }),
];

export const gerakanTanahSleman = daftarGerakanTanah[0];

export const cekWilayah = (idKecamatan: string): HasilCekWilayah => {
  const nama = Object.values(kecamatan).flat().find((k) => k.id === idKecamatan)?.nama ?? "TIDAK DIKENAL";
  if (idKecamatan.startsWith("5306")) {
    return {
      jenis: "wilayah",
      kecamatan: nama,
      kabupaten: "Flores Timur",
      provinsi: "Nusa Tenggara Timur",
      gunungApi: [daftarGunungApi[0]],
      gerakanTanahTerbaru: [],
    };
  }
  if (idKecamatan.startsWith("3508")) {
    return {
      jenis: "wilayah",
      kecamatan: nama,
      kabupaten: "Lumajang",
      provinsi: "Jawa Timur",
      gunungApi: [daftarGunungApi[2]],
      gerakanTanahTerbaru: [],
    };
  }
  const diSleman = idKecamatan.startsWith("3404");
  return {
    jenis: "wilayah",
    kecamatan: nama,
    kabupaten: diSleman ? "Sleman" : "Bantul",
    provinsi: "DI Yogyakarta",
    gunungApi: diSleman ? [daftarGunungApi[1]] : [],
    gerakanTanahTerbaru: diSleman ? [gerakanTanahSleman] : [],
  };
};

/** Kunci publik VAPID khusus data tiruan (pasangan privatnya sudah dibuang). Backend memakai kuncinya sendiri. */
export const kunciPublikTiruan = "BP4bn2J7cpgCg_MtHBcGxnotKPd_FcW5TYQq_vFEGhxva4WF265nC9xgq_kyEQa6A84dy_dgaxDrEKuHp5buDOg";

export const langgananTiruan = (wilayah: string, jenis: Langganan["jenis"], menerimaGempa: boolean): Langganan => ({
  id: crypto.randomUUID(),
  wilayah,
  ringkasanZona: menerimaGempa ? "KRB II Merapi · kerentanan gerakan tanah tinggi (data tiruan)" : null,
  jenis,
  menerimaGempa,
  dibuat: new Date().toISOString(),
  kabarTerakhir: null,
});

/** Tren 30 hari tiruan: jumlah kejadian per hari dibangkitkan dari pola tetap, bukan data MAGMA. */
export function trenGempa(kode: string): TrenGempa | null {
  const g = daftarGunungApi.find((x) => x.kode === kode);
  if (!g) return null;
  const hari = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(Date.UTC(2026, 10, 27 + i));
    const pola = (n: number) => (i * n + 3) % 7;
    return {
      tanggal: d.toISOString().slice(0, 10),
      guguran: g.level.angka >= 3 ? 12 + pola(5) * 3 : 0,
      hembusan: pola(3),
      vulkanikDangkal: pola(2) % 3,
      vulkanikDalam: i % 5 === 0 ? 1 : 0,
      tektonikLokal: pola(4) % 4,
    };
  });
  return {
    kode: g.kode ?? kode,
    nama: g.nama,
    hari: 30,
    posPengamatan: { stasiun: [], pelapor: [] },
    riwayatStatus: {
      berlakuSejak: g.berlakuSejak,
      statusSaatIni: g.level,
      transisi: [
        { tanggal: "2026-11-20", level: { angka: 2, label: "Waspada", teks: "Level II (Waspada)" } },
        { tanggal: g.berlakuSejak ?? "2026-12-07", level: g.level },
      ],
    },
    jumlahGuguranPerHari: hari,
    rekomendasiHtml: null,
    poligonCapVen: null,
  };
}

/** Kamera tiruan hanya untuk Semeru; gunung lain tanpa kamera, seperti di data asli. */
export function kamera(kode: string): Kamera[] {
  if (kode !== "SMR") return [];
  return ["GLD1", "GLD2", "PSMR"].map((stasiun, i) => ({
    id: `SMR:${stasiun}:CCTV:0`,
    stasiun,
    sensor: i === 2 ? "THERMAL" : "CCTV",
    diambil: `2026-12-10T0${i + 1}:15:00Z`,
    gambar: "/ikon/ikon-512.png",
  }));
}

/** Kabar tiruan. Bentuk sama dengan /api/kabar-terbaru dan /api/laporan-khusus backend v0.3. */
export const letusanTiruan = {
  id: "tiruan-ven-1",
  kodeGunung: "SMR",
  namaGunung: "Semeru",
  waktu: { lokal: "2026-12-10 06:12:00", zona: "WIB" as const, iso: "2026-12-09T23:12:00Z" },
  tingkatAktivitas: "Level III (Siaga)",
  visual: "Data tiruan: erupsi teramati dengan kolom abu kelabu condong ke utara.",
};

export const laporanKhususTiruan = {
  id: "tiruan-lapsus-1",
  route: "tiruan-peningkatan-aktivitas-merapi",
  judul: "DATA TIRUAN: LAPORAN KHUSUS AKTIVITAS GUNUNGAPI MERAPI",
  nomorSurat: null,
  tanggal: "2026-12-06",
  penulis: null,
  gunung: { kode: "MER", nama: "Merapi" },
  thumbnail: null,
  tautanSumber: null,
};

export const laporanKhususDetailTiruan = {
  ...laporanKhususTiruan,
  contentHtml: "<p>Isi tiruan untuk pengembangan. Data asli datang dari backend.</p>",
  kategori: ["Gunung Api"],
  tag: [],
  lampiran: [],
  peta: [],
  gambar: [],
};

/* ───────────── Kontrak v0.3 (statistik, mawar abu) dan v0.4 (peta, titik aman) ───────────── */

export const statistikTiruan = (periodeHari: number): Statistik => ({ periodeHari, var: 412, ven: 9, vona: 37 });

export const mawarAbu = (kode: string): MawarAbu | null => {
  const g = daftarGunungApi.find((x) => x.kode === kode);
  if (!g) return null;
  return {
    kode,
    nama: g.nama,
    periodeMulai: "2025-12-11",
    periodeSelesai: "2026-12-11",
    totalVona: 37,
    distribusiArah: [
      { arah: "Barat Daya", jumlah: 14 },
      { arah: "Barat", jumlah: 9 },
      { arah: "Selatan", jumlah: 6 },
      { arah: "Barat Laut", jumlah: 3 },
      { arah: "Timur", jumlah: 1 },
      { arah: "Tidak Tercatat", jumlah: 4 },
    ],
    distribusiWarna: [
      { warna: "GREEN", jumlah: 2 },
      { warna: "YELLOW", jumlah: 4 },
      { warna: "ORANGE", jumlah: 29 },
      { warna: "RED", jumlah: 2 },
    ],
  };
};

/** Titik aman tiruan: tujuan dihitung dari titik asal supaya garis rute selalu tampil di dekatnya. */
export const titikAmanTiruan = (asal: Titik, mode: ModeRute = "kendaraan"): HasilTitikAman => {
  const tujuan = { lat: asal.lat - 0.072, lng: asal.lng + 0.031 };
  const alt1 = { lat: asal.lat - 0.081, lng: asal.lng - 0.012 };
  const alt2 = { lat: asal.lat - 0.055, lng: asal.lng + 0.064 };
  const jalanKaki = mode === "jalan-kaki";
  return {
    asalDalamZonaBahaya: true,
    bahayaAsal: ["KRB II Merapi", "Kerentanan Gerakan Tanah Tinggi"],
    arahAbuAktif: { gunung: "Merapi", arah: "Barat Daya", kodeWarnaPenerbangan: "ORANGE", terbit: "2026-12-10T05:12:00+07:00" },
    sektorAman: {
      arahUtama: "Selatan hingga Tenggara",
      derajat: 160,
      alasan: "Menjauhi puncak Merapi (di utara titik ini) dan tidak searah sebaran abu VONA terbaru ke barat daya. (data tiruan)",
    },
    tujuanUtama: {
      nama: "Lapangan Desa Sumberharjo (tiruan)",
      jenis: "lapangan",
      titik: tujuan,
      jarakGarisLurusKm: 8.6,
      arahKompas: "Tenggara",
      derajatKompas: 157,
      terverifikasiAmanMagma: true,
      ringkasanZonaTujuan: "Di luar KRB Gunung Api · Kerentanan Gerakan Tanah Rendah",
    },
    ruteUtama: {
      sumberRouting: "OSRM (OpenStreetMap)",
      mode,
      jarakKm: jalanKaki ? 10.1 : 11.4,
      estimasiMenit: jalanKaki ? 128 : 24,
      geometri: [
        [asal.lng, asal.lat],
        [asal.lng + 0.004, asal.lat - 0.018],
        [asal.lng + 0.017, asal.lat - 0.031],
        [asal.lng + 0.021, asal.lat - 0.052],
        [asal.lng + 0.028, asal.lat - 0.063],
        [tujuan.lng, tujuan.lat],
      ],
    },
    alternatif: [
      {
        nama: "Balai Desa Wukirsari (tiruan)",
        jenis: "balai-desa",
        titik: alt1,
        jarakGarisLurusKm: 9.0,
        arahKompas: "Selatan",
        derajatKompas: 188,
        terverifikasiAmanMagma: true,
        ringkasanZonaTujuan: "Di luar KRB Gunung Api",
      },
      {
        nama: "Area luar zona bahaya, sektor tenggara",
        jenis: "titik-luar-zona",
        titik: alt2,
        jarakGarisLurusKm: 9.4,
        arahKompas: "Tenggara",
        derajatKompas: 131,
        terverifikasiAmanMagma: false,
        ringkasanZonaTujuan: "Belum dicek ulang ke MAGMA",
      },
    ],
    peringatan:
      "Panduan navigasi pembantu untuk menjauhi zona bahaya tercatat PVMBG. Bukan jalur evakuasi resmi BPBD/BNPB; selalu ikuti rambu dan arahan petugas di lapangan.",
  };
};

/* ───────────── Kontak darurat (backend v0.4.1) ─────────────
 * Nomor di bawah disalin dari direktori backend (Lentera-Bumi-BE src/data/bpbdContacts.ts,
 * commit 95aaac5), supaya data tiruan tidak memuat nomor karangan. */

const NASIONAL_TIRUAN: KontakLembaga[] = [
  { nama: "Panggilan Darurat Nasional", tingkat: "nasional", telepon: "112", teleponTel: "112", whatsapp: null, whatsappWa: null, situsResmi: "https://layanan112.komdigi.go.id", catatan: "Bebas pulsa 24 jam (terhubung layanan kedaruratan daerah)." },
  { nama: "Call Center BNPB", tingkat: "nasional", telepon: "117", teleponTel: "117", whatsapp: null, whatsappWa: null, situsResmi: "https://bnpb.go.id", catatan: "Badan Nasional Penanggulangan Bencana." },
  { nama: "Basarnas (SAR)", tingkat: "nasional", telepon: "115", teleponTel: "115", whatsapp: null, whatsappWa: null, situsResmi: "https://basarnas.go.id", catatan: "Pencarian dan pertolongan darurat." },
  { nama: "Ambulans / Kegawatdaruratan Medis", tingkat: "nasional", telepon: "119", teleponTel: "119", whatsapp: null, whatsappWa: null, situsResmi: "https://kemkes.go.id", catatan: "Layanan medis darurat Kementerian Kesehatan." },
];

const BPBD_TIRUAN: Record<string, { kab: KontakLembaga; prov: KontakLembaga }> = {
  sleman: {
    kab: { nama: "BPBD Kabupaten Sleman", tingkat: "kabupaten", telepon: "0821-2510-1212", teleponTel: "+6282125101212", whatsapp: "0821-2510-1212", whatsappWa: "6282125101212", situsResmi: "https://bpbd.slemankab.go.id", catatan: "Call Center / Pusdalops 24 jam (telepon kantor: (0274) 868504)." },
    prov: { nama: "BPBD Provinsi DI Yogyakarta", tingkat: "provinsi", telepon: "(0274) 555585", teleponTel: "+62274555585", whatsapp: "0821-3855-5584", whatsappWa: "6282138555584", situsResmi: "https://bpbd.jogjaprov.go.id", catatan: "Pusdalops PB BPBD DIY (24 jam)." },
  },
  lumajang: {
    kab: { nama: "BPBD Kabupaten Lumajang", tingkat: "kabupaten", telepon: "0812-3457-0077", teleponTel: "+6281234570077", whatsapp: "0812-3457-0077", whatsappWa: "6281234570077", situsResmi: "https://bpbd.jatimprov.go.id", catatan: "Call Center / WA Pusdalops BPBD Lumajang (Radio HT Repeater 162.130 MHz)." },
    prov: { nama: "BPBD Provinsi Jawa Timur", tingkat: "provinsi", telepon: "(031) 8550222", teleponTel: "+62318550222", whatsapp: "0812-3178-0000", whatsappWa: "6281231780000", situsResmi: "https://bpbd.jatimprov.go.id", catatan: "Pusdalops PB BPBD Prov. Jawa Timur." },
  },
};

export const kontakDaruratTiruan = (kabupaten: string | null, provinsi: string | null): KontakDarurat => {
  const kunci = (kabupaten ?? "").toLowerCase().replace(/kabupaten|kab\.?|kota/g, "").trim();
  const cocok = BPBD_TIRUAN[kunci] ?? null;
  return {
    wilayahDicari: { kodeKabupaten: null, kabupaten, provinsi },
    bpbdKabupaten: cocok?.kab ?? null,
    bpbdProvinsi: cocok?.prov ?? null,
    daruratNasional: NASIONAL_TIRUAN,
    sumberDirektori: "Direktori publik situs resmi BPBD pemerintah daerah (.go.id) dan BNPB",
  };
};

/* ───────────── BMKG (kontrak v0.5.0) ───────────── */

export const metaBmkg = (diperbaruiSumber: string | null): MetaBmkg => ({
  sumber: "BMKG",
  diperbaruiSumber,
  diambil: "2026-12-10T14:21:03+07:00",
  basi: false,
  tautanSumber: "https://www.bmkg.go.id",
});

export const peringatanCuacaTiruan = (kabupaten: string | null, provinsi: string | null): DaftarPeringatanCuaca => ({
  wilayahDicari: { kabupaten, provinsi },
  peringatan: (kabupaten ?? "").toLowerCase().includes("sleman")
    ? [
        {
          id: "tiruan-cap-1",
          judul: "Hujan sedang hingga lebat disertai petir di DI Yogyakarta (data tiruan)",
          kejadian: "Hujan Lebat",
          tingkat: "Moderate",
          wilayah: ["Sleman", "Kulon Progo", "Gunungkidul"],
          berlakuMulai: "2026-12-10T14:10:00+07:00",
          berlakuSampai: "2026-12-10T17:00:00+07:00",
          deskripsi:
            "Waspada potensi hujan sedang hingga lebat yang dapat disertai petir dan angin kencang di wilayah Sleman, Kulon Progo, dan Gunungkidul. Teks tiruan untuk pengembangan antarmuka.",
          tautan: "https://www.bmkg.go.id/",
        },
      ]
    : [],
});

/** Satu poligon kecil di Sleman, [lng, lat], ring tertutup. Bentuk mengikuti backend v0.6.0. */
export const petaCuacaTiruan: PetaPeringatanCuaca = {
  totalAktif: 1,
  peringatan: [
    {
      id: "tiruan-cap-peta-1",
      judul: "Hujan sedang hingga lebat disertai petir di DI Yogyakarta (data tiruan)",
      kejadian: "Hujan Lebat",
      tingkat: "Moderate",
      wilayah: ["DI Yogyakarta"],
      berlakuMulai: "2026-12-10T14:10:00+07:00",
      berlakuSampai: "2026-12-10T17:00:00+07:00",
      deskripsi: "Teks tiruan untuk pengembangan antarmuka.",
      tautan: "https://www.bmkg.go.id/",
      poligon: [
        {
          type: "Polygon",
          coordinates: [[[110.3, -7.6], [110.5, -7.6], [110.5, -7.75], [110.3, -7.75], [110.3, -7.6]]],
        },
      ],
    },
  ],
};

export const gempaBmkgTiruan: GempaBmkg = {
  waktu: "2026-12-10T07:12:08Z",
  magnitudo: 4.6,
  kedalamanKm: 10,
  wilayah: "Pusat gempa berada di darat 38 km barat daya Garut (data tiruan)",
  potensi: "Tidak berpotensi tsunami",
  dirasakan: "II-III MMI Garut, Tasikmalaya",
  tautan: "https://www.bmkg.go.id/",
};
