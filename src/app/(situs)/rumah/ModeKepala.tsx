import type { ReactNode } from "react";
import { ROMAWI } from "@/klien/format";
import { MODE, type Mode } from "@/klien/rumah";
import css from "./rumah.module.css";

const URUTAN: Mode[] = [1, 2, 3, 4];

/** Mode/Lintasan (Figma 2034:676): empat mode sejajar dengan empat level resmi, hanya yang aktif menyala. */
export function Lintasan({ mode }: { mode: Mode | null }) {
  return (
    <ol className={css.lintasan} aria-label="Empat mode, mengikuti level resmi PVMBG">
      {URUTAN.map((m) => (
        <li key={m} data-mode={m} aria-current={m === mode ? "step" : undefined}>
          <span className={css.lintasanBatang} aria-hidden="true" />
          <span className={css.lintasanNama}>{MODE[m].nama}</span>
          <span className={css.lintasanLevel}>{MODE[m].level}</span>
        </li>
      ))}
    </ol>
  );
}

type Props = {
  mode: Mode | null;
  gunung: string | null;
  waktu: string | null;
  simulasi: boolean;
  gelap?: boolean;
  children: ReactNode;
};

/** Mode/Kepala (Figma 2034:798): nama mode, level resmi yang menjadi sumbernya, dan satu kalimat. */
export function ModeKepala({ mode, gunung, waktu, simulasi, gelap, children }: Props) {
  return (
    <section
      className={css.modeKepala}
      data-mode={mode ?? undefined}
      data-gelap={gelap || undefined}
      aria-labelledby="judul-mode"
    >
      {simulasi && <p className={css.pitaSimulasi}>Simulasi, bukan status sebenarnya</p>}
      <p className={css.modeAlis}>Mode rumah Anda</p>
      <h1 id="judul-mode" className={css.modeJudul}>
        {mode ? MODE[mode].nama : "Belum ada gunung api yang diikuti"}
      </h1>
      {mode && gunung && (
        <div className={css.modeStatus}>
          <p className={css.modeLevel}>
            <span className={css.modeTitik} aria-hidden="true" />
            {simulasi ? "Contoh: " : ""}
            {gunung} · Level {ROMAWI[mode]} {MODE[mode].level}
          </p>
          <p className={css.modeWaktu}>
            {simulasi ? "Bukan status resmi" : `Status resmi PVMBG${waktu ? ` · ${waktu}` : ""}`}
          </p>
        </div>
      )}
      <div className={css.modeKalimat}>{children}</div>
      <Lintasan mode={mode} />
    </section>
  );
}
