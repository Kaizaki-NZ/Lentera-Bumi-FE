import Link from "next/link";
import { BannerOffline } from "@/komponen/BannerOffline";
import { PasangOffline } from "@/komponen/PasangOffline";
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
      <BannerOffline />
      <main id="isi" className={css.isi}>
        {children}
      </main>
      <PasangOffline />
    </>
  );
}
