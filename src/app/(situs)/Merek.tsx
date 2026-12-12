import Link from "next/link";
import css from "./situs.module.css";

/** Brand/Lentera Bumi: tanda bulat (huruf L, gunung, dan pancaran) + nama. `gelap` untuk latar gelap (footer). */
export function Merek({ gelap = false }: { gelap?: boolean }) {
  return (
    // Logo juga berfungsi sebagai tautan Beranda (tidak ada tombol "Beranda" terpisah di pil desktop).
    <Link href="/" className={css.merek} data-gelap={gelap || undefined} aria-label="Lentera Bumi, ke Beranda">
      {/* Aset dari scripts/buat-ikon-merek.py: tanda bulat untuk latar terang, tanda lepas untuk footer gelap. */}
      {gelap ? (
        // eslint-disable-next-line @next/next/no-img-element -- gambar kecil statis
        <img src="/gambar/merek-tanda-lepas.png" alt="" width={67} height={56} className={css.tandaLepas} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- gambar kecil statis
        <img src="/gambar/merek-tanda.png" alt="" width={36} height={36} />
      )}
      <span className={css.merekNama}>Lentera Bumi</span>
    </Link>
  );
}
