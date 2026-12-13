import { Activity, BookOpen, Mountain, ShieldCheck } from "lucide-react";
import { IkonLongsor } from "@/komponen/IkonLongsor";
import { FotoSampul } from "./FotoSampul";
import type { BahayaArtikel } from "./konten";
import css from "./artikel.module.css";

const IKON = { gunung: Mountain, gempa: Activity, longsor: IkonLongsor, umum: ShieldCheck } as const;

/**
 * Foto sampul artikel panduan (Figma 3.0 · 10 Kabar & Artikel), dari Wikimedia Commons; kredit dan lisensinya di
 * halaman Tentang data dan docs/ATRIBUSI-DAN-LISENSI.md. Hanya artikel panduan yang diberi foto ilustrasi.
 * Kabar resmi PVMBG sengaja tanpa foto: foto gunung lain di kabar suatu gunung akan menyesatkan.
 */
const FOTO_ARTIKEL: Record<string, string> = {
  "hujan-abu-turun": "/gambar/sampul-sinabung.jpg",
  "arti-level-gunung-api": "/gambar/sampul-bromo.jpg",
};

/**
 * Sampul kartu dan halaman baca. `kunci` (slug artikel) memilih foto; tanpa foto, sampul tampil sebagai blok
 * gelap dengan ikon jenis bahaya. `gambar` adalah foto resmi PVMBG dari kejadian itu sendiri (lewat proxy
 * /api/gambar), jadi tidak menyesatkan; bila gagal dimuat, sampul kembali ke blok ikon.
 */
export function Sampul({
  bahaya,
  nada,
  besar = false,
  kunci,
  gambar,
}: {
  bahaya: BahayaArtikel;
  nada: number;
  besar?: boolean;
  kunci?: string;
  gambar?: string | null;
}) {
  const foto = kunci ? FOTO_ARTIKEL[kunci] : undefined;
  const Ikon = bahaya === "umum" && nada % 2 ? BookOpen : IKON[bahaya];
  if (gambar && gambar.startsWith("/api/gambar")) {
    return (
      <FotoSampul
        src={gambar}
        besar={besar}
        cadangan={<Sampul bahaya={bahaya} nada={nada} besar={besar} kunci={kunci} />}
      />
    );
  }
  if (foto) {
    return (
      <div className={css.sampul} data-foto data-besar={besar || undefined} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- foto statis kecil yang sudah dikompres */}
        <img src={foto} alt="" loading="lazy" decoding="async" />
      </div>
    );
  }
  return (
    <div className={css.sampul} data-nada={2} data-besar={besar || undefined} aria-hidden="true">
      <Ikon size={besar ? 28 : 24} className={css.sampulIkon} />
    </div>
  );
}
