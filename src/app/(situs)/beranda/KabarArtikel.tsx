"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { hurufJudul, ROMAWI } from "@/klien/format";
import { gabungMeta, metaDari } from "@/klien/meta";
import { useData } from "@/klien/useData";
import { Atribusi } from "@/komponen/Atribusi";
import { JudulPerKata } from "@/komponen/JudulPerKata";
import { ARTIKEL, tanggal, type BahayaArtikel } from "../artikel/konten";
import { Sampul } from "../artikel/Sampul";
import { magnitudo, rapikanLokasi } from "../gempa/format-gempa";
import {
  bahayaLaporan,
  judulLaporan,
  nomorLaporan,
  tanggalLaporan,
} from "../artikel/kabar";
import {
  diAtasNormal,
  muatGempa,
  muatGerakanTanah,
  muatGunung,
  muatKabarTerbaru,
  muatLaporanKhusus,
} from "./data";
import css from "./beranda.module.css";

type Kategori = "Kabar bencana" | "Strategi warga" | "Edukasi";
type Butir = {
  kunci: string;
  kategori: Kategori;
  bahaya: BahayaArtikel;
  judul: string;
  ringkas: string;
  meta: string;
  menit?: number;
  href: string;
  /** Foto resmi PVMBG dari kejadian ini (proxy /api/gambar), bila ada. */
  gambar?: string | null;
};

const CHIP = ["Semua", "Kabar bencana", "Strategi warga", "Edukasi"] as const;
const formatTgl = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});
const formatTglKalender = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const tgl = (iso: string | null | undefined) => {
  if (!iso) return null;
  // Tanggal kalender "YYYY-MM-DD" dibaca di UTC agar tidak bergeser hari di zona waktu perangkat mana pun.
  if (iso.length === 10) {
    const k = new Date(`${iso}T00:00:00Z`);
    return Number.isNaN(k.getTime()) ? null : formatTglKalender.format(k);
  }
  const t = new Date(iso);
  return Number.isNaN(t.getTime()) ? null : formatTgl.format(t);
};

const ARTIKEL_BUTIR: Butir[] = ARTIKEL.map((a) => ({
  kunci: a.slug,
  kategori: a.kategori,
  bahaya: a.bahaya,
  judul: a.judul,
  ringkas: a.ringkas,
  meta: `${tanggal(a.terbit)} · Tim Lentera Bumi`,
  menit: a.menit,
  href: `/artikel/${a.slug}`,
}));

/**
 * Kabar & artikel. "Kabar bencana" berisi rilis resmi PVMBG (laporan khusus), letusan terbaru, dan
 * data MAGMA saat ini (status gunung, kajian gempa, tanggapan gerakan tanah), tanpa kalimat tambahan
 * yang tidak ada di sumber. Strategi warga dan
 * Edukasi adalah artikel Tim Lentera Bumi.
 */
export function KabarArtikel() {
  const [chip, setChip] = useState<(typeof CHIP)[number]>("Semua");
  const gunung = useData(muatGunung, "gunung:semua");
  const gempa = useData(muatGempa, "gempa:halaman-1");
  const tanah = useData(muatGerakanTanah, "gerakan-tanah:halaman-1");
  const laporan = useData(muatLaporanKhusus, "kabar:laporan-khusus:1");
  const terbaru = useData(muatKabarTerbaru, "kabar:terbaru");

  const kabar: Butir[] = [];
  // Rilis resmi PVMBG paling atas: inilah "berita" dari sumber, dengan halaman baca sendiri.
  if (laporan.status === "berhasil") {
    for (const l of laporan.hasil.data.item.slice(0, 2)) {
      kabar.push({
        kunci: `l-${l.id}`,
        kategori: "Kabar bencana",
        bahaya: bahayaLaporan(l),
        judul: judulLaporan(l),
        ringkas:
          [
            nomorLaporan(l.nomorSurat),
            l.gunung ? `Gunung ${l.gunung.nama}` : null,
          ]
            .filter(Boolean)
            .join(" · ") || "Laporan khusus PVMBG",
        meta: `${tanggalLaporan(l.tanggal)} · PVMBG`,
        href: `/kabar/${encodeURIComponent(l.route)}`,
        gambar: l.thumbnail,
      });
    }
  }
  if (terbaru.status === "berhasil" && terbaru.hasil.data.letusanTerbaru[0]) {
    const v = terbaru.hasil.data.letusanTerbaru[0];
    kabar.push({
      kunci: `v-${v.id}`,
      kategori: "Kabar bencana",
      bahaya: "gunung",
      judul: `Erupsi ${v.namaGunung}, ${v.waktu.lokal.slice(11, 16)} ${v.waktu.zona}`,
      ringkas: v.visual ?? v.tingkatAktivitas ?? "",
      meta: `${tgl(v.waktu.iso) ?? v.waktu.lokal.slice(0, 10)} · PVMBG`,
      href: `/gunung-api/${encodeURIComponent(v.kodeGunung)}`,
      gambar: v.foto ?? null,
    });
  }
  if (gunung.status === "berhasil") {
    for (const g of diAtasNormal(gunung.hasil.data).slice(0, 1)) {
      kabar.push({
        kunci: `g-${g.kode ?? g.nama}`,
        kategori: "Kabar bencana",
        bahaya: "gunung",
        judul: `${g.nama} berstatus Level ${ROMAWI[g.level.angka]} (${g.level.label})`,
        ringkas: `${hurufJudul(g.kabupaten)}, ${hurufJudul(g.provinsi)}. Rekomendasi resmi dan radius bahaya ada di halaman gunung ini.`,
        meta: `${g.berlakuSejak ? `${tgl(g.berlakuSejak)} · ` : ""}PVMBG`,
        href: g.kode
          ? `/gunung-api/${encodeURIComponent(g.kode)}`
          : "/gunung-api",
      });
    }
  }
  if (gempa.status === "berhasil" && gempa.hasil.data.item[0]) {
    const e = gempa.hasil.data.item[0];
    kabar.push({
      kunci: `e-${e.id}`,
      kategori: "Kabar bencana",
      bahaya: "gempa",
      judul: `Gempa M${magnitudo(e.magnitudo)} ${rapikanLokasi(e.kotaTerdekat || e.lokasi)}, ${
        e.berpotensiTsunami ? "berpotensi tsunami" : "tidak berpotensi tsunami"
      }`,
      ringkas: rapikanLokasi(e.lokasi),
      meta: `${tgl(e.waktuKejadian.iso) ?? e.waktuKejadian.lokal.slice(0, 10)} · Badan Geologi`,
      href: `/gempa/${encodeURIComponent(e.id)}`,
      gambar: e.peta,
    });
  }
  if (tanah.status === "berhasil" && tanah.hasil.data.item[0]) {
    const t = tanah.hasil.data.item[0];
    kabar.push({
      kunci: `t-${t.id}`,
      kategori: "Kabar bencana",
      bahaya: "longsor",
      judul: t.judul,
      ringkas: t.deskripsi,
      meta: `${tgl(t.waktu.iso) ?? t.waktu.lokal.slice(0, 10)} · PVMBG`,
      href: `/gerakan-tanah/${encodeURIComponent(t.id)}`,
      gambar: t.foto,
    });
  }

  const edukasi = ARTIKEL_BUTIR.filter((a) => a.kategori === "Edukasi");
  const semua = [...kabar, ...edukasi];
  const tampil =
    chip === "Semua"
      ? semua
      : [...kabar, ...ARTIKEL_BUTIR].filter((b) => b.kategori === chip);
  const [utama, ...lain] = tampil;
  const metaKabar = gabungMeta([gunung, gempa, tanah, laporan, terbaru].map(metaDari));

  return (
    <>
      <div className={css.kepalaBagian}>
        <JudulPerKata id="judul-artikel" className={css.judulXL} data-lebar="760" aksen="cara menghadapinya">
          {"Kabar terbaru, dan cara menghadapinya."}
        </JudulPerKata>
        <div className={css.kabarKanan}>
          <p>
            Kabar dikurasi dari rilis resmi Badan Geologi, PVMBG, dan BNPB,
            selalu dengan tautan ke sumber aslinya.
          </p>
          <div className={css.chipBaris} role="group" aria-label="Saring kabar">
            {CHIP.map((c) => (
              <button
                key={c}
                type="button"
                className={css.chip}
                aria-pressed={chip === c}
                onClick={() => setChip(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={css.kabarTata}>
        {utama ? (
          <Link href={utama.href} className={css.kartuArtikelUtama} data-kartu-hover>
            <Sampul bahaya={utama.bahaya} nada={2} besar kunci={utama.kunci} gambar={utama.gambar} />
            <span className={css.kartuArtikelIsi}>
              <span className={css.monoAksen}>
                {utama.kategori}
                {utama.menit ? ` · ${utama.menit} menit baca` : ""}
              </span>
              <span className={css.judulM}>{utama.judul}</span>
              <span className={css.kecil}>{utama.ringkas}</span>
              <span className={css.mono}>{utama.meta}</span>
            </span>
          </Link>
        ) : (
          <div className={css.kerangkaKotak} aria-busy="true" />
        )}
        <div className={css.kabarDaftar}>
          <p className={css.kabarDaftarKepala}>
            <span>Terbaru</span>
            {gunung.status === "berhasil" && <span>Data MAGMA saat ini</span>}
          </p>
          <ul>
            {lain.slice(0, 4).map((b, i) => (
              <li key={b.kunci}>
                <Link href={b.href} className={css.barisArtikel}>
                  <span className={css.sampulKecil}>
                    <Sampul bahaya={b.bahaya} nada={i + 1} kunci={b.kunci} gambar={b.gambar} />
                  </span>
                  <span className={css.barisArtikelIsi}>
                    <span className={css.monoAksen}>{b.kategori}</span>
                    <span className={css.labelKuat}>{b.judul}</span>
                    <span className={css.mono}>{b.meta}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/artikel?kategori=kabar" className={css.tautanBatas}>
            Semua kabar <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
      {/* Atribusi wajib (Ketentuan Teknis 8.1, 8.4): satu bar untuk kelima sumber kabar MAGMA di atas. */}
      {metaKabar && <Atribusi meta={metaKabar} />}

      <div className={css.strategi}>
        <div className={css.strategiKepala}>
          <div>
            <h3 className={css.judulM}>Strategi warga</h3>
            <p>
              Langkah praktis yang bisa dilakukan keluarga dan RT, bukan hanya
              menunggu instruksi.
            </p>
          </div>
          <Link href="/artikel" className={css.tombolGaris}>
            Semua strategi <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <ul className={css.strategiDaftar} data-kartu-grup>
          {ARTIKEL.map((a, i) => (
            <li key={a.slug}>
              <Link href={`/artikel/${a.slug}`} className={css.kartuArtikel} data-kartu-hover>
                <Sampul bahaya={a.bahaya} nada={i} kunci={a.slug} />
                <span className={css.kartuArtikelIsi}>
                  <span className={css.monoAksen}>
                    {a.kategori} · {a.menit} menit
                  </span>
                  <span className={css.judulS}>{a.judul}</span>
                  <span className={css.kecil}>{a.ringkas}</span>
                  <span className={css.mono}>
                    Ditinjau dari {a.ditinjauDari}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
