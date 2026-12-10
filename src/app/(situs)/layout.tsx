import Link from "next/link";
import css from "./situs.module.css";

export default function LayoutSitus({ children }: LayoutProps<"/">) {
  return (
    <>
      <a className={css.lewati} href="#isi">
        Lewati ke isi utama
      </a>
      <header className={css.kepala}>
        <Link href="/" className={css.merek}>
          Lentera Bumi
        </Link>
        <nav aria-label="Utama">
          <Link href="/cek-lokasi" className={css.cta}>
            Cek lokasi saya
          </Link>
        </nav>
      </header>
      <main id="isi" className={css.isi}>
        {children}
      </main>
    </>
  );
}
