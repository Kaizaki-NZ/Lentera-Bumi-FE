import Link from "next/link";
import { NavUtama } from "./NavUtama";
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
        <NavUtama />
      </header>
      <main id="isi" className={css.isi}>
        {children}
      </main>
    </>
  );
}
