import { Activity, ArrowRight, Clock, Database, Mountain } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { IkonLongsor } from "@/komponen/IkonLongsor";
import { StatistikLaporan } from "./StatistikLaporan";
import css from "./tentang-data.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";
import { Selengkapnya } from "@/komponen/Selengkapnya";

export const metadata: Metadata = {
  title: "Tentang data",
  description:
    "Dari mana data Lentera Bumi berasal, seberapa sering diperbarui, bagaimana sampai ke perangkat Anda, dan batasannya.",
};

/*
 * Angka di halaman ini harus sama dengan docs/PRD.md Lampiran A (masa cache dan jadwal)
 * dan docs/KONTRAK-API.md §5 (ambang "Data lama"). Ubah ketiganya bersamaan.
 */

const JENIS = [
  {
    judul: "Gunung api",
    Ikon: Mountain,
    isi: "Level aktivitas, rekomendasi PVMBG, laporan pengamatan, VEN, dan VONA.",
    segar:
      "Level diperiksa server kami tiap 3 menit; laporan pengamatan terbit per periode 6 jam.",
  },
  {
    judul: "Gempa bumi",
    Ikon: Activity,
    isi: "Magnitudo, lokasi, kedalaman, intensitas MMI, dan tanggapan Badan Geologi.",
    segar:
      "Gempa terbaru diperiksa tiap 2 menit; daftar kajian disimpan paling lama 5 menit.",
  },
  {
    judul: "Gerakan tanah",
    Ikon: IkonLongsor,
    isi: "Tanggapan kejadian dan zona kerentanan di titik lokasi Anda.",
    segar:
      "Daftar tanggapan disimpan paling lama 10 menit; zona dibaca langsung saat Anda cek.",
  },
] as const;

const ALUR = [
  { judul: "MAGMA Indonesia", isi: "API resmi PVMBG, Badan Geologi." },
  {
    judul: "Server Lentera Bumi",
    isi: "Satu-satunya yang memanggil API. Token disimpan di server, hasilnya disimpan sementara (cache).",
  },
  {
    judul: "Perangkat Anda",
    isi: "Hanya menerima data jadi. Tidak pernah memegang kunci API.",
  },
] as const;

const SUMBER = [
  {
    data: "Level gunung api",
    endpoint: "volcano/list/status-date",
    jadwal: "Tiap 3 menit",
    lama: "15 menit",
  },
  {
    data: "Detail gunung api, VEN, VONA",
    endpoint: "volcano/var, ven, vona",
    jadwal: "5–15 menit",
    lama: "1 jam",
  },
  {
    data: "Gambar helicorder",
    endpoint: "volcano/helicorder",
    jadwal: "3 menit",
    lama: "3 menit",
  },
  {
    data: "Gempa terbaru",
    endpoint: "earthquake-tsunami/latest",
    jadwal: "Tiap 2 menit",
    lama: "15 menit",
  },
  {
    data: "Daftar gempa",
    endpoint: "earthquake-tsunami",
    jadwal: "5 menit",
    lama: "1 jam",
  },
  {
    data: "Gerakan tanah",
    endpoint: "ground-movement",
    jadwal: "10 menit",
    lama: "6 jam",
  },
  {
    data: "Bahaya di titik Anda",
    endpoint: "geohazard/my-location",
    jadwal: "Tiap pengecekan",
    lama: "—",
  },
  {
    data: "Provinsi, kabupaten, kecamatan",
    endpoint: "area",
    jadwal: "24 jam",
    lama: "Tidak pernah",
  },
] as const;

const JANJI = [
  "Selalu menampilkan sumber, waktu pembaruan, dan label “Data lama” bila data belum segar.",
  "Teks rekomendasi resmi tidak diubah; penjelasan kami ditandai terpisah.",
  "Status tidak hanya ditunjukkan dengan warna, selalu ada angka level dan teksnya.",
  "Ringan untuk ponsel murah dan sinyal lemah. Saat offline, data terakhir tetap tampil berlabel “Data lama”.",
  "Bila koneksi ke API MAGMA terbatas, aplikasi tetap berjalan dengan arsip data resmi terakhir dari server kami, berlabel “Data lama · Arsip snapshot” beserta waktu aslinya. Arsip ini bukan kondisi terkini.",
] as const;

const BATASAN = [
  "Lentera Bumi bukan kanal peringatan resmi PVMBG. Untuk evakuasi, ikuti BPBD dan petugas setempat.",
  "Bisa ada jeda beberapa menit antara pembaruan di MAGMA dan tampilan di sini karena cache.",
  "Zona kerentanan gerakan tanah adalah potensi jangka panjang, bukan ramalan kejadian.",
  "Zona di titik tepat hanya tersedia lewat GPS. Bila memilih kecamatan, hasilnya berlaku untuk tingkat kabupaten.",
  "Koordinat GPS Anda tidak disimpan di perangkat. Untuk notifikasi, server hanya menyimpan titik yang dibulatkan ± 5 km, dan langganan dihapus setelah 90 hari.",
  "Siaga Rumah menyimpan di HP ini saja: wilayah, zona, jarak ke puncak yang dibulatkan ke 1 km, arah, dan titik kumpul pilihan. Koordinat tepat rumah tidak disimpan.",
  "Titik kumpul berasal dari kontributor OpenStreetMap, bukan BPBD. Arahnya garis lurus, bukan rute; ikuti jalur evakuasi resmi.",
  "Peringatan cuaca dan gempa terkini dari BMKG tampil terpisah dengan atribusi BMKG, dan tidak pernah mengubah mode Siaga Rumah.",
  "Cek Kabar mencocokkan pesan di HP Anda tanpa AI. Hasilnya hanya sama, berbeda, atau belum ada di data resmi; bukan cap benar atau hoaks.",
] as const;

export default function HalamanTentangData() {
  return (
    <div className={css.halaman} data-penuh>
      <header className={css.kepala}>
        <nav aria-label="Lokasi halaman" className={css.remah}>
          <Link href="/">Beranda</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Tentang data</span>
        </nav>
        {/* Tanda hubung tak terputus: "angka-angka" tidak dipotong di ujung baris. */}
        <JudulPerKata as="h1" saatMuat className={css.judul}>
          {"Dari mana angka\u2011angka ini berasal?"}
        </JudulPerKata>
        <p className={css.lead}>Data resmi PVMBG, dalam bahasa sehari-hari.</p>
        <Selengkapnya>
          <p>
            Lentera Bumi tidak membuat data sendiri. Kami menerjemahkan data resmi MAGMA Indonesia milik PVMBG, lalu
            menunjukkan sumber dan waktunya di setiap halaman.
          </p>
        </Selengkapnya>
      </header>

      <section aria-labelledby="judul-jenis">
        <JudulPerKata id="judul-jenis" className="sr-only">
          {"Data yang ditampilkan"}
        </JudulPerKata>
        <ul className={css.jenis} data-kartu-grup>
          {JENIS.map(({ judul, Ikon, isi, segar }) => (
            <li key={judul} className={css.jenisItem}>
              <Ikon size={22} aria-hidden="true" />
              <h3 className={css.jenisJudul}>{judul}</h3>
              <p className={css.jenisIsi}>{isi}</p>
              <p className={css.segar}>
                <Clock size={14} aria-hidden="true" />
                {segar}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className={css.pita} aria-labelledby="judul-alur">
        <JudulPerKata id="judul-alur" className={css.judulBagian}>
          {"Bagaimana data sampai ke Anda"}
        </JudulPerKata>
        <ol className={css.alur} data-kartu-grup>
          {ALUR.map((a, i) => (
            <li
              key={a.judul}
              className={i === 1 ? css.alurGelap : css.alurItem}
            >
              <span className={css.nomor}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className={css.alurJudul}>{a.judul}</h3>
              <p className={css.alurIsi}>{a.isi}</p>
              {i < ALUR.length - 1 && (
                <ArrowRight
                  className={css.panah}
                  size={18}
                  aria-hidden="true"
                />
              )}
            </li>
          ))}
        </ol>
      </section>

      <StatistikLaporan />

      <section aria-labelledby="judul-sumber" className={css.bagian}>
        <div className={css.bagianKepala}>
          <JudulPerKata id="judul-sumber" className={css.judulBagian}>
            {"Sumber dan kesegaran"}
          </JudulPerKata>
          <p className={css.ket}>
            Semua data diambil dari API MAGMA Indonesia v2. Kolom terakhir:
            setelah selama itu tanpa pembaruan, data diberi label &ldquo;Data
            lama&rdquo;.
          </p>
        </div>
        <div className={css.tabelWadah}>
          <table className={css.tabel}>
            <thead>
              <tr>
                <th scope="col">Data</th>
                <th scope="col">Endpoint MAGMA</th>
                <th scope="col">Diambil ulang</th>
                <th scope="col">&ldquo;Data lama&rdquo; setelah</th>
              </tr>
            </thead>
            <tbody>
              {SUMBER.map((s) => (
                <tr key={s.data}>
                  <th scope="row">{s.data}</th>
                  <td>
                    <code>{s.endpoint}</code>
                  </td>
                  <td>{s.jadwal}</td>
                  <td>{s.lama}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className={css.duaDaftar}>
        <section aria-labelledby="judul-janji">
          <JudulPerKata id="judul-janji" className={css.judulDaftar}>
            {"Yang kami janjikan"}
          </JudulPerKata>
          <ul className={css.daftar}>
            {JANJI.map((j) => (
              <li key={j}>{j}</li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="judul-batasan">
          <JudulPerKata id="judul-batasan" className={css.judulDaftar}>
            {"Yang perlu Anda ketahui"}
          </JudulPerKata>
          <ul className={css.daftar}>
            {BATASAN.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </section>
      </div>

      <p className={css.atribusi}>
        <Database size={18} aria-hidden="true" />
        <span>
          Sumber data: MAGMA Indonesia, PVMBG, Badan Geologi, Kementerian ESDM.
          Titik kumpul: © kontributor OpenStreetMap (ODbL). Nomor BPBD: direktori
          situs resmi pemerintah daerah (.go.id) dan BNPB. Cuaca dan gempa
          terkini: BMKG. Lentera Bumi bukan kanal peringatan resmi PVMBG.
        </span>
      </p>
      <p className={css.ket}>
        Foto latar Beranda:{" "}
        <a href="https://commons.wikimedia.org/w/index.php?curid=32208030" rel="noopener noreferrer">
          “Mount Merapi in 2014”
        </a>{" "}
        oleh Crisco 1492,{" "}
        <a href="https://creativecommons.org/licenses/by-sa/3.0/" rel="noopener noreferrer">
          CC BY-SA 3.0
        </a>
        , lewat Wikimedia Commons. Foto hanya diperkecil; lapisan warna ditambahkan di halaman.
      </p>
      <p className={css.ket}>
        Foto sampul artikel (ilustrasi, lewat Wikimedia Commons):{" "}
        <a href="https://commons.wikimedia.org/w/index.php?curid=76003897" rel="noopener noreferrer">
          “Mount Sinabung from Jalan Lau Kawar 02”
        </a>{" "}
        oleh Christian Advs Sltg, CC BY-SA 4.0;{" "}
        <a
          href="https://commons.wikimedia.org/wiki/File:Bromo_and_Semeru_volcanoes,_Java,_Indonesia,_20220820_0755_9546.jpg"
          rel="noopener noreferrer"
        >
          “Bromo and Semeru volcanoes, Java, Indonesia”
        </a>{" "}
        oleh Jakub Hałun, CC BY-SA 4.0. Keduanya hanya dipotong dan diperkecil.
      </p>
      <p className={css.ket}>
        Peta Indonesia di Beranda: relief medan dan garis pantai{" "}
        <a href="https://www.naturalearthdata.com" rel="noopener noreferrer">
          Natural Earth
        </a>{" "}
        1:10m (domain publik), diwarnai ulang. Titik gunung api dari koordinat MAGMA Indonesia.
      </p>
      <p className={css.ket}>
        Peta dasar opsional di Peta Risiko (seluruhnya data terbuka): mode Topografi oleh{" "}
        <a href="https://opentopomap.org" rel="noopener noreferrer">
          OpenTopoMap
        </a>{" "}
        (CC-BY-SA 3.0, data © kontributor OpenStreetMap &amp; SRTM); mode Satelit memakai{" "}
        <a href="https://s2maps.eu" rel="noopener noreferrer">
          Sentinel-2 Cloudless
        </a>{" "}
        oleh EOX IT Services GmbH (data Copernicus Sentinel, CC BY 4.0) dengan label © kontributor OpenStreetMap.
      </p>
      <p className={css.ket}>
        Kabar status gunung api juga tersedia sebagai{" "}
        <a href="/api/feed/kabar.xml" type="application/atom+xml">
          umpan Atom
        </a>{" "}
        untuk pembaca RSS, situs desa, atau sistem informasi BPBD.
      </p>
    </div>
  );
}
