"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight, ShieldCheck } from "lucide-react";
import type { Gempa } from "@/kontrak";
import { api } from "@/klien/api";
import { useData } from "@/klien/useData";
import { Atribusi } from "@/komponen/Atribusi";
import { HtmlAman } from "@/komponen/HtmlAman";
import { dirasakan } from "./format-gempa";
import { BarisGempa, KartuGempaUtama, PanelPosisi } from "./KartuGempa";
import css from "./gempa.module.css";

type Saringan = "semua" | "m5" | "dirasakan";

const SARINGAN: { id: Saringan; label: string; cocok: (g: Gempa) => boolean }[] = [
  { id: "semua", label: "Semua", cocok: () => true },
  { id: "m5", label: "M ≥ 5", cocok: (g) => g.magnitudo >= 5 },
  { id: "dirasakan", label: "Dirasakan", cocok: (g) => dirasakan(g.intensitasMmi) },
];

export function DaftarGempa() {
  const awal = useData(() => api.gempa.daftar(1), "gempa:1");
  const [lanjutan, setLanjutan] = useState<{ item: Gempa[]; halaman: number }>({ item: [], halaman: 1 });
  const [memuatLagi, setMemuatLagi] = useState(false);
  const [galatLagi, setGalatLagi] = useState<string | null>(null);
  const [saringan, setSaringan] = useState<Saringan>("semua");

  const semua = useMemo(
    () => (awal.status === "berhasil" ? [...awal.hasil.data.item, ...lanjutan.item] : []),
    [awal, lanjutan.item],
  );

  if (awal.status === "memuat") return <Kerangka />;
  if (awal.status === "gagal") {
    return (
      <div className={css.gagal} role="alert">
        <h2 className={css.judulBagian}>Kajian gempa belum bisa dimuat</h2>
        <p>{awal.galat.message}</p>
        <button type="button" className={css.tombolUtama} onClick={awal.ulangi}>
          Coba lagi
        </button>
      </div>
    );
  }

  const { data, meta } = awal.hasil;
  const terbaru = semua[0];
  const totalHalaman = data.totalHalaman;
  const adaLagi = lanjutan.halaman < totalHalaman;
  const aturan = SARINGAN.find((s) => s.id === saringan) ?? SARINGAN[0];
  const tampil = semua.filter(aturan.cocok);

  const muatLagi = async () => {
    setMemuatLagi(true);
    setGalatLagi(null);
    try {
      const berikut = lanjutan.halaman + 1;
      const hasil = await api.gempa.daftar(berikut);
      setLanjutan((l) => ({ item: [...l.item, ...hasil.data.item], halaman: berikut }));
    } catch (e) {
      setGalatLagi(e instanceof Error ? e.message : "Kajian berikutnya belum bisa dimuat.");
    } finally {
      setMemuatLagi(false);
    }
  };

  if (!terbaru) {
    return (
      <>
        <p className={css.kosong}>Belum ada kajian gempa dari PVMBG yang bisa ditampilkan.</p>
        <Atribusi meta={meta} />
      </>
    );
  }

  return (
    <>
      <section aria-labelledby="judul-terbaru" className={css.sorotan}>
        <h2 id="judul-terbaru" className="sr-only">
          Kajian gempa terbaru
        </h2>
        <KartuGempaUtama g={terbaru} label="Kajian terbaru" />
        <PanelPosisi g={terbaru} />
      </section>

      <div className={css.duaKolom}>
        <section aria-labelledby="judul-daftar" className={css.daftarBagian}>
          <div className={css.daftarKepala}>
            <h2 id="judul-daftar" className={css.judulBagian}>
              Daftar kajian gempa
            </h2>
            <div className={css.saringan} role="group" aria-label="Saring daftar kajian">
              {SARINGAN.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={css.chip}
                  aria-pressed={saringan === s.id}
                  onClick={() => setSaringan(s.id)}
                >
                  {s.label}
                  <span className={css.chipJumlah}>{semua.filter(s.cocok).length}</span>
                </button>
              ))}
            </div>
          </div>
          <p className={css.ket} aria-live="polite">
            {saringan === "semua"
              ? `${semua.length} kajian dimuat`
              : `${tampil.length} dari ${semua.length} kajian yang sudah dimuat`}
          </p>

          {tampil.length > 0 ? (
            <ol className={css.daftar}>
              {tampil.map((g) => (
                <li key={g.id}>
                  <BarisGempa g={g} />
                </li>
              ))}
            </ol>
          ) : (
            <p className={css.kosong}>
              Tidak ada kajian yang cocok di antara yang sudah dimuat.
              {adaLagi && " Muat kajian lebih lama untuk mencari lagi."}
            </p>
          )}

          {adaLagi && (
            <div className={css.muatLagi}>
              <button type="button" className={css.tombolKedua} onClick={muatLagi} disabled={memuatLagi}>
                {memuatLagi ? "Memuat…" : "Muat kajian lebih lama"}
              </button>
              {galatLagi && (
                <p role="alert" className={css.galatKecil}>
                  {galatLagi}
                </p>
              )}
            </div>
          )}
        </section>

        <aside className={css.samping} aria-label="Tanggapan dan panduan">
          <section aria-labelledby="judul-tanggapan" className={css.kartuPutih}>
            <h2 id="judul-tanggapan" className={css.judulKartu}>
              Tanggapan Badan Geologi
            </h2>
            <p className={css.ket}>Untuk kajian terbaru, disalin dari PVMBG tanpa diubah.</p>
            <HtmlAman html={terbaru.rekomendasiHtml} className={css.html} />
            <Link href={`/gempa/${encodeURIComponent(terbaru.id)}`} className={css.tautanPanah}>
              Baca kajian lengkap
              <ChevronRight size={16} aria-hidden="true" />
            </Link>
          </section>

          <section aria-labelledby="judul-saat-gempa" className={css.kartuPasir}>
            <h2 id="judul-saat-gempa" className={css.judulKartu}>
              <ShieldCheck size={20} aria-hidden="true" />
              Saat gempa terjadi
            </h2>
            <ol className={css.langkah}>
              <li>Lindungi kepala, berlindung di bawah meja yang kokoh.</li>
              <li>Jauhi kaca, lemari, dan benda yang bisa jatuh.</li>
              <li>Di pantai dan guncangannya kuat? Segera ke tempat tinggi, jangan tunggu sirene.</li>
            </ol>
            <Link href="/panduan-siaga?bahaya=gempa" className={css.tautanPanah}>
              Panduan lengkap gempa
              <ChevronRight size={16} aria-hidden="true" />
            </Link>
          </section>
        </aside>
      </div>

      <Atribusi meta={meta} />
    </>
  );
}

function Kerangka() {
  return (
    <div aria-busy="true" aria-label="Memuat kajian gempa" className={css.kerangkaWadah}>
      <div className={`${css.kerangka} ${css.kerangkaUtama}`} />
      <div className={`${css.kerangka} ${css.kerangkaBaris}`} />
      <div className={`${css.kerangka} ${css.kerangkaBaris}`} />
      <div className={`${css.kerangka} ${css.kerangkaBaris}`} />
    </div>
  );
}
