import { ExternalLink, Phone } from "lucide-react";
import css from "./KartuHubungi.module.css";

/** Nomor darurat dan tautan pencarian BPBD. Kontak BPBD bukan data MAGMA, jadi tidak ditulis langsung. */
export function KartuHubungi({ kabupaten }: { kabupaten?: string }) {
  const cari = kabupaten
    ? `https://www.google.com/search?q=${encodeURIComponent(`kontak BPBD ${kabupaten}`)}`
    : null;
  return (
    <section className={css.kartu} aria-labelledby="judul-hubungi">
      <h2 id="judul-hubungi" className={css.judul}>
        <Phone size={20} aria-hidden="true" /> Hubungi
      </h2>
      <a className={css.nomor} href="tel:112">
        112
      </a>
      <p className={css.ket}>Darurat nasional, bisa ditelepon tanpa pulsa.</p>
      {cari && (
        <a className={css.tautan} href={cari} target="_blank" rel="noopener noreferrer">
          Cari kontak BPBD {kabupaten}
          <ExternalLink size={14} aria-hidden="true" />
          <span className="sr-only">(membuka tab baru)</span>
        </a>
      )}
    </section>
  );
}
