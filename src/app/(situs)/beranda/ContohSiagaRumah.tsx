"use client";

// Komponen klien karena Lintasan membaca MODE dari src/klien/rumah.ts ("use client").
import { Lintasan } from "../rumah/ModeKepala";
import rumah from "../rumah/rumah.module.css";
import css from "./beranda.module.css";

/**
 * Contoh tampilan Siaga Rumah di hero Beranda (Figma 3.0, kartu "Contoh mode"). Data ilustrasi, bukan status
 * sebenarnya. Memakai gaya Mode/Kepala yang sama dengan halaman /rumah.
 */
export function ContohSiagaRumah({ className }: { className?: string }) {
  return (
    <figure className={className} aria-label="Contoh tampilan Siaga Rumah, data ilustrasi">
      <div className={rumah.modeKepala} data-mode={3}>
        <p className={rumah.modeAlis}>Contoh Siaga Rumah · Kec. Cangkringan · data ilustrasi</p>
        {/* Di /rumah judul ini h1; di Beranda paragraf biasa, jadi ketebalan judul diberikan di sini. */}
        <p className={`${rumah.modeJudul} ${css.contohJudul}`}>Siap mengungsi</p>
        <div className={rumah.modeStatus}>
          <p className={rumah.modeLevel}>
            <span className={rumah.modeTitik} aria-hidden="true" />
            Merapi · Level III Siaga
          </p>
          <p className={rumah.modeWaktu}>Status resmi PVMBG · 14:20 WIB</p>
        </div>
        <p className={rumah.modeKalimat}>
          Rumah Anda 9&nbsp;km dari puncak, di luar radius 7&nbsp;km. Siapkan keluarga untuk berangkat bila diminta
          petugas.
        </p>
        <Lintasan mode={3} />
      </div>
    </figure>
  );
}
