import Link from "next/link";
import css from "./situs.module.css";

/** Brand/Lentera Bumi: tanda bulat + nama. `gelap` untuk latar gelap (footer). */
export function Merek({ gelap = false }: { gelap?: boolean }) {
  return (
    <Link href="/" className={css.merek} data-gelap={gelap || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG kecil statis dari desain */}
      <img src={gelap ? "/gambar/merek-tanda-gelap.svg" : "/gambar/merek-tanda.svg"} alt="" width={32} height={32} />
      <span className={css.merekNama}>Lentera Bumi</span>
    </Link>
  );
}
