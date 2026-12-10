/**
 * Konten Panduan Siaga (PRD R9). Ditulis sendiri, merujuk pada:
 * - BNPB, buku saku "Tanggap Tangkas Tangguh Menghadapi Bencana";
 * - imbauan PVMBG di tanggapan erupsi dan gerakan tanah;
 * - panduan evakuasi tsunami BMKG.
 * Teks ini tidak memuat status atau ramalan; status resmi tetap dari MAGMA dan BMKG.
 */

export type KunciBahaya = "erupsi" | "gempa" | "tsunami" | "longsor";

export type Tahap = { judul: string; ket: string; langkah: string[] };

export type Bahaya = {
  kunci: KunciBahaya;
  label: string;
  sebelum: Tahap;
  saat: Tahap;
  sesudah: Tahap;
  /** Catatan tambahan yang tidak masuk tiga tahap, mis. hujan abu. */
  catatan?: { judul: string; isi: string };
};

export const BAHAYA: Bahaya[] = [
  {
    kunci: "erupsi",
    label: "Erupsi gunung api",
    sebelum: {
      judul: "Sebelum",
      ket: "Saat status Waspada atau Siaga",
      langkah: [
        "Kenali jalur evakuasi dan titik kumpul desa Anda.",
        "Siapkan tas siaga di dekat pintu keluar.",
        "Simpan nomor BPBD dan kontak keluarga di kertas, bukan hanya di ponsel.",
        "Ikuti arahan petugas, bukan kabar berantai.",
      ],
    },
    saat: {
      judul: "Saat",
      ket: "Ketika erupsi atau awan panas terjadi",
      langkah: [
        "Segera menjauh dari lereng dan alur sungai berhulu di puncak.",
        "Pakai masker atau kain basah, kacamata, dan baju lengan panjang.",
        "Jangan berteduh di lembah; abu dan lahar mengalir ke sana.",
        "Bawa tas siaga, jangan kembali untuk mengambil barang.",
      ],
    },
    sesudah: {
      judul: "Sesudah",
      ket: "Setelah dinyatakan aman oleh petugas",
      langkah: [
        "Bersihkan abu dari atap agar tidak runtuh, pakai masker.",
        "Hindari sungai saat hujan: lahar bisa datang tiba-tiba.",
        "Periksa air bersih sebelum diminum.",
        "Pulang hanya setelah ada izin resmi.",
      ],
    },
    catatan: {
      judul: "Saat hujan abu",
      isi: "Tetap di dalam rumah, tutup jendela dan ventilasi, dan tutup bak air. Bila harus keluar, pakai masker dan kacamata. Abu licin dan menghalangi pandangan, jadi kurangi kecepatan berkendara.",
    },
  },
  {
    kunci: "gempa",
    label: "Gempa bumi",
    sebelum: {
      judul: "Sebelum",
      ket: "Persiapan di rumah",
      langkah: [
        "Ikat lemari dan rak tinggi ke dinding.",
        "Kenali tempat berlindung di tiap ruangan, misalnya di bawah meja yang kokoh.",
        "Ketahui cara mematikan listrik dan gas.",
        "Sepakati titik temu keluarga bila terpisah.",
      ],
    },
    saat: {
      judul: "Saat",
      ket: "Ketika guncangan terasa",
      langkah: [
        "Merunduk, lindungi kepala dan leher, bertahan sampai guncangan berhenti.",
        "Jauhi kaca, jendela, dan benda yang bisa jatuh.",
        "Di luar ruangan: menjauh dari bangunan, tiang listrik, dan pohon.",
        "Di kendaraan: menepi, jangan berhenti di jembatan atau di bawah papan reklame.",
        "Di pantai dan guncangannya kuat atau lama? Segera ke tempat tinggi, jangan tunggu sirene.",
      ],
    },
    sesudah: {
      judul: "Sesudah",
      ket: "Setelah guncangan berhenti",
      langkah: [
        "Keluar dengan tenang lewat tangga, jangan pakai lift.",
        "Periksa bau gas dan kabel listrik yang putus.",
        "Waspadai gempa susulan; jangan masuk bangunan yang retak.",
        "Ikuti informasi resmi BMKG dan BPBD.",
      ],
    },
  },
  {
    kunci: "tsunami",
    label: "Tsunami",
    sebelum: {
      judul: "Sebelum",
      ket: "Bila tinggal atau berlibur di pesisir",
      langkah: [
        "Kenali tanda alam: gempa kuat atau lama, air laut surut tiba-tiba, suara gemuruh dari laut.",
        "Ketahui jalur evakuasi dan tempat tinggi terdekat.",
        "Latih rute evakuasi dengan berjalan kaki bersama keluarga.",
        "Siapkan tas siaga yang mudah dibawa lari.",
      ],
    },
    saat: {
      judul: "Saat",
      ket: "Ketika ada tanda alam atau peringatan",
      langkah: [
        "Segera lari ke tempat tinggi, jangan tunggu peringatan resmi.",
        "Jauhi pantai, muara, dan tepi sungai.",
        "Berjalan kaki bila memungkinkan agar jalur tidak macet.",
        "Bila tempat tinggi jauh, naik ke lantai atas gedung beton yang kokoh.",
      ],
    },
    sesudah: {
      judul: "Sesudah",
      ket: "Setelah gelombang surut",
      langkah: [
        "Tetap di tempat tinggi; gelombang bisa datang berkali-kali.",
        "Kembali hanya setelah BMKG atau BPBD menyatakan aman.",
        "Jauhi bangunan rusak, puing, dan kabel listrik.",
        "Bantu orang lain tanpa masuk ke air yang masih bergerak.",
      ],
    },
  },
  {
    kunci: "longsor",
    label: "Tanah longsor",
    sebelum: {
      judul: "Sebelum",
      ket: "Saat hujan lebat berhari-hari",
      langkah: [
        "Perhatikan retakan baru di tanah, lereng, atau lantai rumah.",
        "Waspadai rembesan atau mata air keruh yang tiba-tiba muncul di lereng.",
        "Perhatikan pohon atau tiang yang miring dan pintu yang mendadak macet.",
        "Jangan membuat kolam atau saluran air bocor di atas lereng.",
      ],
    },
    saat: {
      judul: "Saat",
      ket: "Ketika tanah mulai bergerak",
      langkah: [
        "Segera menjauh dari lereng, ke arah samping, bukan searah aliran longsor.",
        "Beri tahu tetangga, bunyikan kentongan atau tanda bahaya.",
        "Hindari lembah dan alur sungai di bawah lereng.",
        "Bawa tas siaga, jangan kembali untuk mengambil barang.",
      ],
    },
    sesudah: {
      judul: "Sesudah",
      ket: "Setelah longsor berhenti",
      langkah: [
        "Jangan kembali dulu; longsor susulan sering terjadi.",
        "Laporkan kejadian ke BPBD atau hubungi 112.",
        "Bantu korban tanpa masuk area yang tanahnya masih labil.",
        "Tunggu kajian petugas sebelum memperbaiki atau menempati rumah.",
      ],
    },
  },
];

export const ISI_TAS = [
  "Air minum 3 liter/orang",
  "Makanan tahan lama",
  "Masker N95 / kain",
  "Senter + baterai",
  "Radio kecil",
  "Obat pribadi",
  "Dokumen penting (plastik)",
  "Uang tunai",
  "Pakaian ganti",
  "Kacamata pelindung",
  "Peluit",
  "Power bank terisi",
] as const;

export const NOMOR_DARURAT = [
  { nomor: "112", ket: "Panggilan darurat nasional, gratis" },
  { nomor: "117", ket: "BNPB · pusat pengendalian operasi" },
  { nomor: "115", ket: "Basarnas · pencarian & pertolongan" },
  { nomor: "119", ket: "Ambulans / layanan kesehatan" },
] as const;

export function bahayaDari(kunci: string | null | undefined): KunciBahaya {
  return BAHAYA.some((b) => b.kunci === kunci) ? (kunci as KunciBahaya) : "erupsi";
}
