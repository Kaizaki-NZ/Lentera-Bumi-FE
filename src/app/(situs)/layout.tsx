import { BannerOffline } from "@/komponen/BannerOffline";
import { PasangOffline } from "@/komponen/PasangOffline";
import { PenggerakKartu } from "@/komponen/PenggerakKartu";
import { KakiSitus } from "./KakiSitus";
import { Merek } from "./Merek";
import { NavBawah } from "./NavBawah";
import { NavUtama } from "./NavUtama";
import { PitaPembaruan } from "./PitaPembaruan";
import css from "./situs.module.css";

export default function LayoutSitus({ children }: LayoutProps<"/">) {
  return (
    <>
      <a className={css.lewati} href="#isi">
        Lewati ke isi utama
      </a>
      <PitaPembaruan />
      <header className={css.kepala}>
        <div className={css.kepalaIsi}>
          <Merek />
          <NavUtama />
        </div>
      </header>
      <BannerOffline />
      <main id="isi" className={css.isi}>
        {children}
      </main>
      <KakiSitus />
      <NavBawah />
      <PasangOffline />
      <PenggerakKartu />
    </>
  );
}
