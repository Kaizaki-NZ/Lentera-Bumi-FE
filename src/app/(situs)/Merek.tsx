import Link from "next/link";
import css from "./situs.module.css";

/**
 * Merek Lentera Bumi (Figma "Opsi 1 · Lentera", isi Gunung & laut): lentera berisi gunung api di atas ombak, ditambah
 * nama situs. Tanda cokelat di latar terang, krem di latar gelap (footer). `gelap` untuk latar gelap.
 */
export function Merek({ gelap = false }: { gelap?: boolean }) {
  return (
    // Logo juga berfungsi sebagai tautan Beranda (tidak ada tombol "Beranda" terpisah di pil desktop).
    <Link href="/" className={css.merek} data-gelap={gelap || undefined} aria-label="Lentera Bumi, ke Beranda">
      {/* SVG diekspor dari komponen Figma `Logo/Opsi 1 · Lentera`, Isi=Gunung & laut. */}
      {gelap ? (
        // eslint-disable-next-line @next/next/no-img-element -- gambar kecil statis
        <img src="/gambar/merek-lentera-terang.svg" alt="" width={48} height={48} className={css.tandaLepas} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- gambar kecil statis
        <img src="/gambar/merek-lentera.svg" alt="" width={36} height={36} />
      )}
      <span className={css.merekNama}>Lentera Bumi</span>
    </Link>
  );
}
