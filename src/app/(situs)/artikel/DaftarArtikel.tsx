"use client";

import { Activity, Mountain, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import type { LaporanKhususRingkas } from "@/kontrak";
import { api } from "@/klien/api";
import { useData } from "@/klien/useData";
import { Atribusi } from "@/komponen/Atribusi";
import { IkonLongsor } from "@/komponen/IkonLongsor";
import { muatLaporanKhusus } from "../beranda/data";
import {
  bahayaLaporan,
  judulLaporan,
  nomorLaporan,
  tanggalLaporan,
} from "./kabar";
import { ARTIKEL, type BahayaArtikel, type Kategori } from "./konten";
import { Sampul } from "./Sampul";
import css from "./artikel.module.css";

const KATEGORI: ("Semua" | "Kabar bencana" | Kategori)[] = [
  "Semua",
  "Kabar bencana",
  "Strategi warga",
  "Edukasi",
];
const BAHAYA: {
  kunci: Exclude<BahayaArtikel, "umum">;
  label: string;
  Ikon: typeof Mountain | typeof IkonLongsor;
}[] = [
  { kunci: "gunung", label: "Gunung api", Ikon: Mountain },
  { kunci: "gempa", label: "Gempa", Ikon: Activity },
  { kunci: "longsor", label: "Longsor", Ikon: IkonLongsor },
];

type Kartu = {
  kunci: string;
  kategori: "Kabar bencana" | Kategori;
  bahaya: BahayaArtikel;
  judul: string;
  ringkas: string;
  alis: string;
  kaki: string;
  href: string;
  /** Foto resmi PVMBG dari laporan itu (proxy /api/gambar), bila ada. */
  gambar?: string | null;
};

const KARTU_ARTIKEL: Kartu[] = ARTIKEL.map((a) => ({
  kunci: a.slug,
  kategori: a.kategori,
  bahaya: a.bahaya,
  judul: a.judul,
  ringkas: a.ringkas,
  alis: `${a.kategori} · ${a.menit} menit`,
  kaki: `Ditinjau dari ${a.ditinjauDari}`,
  href: `/artikel/${a.slug}`,
}));

const dariLaporan = (l: LaporanKhususRingkas): Kartu => ({
  kunci: `l-${l.id}`,
  kategori: "Kabar bencana",
  bahaya: bahayaLaporan(l),
  judul: judulLaporan(l),
  ringkas:
    [nomorLaporan(l.nomorSurat), l.gunung ? `Gunung ${l.gunung.nama}` : null]
      .filter(Boolean)
      .join(" · ") || "Laporan khusus PVMBG",
  alis: `Kabar bencana · ${tanggalLaporan(l.tanggal)}`,
  kaki: "Rilis resmi PVMBG",
  href: `/kabar/${encodeURIComponent(l.route)}`,
  gambar: l.thumbnail,
});

/**
 * Figma 32:2016: kepala + kolom cari sebaris, saringan di antara dua garis, lalu kisi dan kolom samping.
 * "Kabar bencana" berisi rilis resmi PVMBG (laporan khusus) dari backend, terbaru lebih dulu.
 */
export function DaftarArtikel({
  kepala,
  samping,
}: {
  kepala: ReactNode;
  samping: ReactNode;
}) {
  // Tautan "Semua kabar" di beranda membuka halaman ini dengan ?kategori=kabar.
  const awal =
    useSearchParams().get("kategori") === "kabar" ? "Kabar bencana" : "Semua";
  const [kategori, setKategori] = useState<(typeof KATEGORI)[number]>(awal);
  const [bahaya, setBahaya] = useState<BahayaArtikel | null>(null);
  const [cari, setCari] = useState("");

  const laporan = useData(muatLaporanKhusus, "kabar:laporan-khusus:1");
  const [tambahan, setTambahan] = useState<LaporanKhususRingkas[]>([]);
  const [halaman, setHalaman] = useState(1);
  const [memuatLagi, setMemuatLagi] = useState(false);
  const [galatLagi, setGalatLagi] = useState<string | null>(null);

  const totalHalaman =
    laporan.status === "berhasil" ? laporan.hasil.data.totalHalaman : 1;

  const tampil = useMemo(() => {
    const kata = cari.trim().toLowerCase();
    const kabar =
      laporan.status === "berhasil"
        ? [...laporan.hasil.data.item, ...tambahan].map(dariLaporan)
        : [];
    return [...kabar, ...KARTU_ARTIKEL].filter(
      (k) =>
        (kategori === "Semua" || k.kategori === kategori) &&
        (!bahaya || k.bahaya === bahaya) &&
        (!kata || `${k.judul} ${k.ringkas}`.toLowerCase().includes(kata)),
    );
  }, [laporan, tambahan, kategori, bahaya, cari]);

  async function muatBerikutnya() {
    setMemuatLagi(true);
    setGalatLagi(null);
    try {
      const r = await api.kabar.laporanKhusus(halaman + 1);
      setTambahan((t) => [...t, ...r.data.item]);
      setHalaman((h) => h + 1);
    } catch (e) {
      setGalatLagi(
        e instanceof Error ? e.message : "Kabar berikutnya belum bisa dimuat.",
      );
    } finally {
      setMemuatLagi(false);
    }
  }

  const tampilkanKabar = kategori === "Semua" || kategori === "Kabar bencana";

  return (
    <>
      <div className={css.kepalaBaris}>
        {kepala}
        <label className={css.cari}>
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Cari kabar atau artikel</span>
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
            {kategori} · {tampil.length}{" "}
            {kategori === "Kabar bencana" ? "kabar" : "tulisan"}
          </p>

          {tampilkanKabar && laporan.status === "gagal" && (
            <p className={css.kosong} role="alert">
              Kabar resmi PVMBG belum bisa dimuat. {laporan.galat.message}{" "}
              <button
                type="button"
                className={css.tombolTeks}
                onClick={laporan.ulangi}
              >
                Coba lagi
              </button>
            </p>
          )}

          {tampil.length === 0 ? (
            tampilkanKabar && laporan.status === "memuat" ? (
              <div
                className={css.kerangkaKisi}
                aria-busy="true"
                aria-label="Memuat kabar"
              />
            ) : (
              <p className={css.kosong}>
                Belum ada tulisan yang cocok. Coba kata lain atau hapus
                saringan.
              </p>
            )
          ) : (
            <ul className={css.kisi} data-kartu-grup>
              {tampil.map((k, i) => (
                <li key={k.kunci}>
                  <Link href={k.href} className={css.kartu} data-kartu-hover>
                    <Sampul bahaya={k.bahaya} nada={i} kunci={k.kunci} gambar={k.gambar} />
                    <span className={css.kartuIsi}>
                      <span className={css.alisAksen}>{k.alis}</span>
                      <span className={css.kartuJudul}>{k.judul}</span>
                      <span className={css.kartuRingkas}>{k.ringkas}</span>
                      <span className={css.alis}>{k.kaki}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {kategori === "Kabar bencana" &&
            laporan.status === "berhasil" &&
            halaman < totalHalaman && (
              <div className={css.muatLagi}>
                <button
                  type="button"
                  className={css.tombolGaris}
                  onClick={muatBerikutnya}
                  disabled={memuatLagi}
                >
                  {memuatLagi ? "Memuat…" : "Muat kabar lebih lama"}
                  <Plus size={18} aria-hidden="true" />
                </button>
                {galatLagi && <p role="alert">{galatLagi}</p>}
              </div>
            )}

          {tampilkanKabar && laporan.status === "berhasil" && (
            <Atribusi meta={laporan.hasil.meta} />
          )}
        </div>
        {samping}
      </div>
    </>
  );
}
