import { Code, Phone, Plus, Rss } from "lucide-react";
import Link from "next/link";
import css from "./situs.module.css";

const KOLOM = [
  {
    judul: "Jelajahi",
    tautan: [
      ["Peta Risiko", "/peta-risiko"],
      ["Gunung Api", "/gunung-api"],
      ["Gempa Bumi", "/gempa"],
      ["Gerakan Tanah", "/gerakan-tanah"],
      ["Kabar & artikel", "/artikel"],
    ],
  },
  {
    judul: "Bantuan",
    tautan: [
      ["Siaga Rumah", "/rumah"],
      ["Cek lokasi saya", "/cek-lokasi"],
      ["Cek kabar berantai", "/cek-kabar"],
      ["Ringkasan situasi wilayah", "/situasi"],
      ["Panduan siaga", "/panduan-siaga"],
      ["Tas siaga bencana", "/panduan-siaga#judul-tas"],
      ["Nomor darurat 112", "/panduan-siaga#judul-darurat"],
    ],
  },
  {
    judul: "Tentang",
    tautan: [
      ["Tentang data", "/tentang-data"],
      ["Cara kerja", "/#cara-kerja"],
      ["Umpan kabar (Atom)", "/api/feed/kabar.xml"],
      ["Kode sumber", "https://github.com/Kaizaki-NZ/Lentera-Bumi-FE"],
    ],
  },
] as const;

/** Footer di semua halaman (desain Stitch 4.0): latar gelap dengan foto gunung dipudarkan, kolom tautan,
 * tulisan merek lebar, dan baris darurat. Semua tautan lama tetap ada. */
export function KakiSitus() {
  return (
    <footer className={css.kaki}>
      <div className={css.kakiKolom}>
        <div className={css.kakiMerek}>
          <p>Menerjemahkan data resmi MAGMA Indonesia menjadi panduan yang bisa langsung dipahami warga.</p>
          <div className={css.kakiAksi}>
            <Link href="/panduan-siaga" className={css.kakiTombol}>
              Panduan siaga <Plus size={14} aria-hidden="true" />
            </Link>
            <a href="tel:112" className={css.kakiDarurat}>
              <Phone size={14} aria-hidden="true" /> Darurat: 112
            </a>
          </div>
        </div>
        {KOLOM.map((k) => (
          <nav key={k.judul} aria-label={k.judul} className={css.kakiDaftar} data-kolom={k.judul}>
            <h2 className={css.kakiJudul}>{k.judul}</h2>
            <ul>
              {k.tautan.map(([label, href]) => (
                <li key={href}>
                  {href.startsWith("http") || href.startsWith("/api/") ? (
                    <a href={href} rel="noopener noreferrer">
                      {label}
                    </a>
                  ) : (
                    <Link href={href}>{label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className={css.kakiTulisan} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- gambar kecil statis */}
        <img src="/gambar/merek-lentera-terang.svg" alt="" width={56} height={56} />
        Lentera Bumi
      </p>
      <div className={css.kakiBawah}>
        <div className={css.kakiBaris}>
          <p className={css.kakiTautanBawah}>
            <Link href="/tentang-data">Tentang data</Link>
            <a href="https://github.com/Kaizaki-NZ/Lentera-Bumi-FE" rel="noopener noreferrer">
              Kode sumber
            </a>
          </p>
          <p className={css.kakiTengah}>Darurat: 112 · ikuti arahan BPBD setempat</p>
          <p className={css.kakiIkon}>
            <a href="/api/feed/kabar.xml" aria-label="Umpan kabar (Atom)">
              <Rss size={14} aria-hidden="true" />
            </a>
            <a href="https://github.com/Kaizaki-NZ/Lentera-Bumi-FE" rel="noopener noreferrer" aria-label="Kode sumber">
              <Code size={14} aria-hidden="true" />
            </a>
          </p>
        </div>
        <p className={css.kakiSumber}>
          © 2026 Lentera Bumi · MAGMA API Hackathon 2026 · Data: MAGMA Indonesia, PVMBG · Peta dasar © kontributor
          OpenStreetMap · Foto: Wikimedia Commons (<Link href="/tentang-data">Tentang data</Link>)
        </p>
        <p className={css.kakiPeringatan}>Bukan kanal peringatan resmi. Ikuti arahan BPBD setempat.</p>
      </div>
    </footer>
  );
}
