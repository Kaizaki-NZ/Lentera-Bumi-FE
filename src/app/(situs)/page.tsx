import {
  Activity,
  ArrowRight,
  Backpack,
  BookOpen,
  Check,
  ClipboardList,
  Clock,
  Database,
  House,
  Locate,
  Map as IkonPeta,
  MapPin,
  MessageSquareText,
  Mountain,
  Navigation,
  Phone,
  Search,
  Share2,
  Shield,
  Users,
} from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { BadgeLevel } from "@/komponen/BadgeLevel";
import { IkonLongsor } from "@/komponen/IkonLongsor";
import { JudulPerKata } from "@/komponen/JudulPerKata";
import { DaftarAtasNormal, PetaRingkas } from "./beranda/DaftarAtasNormal";
import { KabarArtikel } from "./beranda/KabarArtikel";
import { KondisiTerkini } from "./beranda/KondisiTerkini";
import { PetaPahlawan } from "./beranda/PetaPahlawan";
import css from "./beranda/beranda.module.css";

const PERTANYAAN = [
  {
    no: "i.",
    judul: "Apa yang sedang terjadi?",
    isi: "Status gunung api, gempa terbaru, dan peringatan gerakan tanah, ditulis dalam bahasa sehari-hari, lengkap dengan level resminya.",
    contoh: "Level III · Siaga artinya: aktivitas meningkat, ada potensi erupsi.",
  },
  {
    no: "ii.",
    judul: "Seberapa dekat dengan saya?",
    isi: "Masukkan desa atau kota. Kami hitung jarak ke sumber bahaya dan apakah Anda berada di dalam kawasan rawan bencana.",
    contoh: "Anda 9 km dari puncak Merapi, di luar radius bahaya 7 km.",
  },
  {
    no: "iii.",
    judul: "Apa yang harus saya lakukan?",
    isi: "Langkah konkret sesuai rekomendasi PVMBG: hindari radius tertentu, siapkan tas siaga, kenali jalur evakuasi.",
    contoh: "Jangan beraktivitas di alur Kali Gendol dan Kali Woro.",
  },
];

const CEK = [
  "Jarak ke tiap gunung api, gempa, dan titik rawan longsor",
  "Apakah Anda di dalam kawasan rawan bencana (KRB)",
  "Langkah sesuai rekomendasi resmi PVMBG",
  "Bisa dibagikan ke grup keluarga lewat WhatsApp",
];

const FITUR = [
  {
    href: "/gempa",
    Ikon: Activity,
    tag: "Gempa · Tsunami",
    judul: "Gempa Bumi",
    tanya: "Apakah gempa tadi berbahaya?",
    isi: "Gempa terkini, intensitas yang dirasakan, dan potensi tsunami, dengan tanggapan Badan Geologi.",
    aksi: "Buka gempa bumi",
  },
  {
    href: "/gerakan-tanah",
    Ikon: IkonLongsor,
    tag: "Kejadian & zona",
    judul: "Gerakan Tanah",
    tanya: "Apakah kampung saya rawan longsor?",
    isi: "Tanggapan PVMBG atas kejadian longsor terbaru, dan zona kerentanan gerakan tanah di lokasi Anda.",
    aksi: "Buka gerakan tanah",
  },
  {
    href: "/panduan-siaga",
    Ikon: BookOpen,
    tag: "Bisa dibaca offline",
    judul: "Panduan Siaga",
    tanya: "Apa yang harus saya siapkan?",
    isi: "Langkah sebelum, saat, dan sesudah bencana. Daftar isi tas siaga, jalur evakuasi, dan nomor darurat.",
    aksi: "Buka panduan siaga",
  },
  {
    href: "/cek-kabar",
    Ikon: MessageSquareText,
    tag: "Tanpa AI · di HP Anda",
    judul: "Cek Kabar",
    tanya: "Benarkah pesan berantai ini?",
    isi: "Tempel pesan WhatsApp. Angka level dan magnitudo di dalamnya dicocokkan dengan data resmi PVMBG, apa adanya.",
    aksi: "Buka cek kabar",
  },
  {
    href: "/situasi",
    Ikon: ClipboardList,
    tag: "Untuk RT, desa, relawan",
    judul: "Ringkasan Situasi",
    tanya: "Bagaimana keadaan kabupaten kami hari ini?",
    isi: "Satu halaman status gunung api dan tanggapan gerakan tanah per kabupaten. Cetak atau salin ke grup WhatsApp.",
    aksi: "Buka ringkasan situasi",
  },
  {
    href: "/rumah",
    Ikon: House,
    tag: "Mengikuti level resmi",
    judul: "Siaga Rumah",
    tanya: "Apa yang perlu keluarga saya lakukan sekarang?",
    isi: "Pilih lokasi rumah sekali. Tab Rumah berubah sendiri mengikuti level PVMBG dan menunjukkan satu langkah berikutnya.",
    aksi: "Aktifkan siaga rumah",
  },
] as const;

/** Empat mode Siaga Rumah, 1:1 dengan level resmi PVMBG (Figma "Satu aplikasi, empat mode"). */
const EMPAT_MODE = [
  { level: "Level I · Normal", nama: "Bersiap", isi: "Zona rumah, kesiapan keluarga, dan latihan evakuasi.", warna: "var(--status-normal)" },
  { level: "Level II · Waspada", nama: "Periksa", isi: "Daftar periksa minggu ini, rekomendasi PVMBG, dan kabar di sekitar rumah.", warna: "var(--status-waspada)" },
  { level: "Level III · Siaga", nama: "Siap mengungsi", isi: "Titik kumpul dan arahnya, isi tas, dan pesan untuk keluarga.", warna: "var(--status-siaga)" },
  { level: "Level IV · Awas", nama: "Darurat", isi: "Layar gelap, tombol besar: ke titik kumpul, telepon, kabari keluarga.", warna: "var(--status-awas)" },
];

const SIAGA = [
  { Ikon: Backpack, judul: "Isi tas siaga", isi: "12 barang yang wajib ada, termasuk masker N95 untuk abu vulkanik", href: "/panduan-siaga#judul-tas" },
  { Ikon: Users, judul: "Rencana keluarga", isi: "Titik kumpul, siapa menjemput siapa, dan kontak darurat", href: "/panduan-siaga" },
  { Ikon: Navigation, judul: "Jalur evakuasi", isi: "Rute ke barak pengungsian terdekat dari desa Anda", href: "/panduan-siaga" },
  { Ikon: Phone, judul: "Nomor penting", isi: "112, BPBD setempat, pos pengamatan gunung api", href: "/panduan-siaga#judul-darurat" },
];

const ALUR = [
  {
    Ikon: Database,
    alis: "Sumber",
    judul: "MAGMA Indonesia · PVMBG",
    butir: ["Status & laporan gunung api", "Gempa bumi & tsunami", "Peringatan gerakan tanah"],
  },
  {
    Ikon: Shield,
    alis: "Server kami",
    judul: "Penghubung yang aman",
    butir: ["Kunci rahasia hanya di server", "Login API maksimal 1× per jam", "Cache 60 detik, bukan polling < 3 detik"],
    gelap: true,
  },
  {
    Ikon: Clock,
    alis: "Perangkat Anda",
    judul: "Ringan dan jujur soal waktu",
    butir: ["Tanpa kunci API di browser", "Halaman < 200 KB, jalan di HP lama", "Data basi diberi tanda jelas"],
  },
];

export default function Beranda() {
  return (
    <div data-penuh>
      {/* ---------- Hero ---------- */}
      {/* data-pil-melayang: header pil menumpang di atas hero gelap (lihat situs.module.css). */}
      <section className={css.hero} aria-labelledby="judul-beranda" data-pil-melayang>
        <div className={css.bingkai}>
          <JudulPerKata as="h1" id="judul-beranda" className={css.judulHero} aksen="sebelum" saatMuat>
            {"Tahu risiko di sekitar Anda, sebelum semuanya terlambat."}
          </JudulPerKata>
          <div className={css.heroIsi}>
            <div className={css.heroKiri}>
              <p className={css.lead}>
                Lentera Bumi membaca status gunung api, gempa bumi, dan gerakan tanah dari MAGMA Indonesia, lalu
                menjelaskan artinya untuk lokasi Anda dan langkah yang perlu diambil.
              </p>
              <BidangLokasi
                label="Mulai dari kecamatan Anda"
                bantuan="Pilih dari daftar kecamatan resmi, atau pakai GPS. Lokasi hanya dipakai untuk mencocokkan zona bahaya PVMBG, tidak disimpan."
                gelap
              />
              <div className={css.heroAksi}>
                <Link href="/cek-lokasi" className={css.tombolTerang}>
                  Cek risiko di lokasi saya <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link href="/rumah" className={css.tombolGarisTerang}>
                  <House size={18} aria-hidden="true" /> Aktifkan Siaga Rumah
                </Link>
              </div>
              <dl className={css.fakta}>
                <div>
                  <dt>level status gunung api</dt>
                  <dd>4</dd>
                </div>
                <div>
                  <dt>jenis bahaya geologi</dt>
                  <dd>3</dd>
                </div>
                <div>
                  <dt>sumber resmi: MAGMA</dt>
                  <dd>1</dd>
                </div>
              </dl>
            </div>
            <PetaPahlawan />
          </div>
        </div>
      </section>

      {/* ---------- Tiga pertanyaan ---------- */}
      <section className={css.bagian} aria-labelledby="judul-tiga">
        <div className={css.bingkai}>
          <div className={css.kepalaBagian}>
            <JudulPerKata id="judul-tiga" className={css.judulXL}>
              {"Tiga pertanyaan yang dijawab dalam sepuluh detik."}
            </JudulPerKata>
            <p className={css.lead} data-lebar="440">
              Situs resmi MAGMA dibuat untuk ahli. Kami memakai data yang sama, tapi menyusunnya dari sudut pandang warga
              yang sedang cemas dan butuh jawaban cepat.
            </p>
          </div>
          <ol className={css.tiga} data-kartu-grup>
            {PERTANYAAN.map((p) => (
              <li key={p.no}>
                <span className={css.nomorMiring} aria-hidden="true">
                  {p.no}
                </span>
                <h3 className={css.judulS}>{p.judul}</h3>
                <p>{p.isi}</p>
                <p className={css.contoh}>
                  <strong>Contoh:</strong> {p.contoh}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Satu aplikasi, empat mode (Siaga Rumah) ---------- */}
      <section className={css.bagian} aria-labelledby="judul-empat" data-jarak="112">
        <div className={css.bingkai}>
          <div className={css.kepalaBagian}>
            <JudulPerKata id="judul-empat" className={css.judulXL}>
              {"Satu aplikasi, empat mode."}
            </JudulPerKata>
            <p className={css.lead} data-lebar="440">
              Tab Rumah berubah sendiri saat PVMBG mengubah level gunung api di sekitar rumah Anda. Tidak ada skor atau
              ramalan buatan kami; mode selalu sama dengan level resmi.
            </p>
          </div>
          <ol className={css.empat} data-kartu-grup>
            {EMPAT_MODE.map((m) => (
              <li key={m.nama} style={{ "--warna": m.warna } as CSSProperties}>
                <span className={css.empatLevel}>{m.level}</span>
                <h3 className={css.judulS}>{m.nama}</h3>
                <p>{m.isi}</p>
              </li>
            ))}
          </ol>
          <Link href="/rumah" className={css.tombolPrimer}>
            <House size={18} aria-hidden="true" /> Aktifkan Siaga Rumah
          </Link>
        </div>
      </section>

      {/* ---------- Cek lokasi · pratinjau ---------- */}
      <section className={`${css.bagian} ${css.pasir}`} aria-labelledby="judul-cek">
        <div className={`${css.bingkai} ${css.cekTata}`}>
          <div className={css.cekKiri}>
            <JudulPerKata id="judul-cek" className={css.judulL}>
              {"Satu halaman, khusus untuk tempat Anda berdiri."}
            </JudulPerKata>
            <p className={css.lead}>
              Tidak perlu membaca peta ahli. Ketik nama desa, dan Lentera Bumi merangkum semua bahaya di sekitar Anda dalam
              satu layar.
            </p>
            <ul className={css.daftarCentang}>
              {CEK.map((c) => (
                <li key={c}>
                  <span aria-hidden="true">
                    <Check size={14} />
                  </span>
                  {c}
                </li>
              ))}
            </ul>
            <Link href="/cek-lokasi" className={css.tombolPrimer}>
              Coba dengan lokasi Anda <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>

          <figure className={css.kartuHasil} aria-label="Contoh hasil Cek lokasi, data ilustrasi">
            <div className={css.kartuHasilAtas}>
              <p className={css.kartuHasilLokasi}>
                <span className={css.mono}>
                  <MapPin size={16} aria-hidden="true" /> Cangkringan, Sleman · DI Yogyakarta
                </span>
                <span className={css.chipGaris}>Data ilustrasi</span>
              </p>
              <p className={css.judulM}>Anda di luar zona bahaya Merapi, tetapi tetap waspada.</p>
            </div>
            <ul className={css.kartuHasilBahaya}>
              <li>
                <span className={css.ikonKotak}>
                  <Mountain size={20} aria-hidden="true" />
                </span>
                <span className={css.kartuHasilTeks}>
                  <span className={css.mono}>Gunung api</span>
                  <span className={css.labelKuat}>Merapi · 9 km dari Anda</span>
                </span>
                <BadgeLevel level={{ angka: 3, label: "Siaga", teks: "Siaga" }} />
              </li>
              <li>
                <span className={css.ikonKotak}>
                  <Activity size={20} aria-hidden="true" />
                </span>
                <span className={css.kartuHasilTeks}>
                  <span className={css.mono}>Gempa bumi</span>
                  <span className={css.labelKuat}>2 gempa dirasakan dalam 7 hari</span>
                </span>
                <span className={css.pilSekunder}>M 3,1–4,6</span>
              </li>
              <li>
                <span className={css.ikonKotak}>
                  <IkonLongsor size={20} aria-hidden="true" />
                </span>
                <span className={css.kartuHasilTeks}>
                  <span className={css.mono}>Gerakan tanah</span>
                  <span className={css.labelKuat}>Potensi menengah di Kec. Cangkringan</span>
                </span>
                <span className={css.pilSekunder}>Menengah</span>
              </li>
            </ul>
            <div className={css.kartuHasilLangkah}>
              <p className={css.labelKuat}>Yang perlu Anda lakukan</p>
              <ol>
                <li>Jangan beraktivitas di alur Kali Gendol, Kuning, dan Woro.</li>
                <li>Siapkan tas siaga dan simpan nomor darurat 112.</li>
                <li>Ikuti arahan BPBD Sleman jika status berubah.</li>
              </ol>
            </div>
            <div className={css.kartuHasilKaki}>
              <p>Sumber: MAGMA Indonesia, PVMBG · 14:20 WIB · bukan peringatan resmi</p>
              <span className={css.bagikan}>
                <Share2 size={16} aria-hidden="true" /> Bagikan
              </span>
            </div>
          </figure>
        </div>
      </section>

      {/* ---------- Jelajahi fitur ---------- */}
      <section className={css.bagian} aria-labelledby="judul-fitur">
        <div className={css.bingkai}>
          <div className={css.kepalaBagian}>
            <JudulPerKata id="judul-fitur" className={css.judulXL}>
              {"Setiap menu menjawab satu pertanyaan."}
            </JudulPerKata>
            <p className={css.lead} data-lebar="420">
              Menu atas bukan sekadar daftar halaman. Masing-masing dibuat untuk satu kebutuhan warga, dengan data MAGMA yang
              sesuai.
            </p>
          </div>
          <div className={css.fiturAtas} data-kartu-grup>
            <Link href="/peta-risiko" className={css.kartuFitur} data-kartu-hover data-tinggi="besar">
              <KepalaFitur Ikon={IkonPeta} tag="4 lapisan data" />
              <PetaRingkas />
              <span className={css.pengisi} />
              <IsiFitur
                judul="Peta Risiko"
                tanya="Apa saja yang terjadi di Indonesia sekarang?"
                isi="Semua gunung api, gempa terbaru, dan wilayah rawan longsor di satu peta. Saring per jenis bahaya atau per provinsi."
                aksi="Buka peta risiko"
              />
            </Link>
            <Link href="/gunung-api" className={css.kartuFitur} data-kartu-hover data-tinggi="besar">
              <KepalaFitur Ikon={Mountain} tag="Status · VONA" />
              <DaftarAtasNormal />
              <span className={css.pengisi} />
              <IsiFitur
                judul="Gunung Api"
                tanya="Gunung mana yang sedang naik statusnya?"
                isi="Daftar gunung api dengan level resmi, riwayat perubahan, rekomendasi radius, dan laporan pengamatan harian."
                aksi="Buka gunung api"
              />
            </Link>
          </div>
          <div className={css.fiturBawah} data-kartu-grup>
            {FITUR.map((f) => (
              <Link key={f.href} href={f.href} className={css.kartuFitur} data-kartu-hover>
                <KepalaFitur Ikon={f.Ikon} tag={f.tag} />
                <span className={css.pengisi} />
                <IsiFitur judul={f.judul} tanya={f.tanya} isi={f.isi} aksi={f.aksi} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Kondisi terkini ---------- */}
      <section className={`${css.bagian} ${css.kartuLatar}`} aria-labelledby="judul-kondisi">
        <div className={css.bingkai}>
          <JudulPerKata id="judul-kondisi" className={css.judulXL}>
            {"Kondisi terkini"}
          </JudulPerKata>
          <KondisiTerkini />
        </div>
      </section>

      {/* ---------- Kabar & artikel ---------- */}
      <section className={`${css.bagian} ${css.pasir}`} aria-labelledby="judul-artikel" data-jarak="112">
        <div className={css.bingkai}>
          <KabarArtikel />
        </div>
      </section>

      {/* ---------- Panduan siaga ---------- */}
      <section className={`${css.bagian} ${css.cokelat}`} aria-labelledby="judul-siaga" data-jarak="120">
        <div className={`${css.bingkai} ${css.siagaTata}`}>
          <div className={css.siagaKiri}>
            <JudulPerKata id="judul-siaga" className={css.kutipan}>
              {"“Saat sirene berbunyi, tidak ada waktu untuk membaca. Siapkan semuanya sekarang.”"}
            </JudulPerKata>
            <Link href="/panduan-siaga" className={css.tombolTerang}>
              Buka panduan siaga <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <ul className={css.siagaDaftar}>
            {SIAGA.map(({ Ikon, judul, isi, href }) => (
              <li key={judul}>
                <Link href={href}>
                  <Ikon size={24} aria-hidden="true" />
                  <span>
                    <span className={css.judulS}>{judul}</span>
                    <span>{isi}</span>
                  </span>
                  <ArrowRight size={20} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Cara kerja data ---------- */}
      <section id="cara-kerja" className={css.bagian} aria-labelledby="judul-cara">
        <div className={css.bingkai}>
          <div className={css.kepalaBagian}>
            <JudulPerKata id="judul-cara" className={css.judulXL} data-lebar="760">
              {"Data resmi, tidak pernah ditafsir ulang."}
            </JudulPerKata>
            <p className={css.lead} data-lebar="420">
              Status gunung api dan peringatan lain ditampilkan persis seperti yang diterbitkan PVMBG. Kami hanya
              menerjemahkan bahasanya, bukan isinya.
            </p>
          </div>
          <ol className={css.alur} data-kartu-grup>
            {ALUR.map(({ Ikon, alis, judul, butir, gelap }) => (
              <li key={alis} className={css.alurKartu} data-gelap={gelap || undefined}>
                <span className={css.alurIkon}>
                  <Ikon size={22} aria-hidden="true" />
                </span>
                <span className={css.monoAksen}>{alis}</span>
                <h3 className={css.judulS}>{judul}</h3>
                <ul>
                  {butir.map((b) => (
                    <li key={b}>
                      <Check size={16} aria-hidden="true" />
                      {b}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Ajakan akhir ---------- */}
      <section className={`${css.bagian} ${css.pasir} ${css.ajakan}`} aria-labelledby="judul-ajakan" data-jarak="120">
        <JudulPerKata id="judul-ajakan" className={css.judulXL}>
          {"Mulai dari lokasi Anda."}
        </JudulPerKata>
        <p className={css.lead}>Gratis, tanpa daftar, tanpa aplikasi. Lokasi Anda tidak disimpan.</p>
        <div className={css.ajakanBaris}>
          <BidangLokasi label="Lokasi Anda" />
          <Link href="/cek-lokasi" className={css.tombolPrimer}>
            Cek risiko <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}

/**
 * Input/Lokasi versi beranda: pintu masuk ke halaman Cek lokasi, tempat pemilih kecamatan
 * dan GPS yang sebenarnya berada. Tidak ada koordinat yang dibawa lewat URL.
 */
function BidangLokasi({ label, bantuan, gelap = false }: { label: string; bantuan?: string; gelap?: boolean }) {
  return (
    <div className={css.bidang} data-gelap={gelap || undefined}>
      <span className={css.bidangLabel}>{label}</span>
      <Link href="/cek-lokasi" className={css.bidangKolom}>
        <Search size={20} aria-hidden="true" />
        <span className={css.bidangTeks}>Ketik nama kecamatan</span>
        <span className={css.bidangGps}>
          <Locate size={18} aria-hidden="true" /> Pakai GPS
        </span>
      </Link>
      {bantuan && <span className={css.bidangBantuan}>{bantuan}</span>}
    </div>
  );
}

function KepalaFitur({ Ikon, tag }: { Ikon: typeof IkonPeta | typeof IkonLongsor; tag: string }) {
  return (
    <span className={css.kepalaFitur}>
      <span className={css.ikonBulat}>
        <Ikon size={22} aria-hidden="true" />
      </span>
      <span className={css.mono}>{tag}</span>
    </span>
  );
}

function IsiFitur({ judul, tanya, isi, aksi }: { judul: string; tanya: string; isi: string; aksi: string }) {
  return (
    <>
      <h3 className={css.judulM}>{judul}</h3>
      <span className={css.tanya}>“{tanya}”</span>
      <span className={css.isiFitur}>{isi}</span>
      <span className={css.tautanPanah}>
        {aksi} <ArrowRight size={18} aria-hidden="true" />
      </span>
    </>
  );
}
