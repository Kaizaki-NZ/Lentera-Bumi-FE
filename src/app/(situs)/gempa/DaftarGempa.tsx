"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { ArrowRight, Database, Info, Shield } from "lucide-react";
import { TautanMagma, LABEL_ARSIP } from "@/komponen/Atribusi";
import type { Gempa } from "@/kontrak";
import { api } from "@/klien/api";
import { butirRekomendasi } from "@/klien/rekomendasi";
import { useData } from "@/klien/useData";
import { HtmlAman } from "@/komponen/HtmlAman";
import { waktuLengkap } from "../beranda/data";
import { dirasakan } from "./format-gempa";
import { BarisGempa, KartuGempaUtama, PetaEpisenter } from "./KartuGempa";
import css from "./gempa.module.css";
import tata from "./daftar.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";

const JAM_MS = 3_600_000;
/** Baris yang tampil sebelum "Tampilkan semua", seperti desain. */
const AWAL_TAMPIL = 5;

type Rentang = "24j" | "7h" | null;

/** Detik kejadian dari waktu sumber (lokal + zona), untuk membandingkan dengan waktu data diambil. */
function waktuMs(g: Gempa) {
  if (g.waktuKejadian.iso) return new Date(g.waktuKejadian.iso).getTime();
  return NaN;
}

export function DaftarGempa() {
  const awal = useData(() => api.gempa.daftar(1), "gempa:1");
  const [lanjutan, setLanjutan] = useState<{ item: Gempa[]; halaman: number }>({ item: [], halaman: 1 });
  const [memuatLagi, setMemuatLagi] = useState(false);
  const [galatLagi, setGalatLagi] = useState<string | null>(null);
  const [rentangPilihan, setRentang] = useState<Rentang | "awal">("awal");
  const [m5, setM5] = useState(false);
  const [terasa, setTerasa] = useState(false);
  const [semuaTampil, setSemuaTampil] = useState(false);

  const semua = useMemo(
    () => (awal.status === "berhasil" ? [...awal.hasil.data.item, ...lanjutan.item] : []),
    [awal, lanjutan.item],
  );
  // Patokan "24 jam" dan "7 hari" = waktu data diambil server, agar render tetap murni.
  const patokan = awal.status === "berhasil" ? new Date(awal.hasil.meta.diambil).getTime() : NaN;
  const dalam = (jam: number) => (g: Gempa) => {
    const t = waktuMs(g);
    return Number.isFinite(t) && Number.isFinite(patokan) && patokan - t <= jam * JAM_MS;
  };
  // Awalnya pilih rentang tersempit yang berisi kajian; bila keduanya kosong, tampilkan semua.
  const rentang: Rentang =
    rentangPilihan !== "awal"
      ? rentangPilihan
      : semua.some(dalam(24))
        ? "24j"
        : semua.some(dalam(24 * 7))
          ? "7h"
          : null;

  if (awal.status === "memuat") return <Kerangka />;
  if (awal.status === "gagal") {
    return (
      <div className={tata.bingkai}>
        <div className={css.gagal} role="alert">
          <JudulPerKata as="h1" saatMuat className={css.judulBagian}>
            {"Kajian gempa belum bisa dimuat"}
          </JudulPerKata>
          <p>{awal.galat.message}</p>
          <button type="button" className={css.tombolUtama} onClick={awal.ulangi}>
            Coba lagi
          </button>
        </div>
      </div>
    );
  }

  const { data, meta } = awal.hasil;
  const terbaru = semua[0];
  const adaLagi = lanjutan.halaman < data.totalHalaman;
  const tampil = semua.filter(
    (g) =>
      (rentang === null || dalam(rentang === "24j" ? 24 : 24 * 7)(g)) &&
      (!m5 || g.magnitudo >= 5) &&
      (!terasa || dirasakan(g.intensitasMmi)),
  );
  const diperbarui = waktuLengkap(meta.diperbaruiSumber ?? meta.diambil);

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

  return (
    <div className={tata.halaman} data-penuh>
      {/* ───── Kepala ───── */}
      <section className={tata.kepala}>
        <div className={tata.bingkai}>
          <nav aria-label="Lokasi halaman" className={tata.remah}>
            <Link href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Gempa Bumi</span>
          </nav>
          <div className={tata.kepalaTata}>
            <JudulPerKata as="h1" saatMuat className={tata.judulXL}>
              {"Gempa Bumi"}
            </JudulPerKata>
            <p className={tata.lead}>
              Gempa terkini, seberapa terasa, dan apakah ada potensi tsunami, dengan tanggapan resmi Badan Geologi.
            </p>
          </div>
        </div>
      </section>

      {/* ───── Gempa terbaru ───── */}
      {terbaru && (
        <section className={tata.terbaruBagian} aria-label="Gempa terbaru">
          <div className={tata.bingkai}>
            <div className={tata.panel}>
              <KartuGempaUtama g={terbaru} label="Gempa terbaru" />
              <PetaEpisenter g={terbaru} />
            </div>
          </div>
        </section>
      )}

      {/* ───── Daftar & penjelasan ───── */}
      <section className={tata.daftarBagian}>
        <div className={tata.bingkai}>
          <div className={tata.duaKolom}>
            <div className={tata.kolomDaftar}>
              <h2 className="sr-only">Daftar kajian gempa</h2>
              <div className={tata.chips} role="group" aria-label="Saring daftar kajian gempa">
                <Chip aktif={rentang === "24j"} onClick={() => setRentang(rentang === "24j" ? null : "24j")}>
                  24 jam
                </Chip>
                <Chip aktif={rentang === "7h"} onClick={() => setRentang(rentang === "7h" ? null : "7h")}>
                  7 hari
                </Chip>
                <Chip aktif={m5} onClick={() => setM5((v) => !v)}>
                  M ≥ 5
                </Chip>
                <Chip aktif={terasa} onClick={() => setTerasa((v) => !v)}>
                  Dirasakan
                </Chip>
              </div>
              <p className="sr-only" aria-live="polite">
                {tampil.length} kajian ditampilkan
              </p>

              {tampil.length > 0 ? (
                <ol className={tata.daftar} data-kartu-grup>
                  {(semuaTampil ? tampil : tampil.slice(0, AWAL_TAMPIL)).map((g) => (
                    <li key={g.id}>
                      <BarisGempa g={g} />
                    </li>
                  ))}
                </ol>
              ) : (
                <p className={tata.kosong}>
                  Tidak ada kajian gempa yang cocok dengan saringan ini.
                  {adaLagi && " Muat kajian lebih lama untuk mencari lagi."}
                </p>
              )}

              {!semuaTampil && tampil.length > AWAL_TAMPIL && (
                <button type="button" className={tata.tombolSekunder} onClick={() => setSemuaTampil(true)}>
                  Tampilkan {tampil.length - AWAL_TAMPIL} kajian lainnya
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              )}

              {adaLagi && (semuaTampil || tampil.length <= AWAL_TAMPIL) && (
                <div className={tata.muatLagi}>
                  <button type="button" className={tata.tombolSekunder} onClick={muatLagi} disabled={memuatLagi}>
                    {memuatLagi ? "Memuat…" : "Muat kajian lebih lama"}
                  </button>
                  {galatLagi && (
                    <p role="alert" className={css.galatKecil}>
                      {galatLagi}
                    </p>
                  )}
                </div>
              )}
            </div>

            <aside className={tata.samping} aria-label="Tanggapan dan panduan" data-kartu-grup>
              {terbaru && <Tanggapan g={terbaru} />}
              <section aria-labelledby="judul-saat-gempa" className={`${tata.kartuPasir} ${tata.kartuGelap}`}>
                <JudulPerKata id="judul-saat-gempa" className={tata.judulKartu} ikon={<Shield size={20} aria-hidden="true" />}>
                  {"Saat gempa terjadi"}
                </JudulPerKata>
                <ol className={tata.langkah}>
                  <li>1. Lindungi kepala, berlindung di bawah meja kokoh.</li>
                  <li>2. Jauhi kaca, lemari, dan benda yang bisa jatuh.</li>
                  <li>3. Di pantai dan guncangan kuat? Langsung ke tempat tinggi, jangan tunggu sirene.</li>
                </ol>
                <Link href="/panduan-siaga?bahaya=gempa" className={tata.tautanPanah}>
                  Panduan lengkap gempa
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </section>
            </aside>
          </div>

          <div className={tata.atribusi}>
            <Database size={18} aria-hidden="true" />
            <p>
              Sumber: {meta.sumber}
              {diperbarui && ` · diperbarui ${diperbarui.replace(" · ", ", ")}`}. Kajian PVMBG dibuat untuk gempa yang
              dirasakan atau M ≥ 5; info gempa seketika dari BMKG. Lentera Bumi bukan kanal peringatan resmi PVMBG.
              <TautanMagma href={meta.tautanSumber} />
            </p>
            {meta.basi && <span className={tata.chipGaris}>{LABEL_ARSIP}</span>}
          </div>
        </div>
      </section>
    </div>
  );
}

function Chip({ aktif, onClick, children }: { aktif: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className={tata.chip} aria-pressed={aktif} onClick={onClick}>
      {children}
    </button>
  );
}

/** Tanggapan Badan Geologi untuk kajian terbaru: tiga butir rekomendasi pertama, disalin tanpa diubah. */
function Tanggapan({ g }: { g: Gempa }) {
  const butir = butirRekomendasi(g.rekomendasiHtml);
  return (
    <section aria-labelledby="judul-tanggapan" className={tata.kartuPutih}>
      <JudulPerKata id="judul-tanggapan" className={tata.judulKartu} ikon={<Info size={20} aria-hidden="true" />}>
        {"Tanggapan Badan Geologi"}
      </JudulPerKata>
      <div className={tata.butirTanggapan}>
        <p className={tata.mono}>Rekomendasi</p>
        {butir ? (
          <ol>
            {butir.slice(0, 3).map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ol>
        ) : (
          <HtmlAman html={g.rekomendasiHtml} className={css.html} />
        )}
      </div>
      <Link href={`/gempa/${encodeURIComponent(g.id)}`} className={tata.tautanPanah}>
        {butir && butir.length > 3 ? `Baca ${butir.length - 3} butir lainnya dan kajian lengkap` : "Baca kajian lengkap"}
        <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </section>
  );
}

function Kerangka() {
  return (
    <div className={tata.bingkai}>
      <div aria-busy="true" aria-label="Memuat kajian gempa" className={css.kerangkaWadah}>
        <div className={`${css.kerangka} ${css.kerangkaUtama}`} />
        <div className={`${css.kerangka} ${css.kerangkaBaris}`} />
        <div className={`${css.kerangka} ${css.kerangkaBaris}`} />
      </div>
    </div>
  );
}
