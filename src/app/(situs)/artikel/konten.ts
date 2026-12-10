/**
 * Artikel statis (PRD R17). Ditulis Tim Lentera Bumi dan merujuk panduan resmi yang dicantumkan
 * di tiap artikel. Disimpan sebagai data bertipe (bukan MDX) agar tampilannya sama persis dengan
 * desain: langkah bernomor, kotak catatan, dan ringkasan 30 detik.
 *
 * Artikel tidak memuat status, angka bahaya, atau ramalan. Status selalu dari halaman data MAGMA.
 */

export type Kategori = "Strategi warga" | "Edukasi";
export type BahayaArtikel = "gunung" | "gempa" | "longsor" | "umum";

export type Bagian = {
  id: string;
  alis: string;
  judul: string;
  pengantar?: string;
  langkah?: string[];
  catatan?: { judul: string; isi: string };
};

export type Artikel = {
  slug: string;
  judul: string;
  ringkas: string;
  kategori: Kategori;
  bahaya: BahayaArtikel;
  menit: number;
  ditinjauDari: string;
  /** ISO, tanggal saja. */
  terbit: string;
  intisari: string[];
  bagian: Bagian[];
  sumber: { nama: string; url?: string }[];
  /** Tautan lanjut ke halaman Lentera Bumi yang relevan. */
  lanjut?: { label: string; href: string };
};

const BNPB = { nama: "BNPB · Buku saku Tanggap Tangkas Tangguh Menghadapi Bencana", url: "https://bnpb.go.id" };
const MAGMA = { nama: "PVMBG · rekomendasi resmi di MAGMA Indonesia", url: "https://magma.esdm.go.id" };
const BMKG = { nama: "BMKG · panduan gempa bumi dan tsunami", url: "https://www.bmkg.go.id" };

export const ARTIKEL: Artikel[] = [
  {
    slug: "hujan-abu-turun",
    judul: "Hujan abu turun: urutan melindungi napas, air, dan atap",
    ringkas:
      "Abu vulkanik bukan sekadar debu. Partikelnya tajam, bisa mencemari air, dan menjadi berat di atap saat basah. Ini urutan yang bisa diikuti keluarga, dari jam pertama sampai minggu pertama.",
    kategori: "Strategi warga",
    bahaya: "gunung",
    menit: 5,
    ditinjauDari: "Panduan kesiapsiagaan BNPB",
    terbit: "2026-12-02",
    intisari: [
      "Masuk rumah, tutup jendela, pakai masker N95 atau kain basah berlapis.",
      "Tutup bak air dan wadah makanan sebelum abu menebal.",
      "Bersihkan atap hanya setelah hujan abu berhenti, dan jangan sendirian.",
    ],
    bagian: [
      {
        id: "jam-pertama",
        alis: "01 · Jam pertama",
        judul: "Lindungi napas dan mata",
        pengantar:
          "Abu paling berbahaya saat masih turun. Partikelnya bisa masuk jauh ke saluran napas, terutama bagi anak, lansia, dan penderita asma.",
        langkah: [
          "Masuk ke dalam rumah. Tutup jendela dan pintu, sumbat celah dengan kain basah.",
          "Pakai masker N95. Bila tidak ada, kain basah yang dilipat beberapa lapis lebih baik daripada tidak sama sekali.",
          "Lepas lensa kontak, pakai kacamata. Jangan mengucek mata; bilas dengan air bersih.",
          "Matikan kipas angin dan AC yang menyedot udara dari luar.",
        ],
      },
      {
        id: "hari-pertama",
        alis: "02 · Hari pertama",
        judul: "Amankan air dan makanan",
        pengantar:
          "Abu yang masuk ke sumber air membuat air keruh dan terasa asam. Satu tindakan sebelum abu menebal bisa menghemat banyak masalah.",
        langkah: [
          "Tutup bak mandi, tandon, dan sumur terbuka dengan plastik atau papan.",
          "Simpan makanan di wadah tertutup. Cuci sayur dan buah dengan air bersih sebelum dimakan.",
          "Jika air berubah rasa atau warna, jangan diminum. Gunakan cadangan air kemasan dan lapor ke perangkat desa.",
        ],
        catatan: {
          judul: "Abu basah jauh lebih berat",
          isi: "Lapisan abu yang terkena hujan bisa membuat atap rapuh runtuh. Jangan menunggu hujan untuk membersihkannya, tapi jangan naik atap saat abu masih turun.",
        },
      },
      {
        id: "minggu-pertama",
        alis: "03 · Minggu pertama",
        judul: "Bersihkan atap dan rumah dengan aman",
        langkah: [
          "Bersihkan atap setelah hujan abu berhenti, minimal berdua, pakai tali pengaman bila atap curam.",
          "Basahi abu sedikit sebelum disapu agar tidak beterbangan. Jangan disiram banyak air karena akan menyumbat saluran.",
          "Kumpulkan abu di karung, jangan dibuang ke selokan atau sungai.",
        ],
      },
      {
        id: "kapan-pergi",
        alis: "04 · Kapan harus pergi",
        judul: "Ikuti radius, bukan perasaan",
        pengantar:
          "Hujan abu bisa sampai puluhan kilometer, tapi itu bukan berarti Anda berada di zona bahaya. Yang menentukan perlu mengungsi atau tidak adalah radius dan sektor bahaya dari PVMBG serta arahan BPBD.",
      },
    ],
    sumber: [BNPB, MAGMA],
    lanjut: { label: "Cek status gunung api terkini", href: "/" },
  },
  {
    slug: "arti-level-gunung-api",
    judul: "Arti Level I sampai IV, dan apa yang berubah bagi warga",
    ringkas:
      "Level gunung api adalah cara PVMBG menyampaikan seberapa aktif sebuah gunung. Setiap kenaikan level membawa rekomendasi baru. Ini cara membacanya tanpa panik.",
    kategori: "Edukasi",
    bahaya: "gunung",
    menit: 4,
    ditinjauDari: "Rekomendasi PVMBG di MAGMA Indonesia",
    terbit: "2026-12-03",
    intisari: [
      "Level ditetapkan PVMBG dari data pengamatan, bukan dari kabar di media sosial.",
      "Yang menentukan tindakan Anda adalah rekomendasi radius dan sektor, bukan levelnya saja.",
      "Level bisa naik lebih dari satu tingkat sekaligus. Ikuti arahan BPBD setempat.",
    ],
    bagian: [
      {
        id: "level-1",
        alis: "Level I · Normal",
        judul: "Gunung beraktivitas seperti biasa",
        pengantar:
          "Pengamatan visual dan kegempaan tidak menunjukkan perubahan berarti. Kawasan puncak tetap bisa punya bahaya sendiri, misalnya gas beracun di kawah.",
        langkah: ["Ikuti larangan di sekitar kawah bila ada.", "Kenali jalur evakuasi desa sejak masa tenang."],
      },
      {
        id: "level-2",
        alis: "Level II · Waspada",
        judul: "Ada peningkatan aktivitas",
        pengantar:
          "Data menunjukkan kenaikan, misalnya gempa vulkanik lebih sering. PVMBG biasanya menetapkan radius tertentu dari kawah yang tidak boleh dimasuki.",
        langkah: [
          "Jangan masuk radius yang direkomendasikan, termasuk untuk mendaki atau berkebun.",
          "Siapkan tas siaga dan perbarui nomor kontak keluarga.",
        ],
      },
      {
        id: "level-3",
        alis: "Level III · Siaga",
        judul: "Erupsi bisa terjadi",
        pengantar:
          "Aktivitas meningkat tajam. Radius dan sektor bahaya diperluas, dan BPBD bisa mulai mengungsikan warga yang tinggal di dalamnya.",
        langkah: [
          "Cek apakah rumah Anda berada di dalam radius atau sektor bahaya yang disebut rekomendasi.",
          "Bila diminta mengungsi, berangkat lebih awal. Jangan menunggu melihat letusan.",
          "Jauhi alur sungai yang berhulu di puncak, terutama saat hujan.",
        ],
      },
      {
        id: "level-4",
        alis: "Level IV · Awas",
        judul: "Erupsi sedang atau segera terjadi",
        pengantar:
          "Ini level tertinggi. Warga di kawasan rawan bencana yang ditetapkan harus mengungsi sesuai perintah pemerintah daerah.",
        langkah: ["Ikuti perintah evakuasi tanpa menunda.", "Jangan kembali ke rumah sampai dinyatakan aman oleh petugas."],
        catatan: {
          judul: "Level turun bukan berarti langsung aman",
          isi: "Setelah level diturunkan, bahaya lahar dan awan panas susulan bisa tetap ada. Tunggu rekomendasi terbaru sebelum kembali.",
        },
      },
    ],
    sumber: [MAGMA, BNPB],
    lanjut: { label: "Lihat level gunung api hari ini", href: "/" },
  },
  {
    slug: "gempa-di-pantai",
    judul: "Gempa saat di pantai: kenapa tidak menunggu sirene",
    ringkas:
      "Tsunami dekat pantai bisa tiba dalam hitungan menit, lebih cepat dari peringatan apa pun. Tubuh Anda adalah sensor pertama. Ingat aturan 20-20-20.",
    kategori: "Strategi warga",
    bahaya: "gempa",
    menit: 3,
    ditinjauDari: "Panduan BMKG dan BNPB",
    terbit: "2026-12-04",
    intisari: [
      "Guncangan kuat atau lama di pantai adalah peringatan itu sendiri.",
      "Aturan 20-20-20: guncangan sekitar 20 detik, evakuasi dalam 20 menit, ke tempat setinggi 20 meter atau lebih.",
      "Berjalan kaki ke tempat tinggi; kendaraan membuat jalur macet.",
    ],
    bagian: [
      {
        id: "kenapa",
        alis: "01 · Kenapa tidak menunggu",
        judul: "Gelombang bisa lebih cepat dari sirene",
        pengantar:
          "Bila sumber gempa dekat pantai, tsunami pertama bisa datang sebelum peringatan resmi sempat diterima. Sirene dan pesan singkat tetap penting, tapi jangan jadikan alasan untuk menunggu.",
      },
      {
        id: "aturan",
        alis: "02 · Aturan 20-20-20",
        judul: "Tiga angka yang mudah diingat",
        langkah: [
          "20 detik: guncangan terasa kuat atau berlangsung sekitar 20 detik atau lebih.",
          "20 menit: anggap Anda punya waktu kurang dari 20 menit. Segera berangkat.",
          "20 meter: naik ke tempat setinggi 20 meter atau lebih, atau sejauh mungkin dari pantai.",
        ],
      },
      {
        id: "tanda-lain",
        alis: "03 · Tanda alam lain",
        judul: "Laut surut tiba-tiba atau bergemuruh",
        langkah: [
          "Air laut surut jauh secara tiba-tiba: jangan mendekat untuk melihat atau memungut ikan.",
          "Suara gemuruh dari arah laut: segera menjauh walau guncangan tidak terasa kuat.",
        ],
        catatan: {
          judul: "Gelombang datang berkali-kali",
          isi: "Gelombang pertama sering bukan yang terbesar. Tetap di tempat tinggi sampai BMKG atau BPBD menyatakan aman.",
        },
      },
    ],
    sumber: [BMKG, BNPB],
    lanjut: { label: "Langkah lengkap saat tsunami", href: "/panduan-siaga?bahaya=tsunami" },
  },
  {
    slug: "kabar-berantai",
    judul: "Kabar berantai saat bencana: cek dalam 30 detik sebelum membagikan",
    ringkas:
      "Saat bencana, pesan berantai menyebar lebih cepat dari informasi resmi. Tiga pertanyaan sederhana bisa mencegah keluarga Anda panik karena kabar yang salah.",
    kategori: "Strategi warga",
    bahaya: "umum",
    menit: 3,
    ditinjauDari: "Panduan kesiapsiagaan BNPB",
    terbit: "2026-12-05",
    intisari: [
      "Siapa sumbernya? Pesan tanpa nama lembaga patut diragukan.",
      "Kapan dibuat? Foto dan video lama sering beredar ulang.",
      "Apakah sama dengan sumber resmi? Bandingkan dengan MAGMA, BMKG, atau BPBD.",
    ],
    bagian: [
      {
        id: "tiga-pertanyaan",
        alis: "01 · Tiga pertanyaan",
        judul: "Cek sebelum meneruskan",
        langkah: [
          "Siapa sumbernya? “Kata teman yang kerja di sana” bukan sumber. Cari nama lembaga resmi.",
          "Kapan dibuat? Cari tanggal dan jam. Gambar letusan bertahun-tahun lalu sering diedarkan ulang.",
          "Apakah sama dengan sumber resmi? Buka MAGMA Indonesia untuk gunung api, BMKG untuk gempa dan tsunami.",
        ],
      },
      {
        id: "ciri",
        alis: "02 · Ciri kabar keliru",
        judul: "Waspadai pesan seperti ini",
        langkah: [
          "Meminta Anda segera menyebarkan ke semua kontak.",
          "Meramalkan waktu gempa atau letusan secara pasti. Belum ada yang bisa meramalkan gempa.",
          "Menyebut angka korban atau status tanpa sumber yang bisa dicek.",
        ],
        catatan: {
          judul: "PVMBG pernah meluruskan hoaks",
          isi: "Badan Geologi menerbitkan laporan khusus saat kabar keliru tentang gunung api beredar. Bila ragu, lebih baik tidak membagikan.",
        },
      },
      {
        id: "yang-dilakukan",
        alis: "03 · Yang bisa dilakukan",
        judul: "Bagikan yang menenangkan",
        pengantar:
          "Daripada meneruskan kabar yang belum jelas, bagikan tautan resmi atau langkah yang bisa dilakukan keluarga, misalnya isi tas siaga dan nomor darurat 112.",
      },
    ],
    sumber: [BNPB, MAGMA, { nama: "Mafindo · TurnBackHoax", url: "https://turnbackhoax.id" }],
    lanjut: { label: "Tentang data di Lentera Bumi", href: "/tentang-data" },
  },
];

export const NAMA_BAHAYA: Record<BahayaArtikel, string> = {
  gunung: "Gunung api",
  gempa: "Gempa",
  longsor: "Longsor",
  umum: "Umum",
};

export function cariArtikel(slug: string) {
  return ARTIKEL.find((a) => a.slug === slug) ?? null;
}

const formatTanggal = new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
export const tanggal = (iso: string) => formatTanggal.format(new Date(`${iso}T00:00:00Z`));
