import {
  Activity,
  ArrowRight,
  Backpack,
  BookOpen,
  Check,
  Locate,
  Map as IkonPeta,
  MapPin,
  Mountain,
  Navigation,
  Phone,
  Search,
  Server,
  ShieldCheck,
  Smartphone,
  Users,
} from "lucide-react";
import Link from "next/link";
import { IkonLongsor } from "@/komponen/IkonLongsor";
import { ARTIKEL, tanggal } from "./artikel/konten";
import { Sampul } from "./artikel/Sampul";
import { DaftarAtasNormal, PetaRingkas } from "./beranda/DaftarAtasNormal";
import { KondisiTerkini } from "./beranda/KondisiTerkini";
import { PetaPahlawan } from "./beranda/PetaPahlawan";
import css from "./beranda/beranda.module.css";

const PERTANYAAN = [
  {
    no: "i.",
    judul: "Apa yang sedang terjadi?",
    isi: "Status gunung api, gempa terbaru, dan tanggapan gerakan tanah dari PVMBG, ditulis ulang dengan kalimat sehari-hari.",
    contoh: "“Merapi Level III Siaga” menjadi “Gunung sedang aktif, erupsi bisa terjadi. Jauhi radius yang ditetapkan.”",
  },
  {
    no: "ii.",
    judul: "Seberapa dekat dengan saya?",
    isi: "Pilih kecamatan atau pakai GPS. Jarak ke gunung dan gempa dihitung di perangkat Anda, lokasi tidak disimpan.",
    contoh: "Jarak ke gunung api terdekat, gempa terakhir di sekitar, dan zona kerentanan gerakan tanah.",
  },
  {
    no: "iii.",
    judul: "Apa yang harus saya lakukan?",
    isi: "Rekomendasi resmi PVMBG ditampilkan apa adanya, dilengkapi langkah sebelum, saat, dan sesudah bencana.",
    contoh: "Isi tas siaga, titik kumpul keluarga, dan nomor darurat yang bisa dibuka tanpa sinyal.",
  },
];

const CEK = [
  "Gunung api terdekat dan level resminya",
  "Gempa terakhir di sekitar lokasi",
  "Zona kerentanan gerakan tanah",
  "Langkah yang perlu dilakukan sekarang",
];

const FITUR = [
  { href: "/gempa", Ikon: Activity, tag: "BMKG · PVMBG", judul: "Gempa Bumi", tanya: "Tadi itu gempa di mana?", isi: "Kajian gempa dari PVMBG: lokasi, kedalaman, potensi tsunami, dan rekomendasinya.", aksi: "Buka Gempa Bumi" },
  { href: "/gerakan-tanah", Ikon: IkonLongsor, tag: "Tanggapan", judul: "Gerakan Tanah", tanya: "Apakah lereng di dekat saya rawan?", isi: "Tanggapan kejadian gerakan tanah dan zona kerentanan per kabupaten.", aksi: "Buka Gerakan Tanah" },
  { href: "/panduan-siaga", Ikon: BookOpen, tag: "Bisa luring", judul: "Panduan Siaga", tanya: "Apa yang saya siapkan hari ini?", isi: "Langkah sebelum, saat, dan sesudah bencana, isi tas siaga, dan nomor darurat.", aksi: "Buka Panduan Siaga" },
] as const;

const SIAGA = [
  { Ikon: Backpack, judul: "Isi tas siaga", isi: "Dokumen, obat, air, senter, masker. Centang satu per satu.", href: "/panduan-siaga#judul-tas" },
  { Ikon: Users, judul: "Rencana keluarga", isi: "Titik temu dan satu kontak di luar kota, disepakati sebelum bencana.", href: "/artikel" },
  { Ikon: Navigation, judul: "Jalur evakuasi", isi: "Ikuti jalur dan titik kumpul dari BPBD setempat.", href: "/panduan-siaga" },
  { Ikon: Phone, judul: "Nomor penting", isi: "112, BPBD, PMI, dan rumah sakit terdekat.", href: "/panduan-siaga#judul-darurat" },
];

export default function Beranda() {
  const [utama, ...lain] = ARTIKEL;
  return (
    <div data-penuh>
      {/* ---------- Hero ---------- */}
      <section className={css.hero} aria-labelledby="judul-beranda">
        <div className={css.bingkai}>
          <h1 id="judul-beranda" className={css.judulHero}>
            Tahu risiko di sekitar Anda, <em>sebelum</em> semuanya terlambat.
          </h1>
          <div className={css.heroTata}>
            <div className={css.heroKiri}>
              <p className={css.lead}>
                Lentera Bumi menerjemahkan data resmi MAGMA Indonesia menjadi panduan yang langsung dipahami: apa yang
                terjadi, seberapa dekat, dan apa yang harus dilakukan.
              </p>
              <BidangLokasi label="Mulai dari kecamatan Anda" gelap />
              <p className={css.bantuan}>Lokasi hanya dipakai di perangkat Anda dan tidak disimpan.</p>
              <Link href="/cek-lokasi" className={css.tombolTerang}>
                Cek risiko di lokasi saya <ArrowRight size={18} aria-hidden="true" />
              </Link>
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
            <h2 id="judul-tiga" className={css.judulXL}>
              Tiga pertanyaan yang dijawab setiap halaman.
            </h2>
            <p className={css.lead}>
              Data kebencanaan biasanya ditulis untuk ahli. Kami menyusunnya ulang mengikuti urutan pertanyaan warga.
            </p>
          </div>
          <ol className={css.tiga}>
            {PERTANYAAN.map((p) => (
              <li key={p.no}>
                <span className={css.nomorMiring} aria-hidden="true">
                  {p.no}
                </span>
                <h3 className={css.judulS}>{p.judul}</h3>
                <p>{p.isi}</p>
                <p className={css.contoh}>
                  <span className={css.mono}>Contoh:</span> {p.contoh}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Cek lokasi · pratinjau ---------- */}
      <section className={`${css.bagian} ${css.pasir}`} aria-labelledby="judul-cek">
        <div className={`${css.bingkai} ${css.cekTata}`}>
          <div className={css.cekKiri}>
            <h2 id="judul-cek" className={css.judulL}>
              Satu halaman, khusus untuk tempat Anda berdiri.
            </h2>
            <p>Pilih kecamatan atau pakai GPS. Lentera Bumi mengumpulkan semua yang relevan dengan lokasi itu.</p>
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
          <figure className={css.pratinjau}>
            <figcaption className={css.mono}>
              <MapPin size={14} aria-hidden="true" /> Contoh tampilan · bukan data lokasi nyata
            </figcaption>
            <p className={css.judulM}>Di kecamatan Anda, ini yang perlu diketahui hari ini.</p>
            <ul className={css.pratinjauBaris}>
              <li>
                <span className={css.ikonKotak}>
                  <Mountain size={20} aria-hidden="true" />
                </span>
                <span>
                  <span className={css.mono}>Gunung api terdekat</span>
                  <strong>Nama, jarak, dan level resmi PVMBG</strong>
                </span>
              </li>
              <li>
                <span className={css.ikonKotak}>
                  <Activity size={20} aria-hidden="true" />
                </span>
                <span>
                  <span className={css.mono}>Gempa terakhir di sekitar</span>
                  <strong>Magnitudo, jarak, dan potensi tsunami</strong>
                </span>
              </li>
              <li>
                <span className={css.ikonKotak}>
                  <IkonLongsor size={20} aria-hidden="true" />
                </span>
                <span>
                  <span className={css.mono}>Gerakan tanah</span>
                  <strong>Zona kerentanan dan tanggapan terakhir</strong>
                </span>
              </li>
            </ul>
            <div className={css.pratinjauLangkah}>
              <p className={css.labelKuat}>Yang perlu Anda lakukan</p>
              <ol>
                <li>Rekomendasi resmi PVMBG untuk wilayah ini</li>
                <li>Langkah siaga sesuai bahaya terdekat</li>
                <li>Nomor darurat dan BPBD setempat</li>
              </ol>
            </div>
            <p className={css.pratinjauKaki}>Sumber: MAGMA Indonesia, PVMBG</p>
          </figure>
        </div>
      </section>

      {/* ---------- Jelajahi fitur ---------- */}
      <section className={css.bagian} aria-labelledby="judul-fitur">
        <div className={css.bingkai}>
          <div className={css.kepalaBagian}>
            <h2 id="judul-fitur" className={css.judulXL}>
              Setiap menu menjawab satu pertanyaan.
            </h2>
            <p className={css.lead}>Mulai dari peta untuk gambaran besar, atau langsung ke jenis bahaya yang Anda cari.</p>
          </div>
          <div className={css.fiturAtas}>
            <Link href="/peta-risiko" className={`${css.kartuFitur} ${css.kartuFiturPeta}`}>
              <KepalaFitur Ikon={IkonPeta} tag="Gunung api · gempa · gerakan tanah" />
              <PetaRingkas />
              <h3 className={css.judulM}>Peta Risiko</h3>
              <p className={css.tanya}>“Bahaya apa saja di sekitar saya?”</p>
              <p>Semua bahaya geologi dalam satu peta. Nyalakan lapisan yang Anda perlukan.</p>
              <span className={css.tautanPanah}>
                Buka Peta Risiko <ArrowRight size={18} aria-hidden="true" />
              </span>
            </Link>
            <Link href="/gunung-api" className={css.kartuFitur}>
              <KepalaFitur Ikon={Mountain} tag="Status · VONA" />
              <DaftarAtasNormal />
              <h3 className={css.judulM}>Gunung Api</h3>
              <p className={css.tanya}>“Gunung mana yang sedang aktif?”</p>
              <p>Level, radius bahaya, dan rekomendasi resmi untuk setiap gunung api.</p>
              <span className={css.tautanPanah}>
                Buka Gunung Api <ArrowRight size={18} aria-hidden="true" />
              </span>
            </Link>
          </div>
          <div className={css.fiturBawah}>
            {FITUR.map((f) => (
              <Link key={f.href} href={f.href} className={css.kartuFitur}>
                <KepalaFitur Ikon={f.Ikon} tag={f.tag} />
                <h3 className={css.judulM}>{f.judul}</h3>
                <p className={css.tanya}>“{f.tanya}”</p>
                <p>{f.isi}</p>
                <span className={css.tautanPanah}>
                  {f.aksi} <ArrowRight size={18} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Kondisi terkini ---------- */}
      <section className={`${css.bagian} ${css.kartuLatar}`} aria-labelledby="judul-kondisi">
        <div className={css.bingkai}>
          <h2 id="judul-kondisi" className={css.judulXL}>
            Kondisi terkini
          </h2>
          <KondisiTerkini />
        </div>
      </section>

      {/* ---------- Kabar & artikel ---------- */}
      <section className={`${css.bagian} ${css.pasir}`} aria-labelledby="judul-artikel">
        <div className={css.bingkai}>
          <div className={css.kepalaBagian}>
            <h2 id="judul-artikel" className={css.judulXL}>
              Bacaan singkat, dan <em>cara menghadapinya</em>.
            </h2>
            <p>Ditulis Tim Lentera Bumi dari panduan resmi BNPB, PVMBG, dan BMKG, dengan tautan ke sumber aslinya.</p>
          </div>
          <div className={css.artikelTata}>
            {utama && (
              <Link href={`/artikel/${utama.slug}`} className={css.artikelUtama}>
                <Sampul bahaya={utama.bahaya} nada={2} besar />
                <span className={css.artikelIsi}>
                  <span className={css.monoAksen}>
                    {utama.kategori} · {utama.menit} menit baca
                  </span>
                  <span className={css.judulM}>{utama.judul}</span>
                  <span className={css.kecil}>{utama.ringkas}</span>
                  <span className={css.mono}>
                    {tanggal(utama.terbit)} · Ditinjau dari {utama.ditinjauDari}
                  </span>
                </span>
              </Link>
            )}
            <div className={css.artikelDaftar}>
              <p className={css.mono}>Terbaru</p>
              <ul>
                {lain.map((a, i) => (
                  <li key={a.slug}>
                    <Link href={`/artikel/${a.slug}`} className={css.barisArtikel}>
                      <span className={css.sampulKecil}>
                        <Sampul bahaya={a.bahaya} nada={i + 1} />
                      </span>
                      <span className={css.artikelIsiKecil}>
                        <span className={css.monoAksen}>{a.kategori}</span>
                        <span className={css.labelKuat}>{a.judul}</span>
                        <span className={css.mono}>
                          {tanggal(a.terbit)} · Tim Lentera Bumi
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/artikel" className={css.tautanPanah}>
                Semua artikel <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Panduan siaga ---------- */}
      <section className={`${css.bagian} ${css.cokelat}`} aria-labelledby="judul-siaga">
        <div className={`${css.bingkai} ${css.siagaTata}`}>
          <div className={css.siagaKiri}>
            <h2 id="judul-siaga" className={css.kutipan}>
              “Saat sirene berbunyi, tidak ada waktu untuk membaca. Siapkan semuanya sekarang.”
            </h2>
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
                  <ArrowRight size={18} aria-hidden="true" className={css.siagaPanah} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Cara kerja data ---------- */}
      <section className={css.bagian} aria-labelledby="judul-cara">
        <div className={css.bingkai}>
          <div className={css.kepalaBagian}>
            <h2 id="judul-cara" className={css.judulXL}>
              Data resmi, tidak pernah ditafsir ulang.
            </h2>
            <p className={css.lead}>
              Level, rekomendasi, dan angka tampil persis seperti dari PVMBG. Yang kami ubah hanya cara penyampaiannya.
            </p>
          </div>
          <ol className={css.alur}>
            <li className={css.alurKartu}>
              <span className={css.mono}>01 · Sumber</span>
              <ShieldCheck size={28} aria-hidden="true" />
              <h3 className={css.judulS}>MAGMA Indonesia · PVMBG</h3>
              <p>Status gunung api, kajian gempa, dan tanggapan gerakan tanah dari Badan Geologi.</p>
            </li>
            <li className={`${css.alurKartu} ${css.alurGelap}`}>
              <span className={css.mono}>02 · Server kami</span>
              <Server size={28} aria-hidden="true" />
              <h3 className={css.judulS}>Penghubung yang aman</h3>
              <ul>
                <li>Kunci rahasia hanya di server</li>
                <li>Login API maksimal 1× per jam</li>
                <li>Cache 60 detik, bukan polling cepat</li>
              </ul>
            </li>
            <li className={css.alurKartu}>
              <span className={css.mono}>03 · Perangkat Anda</span>
              <Smartphone size={28} aria-hidden="true" />
              <h3 className={css.judulS}>Ringan dan jujur soal waktu</h3>
              <p>Setiap data menampilkan waktu pembaruan. Bila sumber belum diperbarui, kami katakan terus terang.</p>
            </li>
          </ol>
          <Link href="/tentang-data" className={css.tautanPanah}>
            Selengkapnya tentang data <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* ---------- Ajakan akhir ---------- */}
      <section className={`${css.bagian} ${css.pasir} ${css.ajakan}`} aria-labelledby="judul-ajakan">
        <h2 id="judul-ajakan" className={css.judulXL}>
          Mulai dari lokasi Anda.
        </h2>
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
function BidangLokasi({ label, gelap = false }: { label: string; gelap?: boolean }) {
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
