import Link from "next/link";
import css from "./situs.module.css";

/** Brand/Lentera Bumi: tanda bulat (huruf L, gunung, dan pancaran) + nama. `gelap` untuk latar gelap (footer). */
export function Merek({ gelap = false }: { gelap?: boolean }) {
  return (
    <Link href="/" className={css.merek} data-gelap={gelap || undefined}>
      {/* PNG 96px (3x) dari scripts/buat-ikon-merek.py; satu berkas untuk latar terang dan gelap. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- gambar kecil statis */}
      <img src="/gambar/merek-tanda.png" alt="" width={32} height={32} />
      <span className={css.merekNama}>Lentera Bumi</span>
    </Link>
  );
}
