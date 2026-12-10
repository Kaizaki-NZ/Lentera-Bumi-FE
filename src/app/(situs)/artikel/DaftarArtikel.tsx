"use client";

import { Activity, Mountain, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { IkonLongsor } from "@/komponen/IkonLongsor";
import { ARTIKEL, type BahayaArtikel, type Kategori } from "./konten";
import { Sampul } from "./Sampul";
import css from "./artikel.module.css";

const KATEGORI: ("Semua" | Kategori)[] = ["Semua", "Strategi warga", "Edukasi"];
const BAHAYA: {
  kunci: Exclude<BahayaArtikel, "umum">;
  label: string;
  Ikon: typeof Mountain | typeof IkonLongsor;
}[] = [
  { kunci: "gunung", label: "Gunung api", Ikon: Mountain },
  { kunci: "gempa", label: "Gempa", Ikon: Activity },
  { kunci: "longsor", label: "Longsor", Ikon: IkonLongsor },
];

/** Figma 32:2016: kepala + kolom cari sebaris, saringan di antara dua garis, lalu kisi dan kolom samping. */
export function DaftarArtikel({
  kepala,
  samping,
}: {
  kepala: ReactNode;
  samping: ReactNode;
}) {
  const [kategori, setKategori] = useState<(typeof KATEGORI)[number]>("Semua");
  const [bahaya, setBahaya] = useState<BahayaArtikel | null>(null);
  const [cari, setCari] = useState("");

  const tampil = useMemo(() => {
    const kata = cari.trim().toLowerCase();
    return ARTIKEL.map((a, i) => ({ a, i })).filter(
      ({ a }) =>
        (kategori === "Semua" || a.kategori === kategori) &&
        (!bahaya || a.bahaya === bahaya) &&
        (!kata || `${a.judul} ${a.ringkas}`.toLowerCase().includes(kata)),
    );
  }, [kategori, bahaya, cari]);

  return (
    <>
      <div className={css.kepalaBaris}>
        {kepala}
        <label className={css.cari}>
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Cari artikel</span>
          <input
            type="search"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari artikel, misal &ldquo;hujan abu&rdquo;"
            autoComplete="off"
          />
        </label>
      </div>

      <div className={css.saringan}>
        <div className={css.chipBaris} role="group" aria-label="Kategori">
          {KATEGORI.map((k) => (
            <button
              key={k}
              type="button"
              className={css.chip}
              aria-pressed={kategori === k}
              onClick={() => setKategori(k)}
            >
              {k}
            </button>
          ))}
        </div>
        <div className={css.chipBaris} role="group" aria-label="Bahaya">
          <span className={css.alis} aria-hidden="true">
            Bahaya
          </span>
          {BAHAYA.map(({ kunci, label, Ikon }) => (
            <button
              key={kunci}
              type="button"
              className={css.chip}
              aria-pressed={bahaya === kunci}
              onClick={() => setBahaya((b) => (b === kunci ? null : kunci))}
            >
              <Ikon size={16} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className={css.tataDaftar}>
        <div className={css.daftarTata}>
          <p className={css.alis} aria-live="polite">
            {kategori} · {tampil.length} artikel
          </p>

          {tampil.length === 0 ? (
            <p className={css.kosong}>
              Belum ada artikel yang cocok. Coba kata lain atau hapus saringan.
            </p>
          ) : (
            <ul className={css.kisi}>
              {tampil.map(({ a, i }) => (
                <li key={a.slug}>
                  <Link href={`/artikel/${a.slug}`} className={css.kartu}>
                    <Sampul bahaya={a.bahaya} nada={i} />
                    <span className={css.kartuIsi}>
                      <span className={css.alisAksen}>
                        {a.kategori} · {a.menit} menit
                      </span>
                      <span className={css.kartuJudul}>{a.judul}</span>
                      <span className={css.kartuRingkas}>{a.ringkas}</span>
                      <span className={css.alis}>
                        Ditinjau dari {a.ditinjauDari}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        {samping}
      </div>
    </>
  );
}
