"use client";

import { Activity, Mountain, Waves } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { type KeyboardEvent, useRef, useState } from "react";
import { IkonLongsor } from "@/komponen/IkonLongsor";
import { BAHAYA, type Bahaya, bahayaDari, type KunciBahaya } from "./konten";
import css from "./panduan.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";

const IKON: Record<KunciBahaya, typeof Mountain | typeof IkonLongsor> = {
  erupsi: Mountain,
  gempa: Activity,
  tsunami: Waves,
  longsor: IkonLongsor,
};

const ANGKA_TAHAP = ["i.", "ii.", "iii."] as const;

/** Membaca ?bahaya= dari URL. Harus di dalam Suspense agar halaman tetap bisa di-prerender. */
export function PanduanBahayaDariUrl() {
  return <PanduanBahaya awal={bahayaDari(useSearchParams().get("bahaya"))} />;
}

/** Tab jenis bahaya, masing-masing dengan langkah sebelum, saat, dan sesudah. */
export function PanduanBahaya({ awal }: { awal: KunciBahaya }) {
  const [aktif, setAktif] = useState<KunciBahaya>(awal);
  const tombol = useRef<Map<KunciBahaya, HTMLButtonElement>>(new Map());
  const bahaya = BAHAYA.find((b) => b.kunci === aktif) ?? BAHAYA[0];

  function pilih(kunci: KunciBahaya, fokus = false) {
    setAktif(kunci);
    // Alamat ikut berubah agar panduan ini bisa dibagikan langsung.
    window.history.replaceState(null, "", `?bahaya=${kunci}`);
    if (fokus) tombol.current.get(kunci)?.focus();
  }

  function tombolPanah(e: KeyboardEvent) {
    const i = BAHAYA.findIndex((b) => b.kunci === aktif);
    const ke: Record<string, number> = {
      ArrowRight: (i + 1) % BAHAYA.length,
      ArrowLeft: (i - 1 + BAHAYA.length) % BAHAYA.length,
      Home: 0,
      End: BAHAYA.length - 1,
    };
    if (!(e.key in ke)) return;
    e.preventDefault();
    pilih(BAHAYA[ke[e.key]].kunci, true);
  }

  return (
    <section className={css.bagianTab} aria-label="Langkah menghadapi bencana">
      <div role="tablist" aria-label="Jenis bahaya" className={css.daftarTab} onKeyDown={tombolPanah}>
        {BAHAYA.map((b) => {
          const Ikon = IKON[b.kunci];
          const dipilih = b.kunci === aktif;
          return (
            <button
              key={b.kunci}
              ref={(el) => {
                if (el) tombol.current.set(b.kunci, el);
              }}
              type="button"
              role="tab"
              id={`tab-${b.kunci}`}
              aria-selected={dipilih}
              aria-controls="panel-bahaya"
              tabIndex={dipilih ? 0 : -1}
              className={css.tab}
              onClick={() => pilih(b.kunci)}
            >
              <Ikon size={16} aria-hidden="true" />
              {b.label}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id="panel-bahaya" aria-labelledby={`tab-${aktif}`} className={css.panel}>
        {/* Judul tingkat 2 untuk pembaca layar agar urutan heading tidak loncat dari h1 ke h3. */}
        <JudulPerKata className="sr-only">
          {`Langkah menghadapi ${bahaya.label.toLowerCase()}`}
        </JudulPerKata>
        <TigaTahap bahaya={bahaya} />
        {bahaya.catatan && (
          <aside className={css.catatanBahaya} aria-labelledby="judul-catatan">
            <h3 id="judul-catatan" className={css.judulCatatan}>
              {bahaya.catatan.judul}
            </h3>
            <p>{bahaya.catatan.isi}</p>
          </aside>
        )}
      </div>
    </section>
  );
}

function TigaTahap({ bahaya }: { bahaya: Bahaya }) {
  const tahap = [bahaya.sebelum, bahaya.saat, bahaya.sesudah];
  return (
    <ol className={css.tahapDaftar}>
      {tahap.map((t, i) => (
        <li key={t.judul} className={i === 1 ? css.tahapGelap : css.tahap}>
          <h3 className={css.judulTahap}>
            <span className={css.angkaTahap} aria-hidden="true">
              {ANGKA_TAHAP[i]}
            </span>{" "}
            {t.judul}
          </h3>
          <p className={css.ketTahap}>{t.ket}</p>
          <ol className={css.langkah}>
            {t.langkah.map((l, j) => (
              <li key={l}>
                <span className={css.nomorLangkah} aria-hidden="true">
                  {String(j + 1).padStart(2, "0")}
                </span>
                <span>{l}</span>
              </li>
            ))}
          </ol>
        </li>
      ))}
    </ol>
  );
}
