import { Phone } from "lucide-react";
import Link from "next/link";
import { Merek } from "./Merek";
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

/** Footer di semua halaman. */
export function KakiSitus() {
  return (
    <footer className={css.kaki}>
      <div className={css.kakiKolom}>
        <div className={css.kakiMerek}>
          <Merek gelap />
          <p>Menerjemahkan data resmi MAGMA Indonesia menjadi panduan yang bisa langsung dipahami warga.</p>
          <a href="tel:112" className={css.kakiDarurat}>
            <Phone size={18} aria-hidden="true" /> Darurat: 112 · ikuti arahan BPBD setempat
          </a>
        </div>
        {KOLOM.map((k) => (
          <nav key={k.judul} aria-label={k.judul} className={css.kakiDaftar}>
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
      {/* Tulisan merek raksasa (Figma 3.0 Kaki/Desktop). Dekoratif; nama situs sudah dibaca dari logo. */}
      <p className={css.kakiTulisan} aria-hidden="true">
        Lentera Bumi
      </p>
      <div className={css.kakiBawah}>
        <p>
          © 2026 Lentera Bumi · MAGMA API Hackathon 2026 · Data: MAGMA Indonesia, PVMBG · Peta dasar © kontributor
          OpenStreetMap · Foto: Wikimedia Commons (kredit di halaman <Link href="/tentang-data">Tentang data</Link>)
        </p>
        <p className={css.kakiPeringatan}>Bukan kanal peringatan resmi. Ikuti arahan BPBD dan petugas setempat.</p>
      </div>
    </footer>
  );
}
