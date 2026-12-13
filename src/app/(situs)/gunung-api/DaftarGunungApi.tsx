"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { ArrowRight, ChevronDown, ChevronRight, Clock, Database, List, Map as IkonPeta, Search } from "lucide-react";
import { TautanMagma, LABEL_ARSIP } from "@/komponen/Atribusi";
import type { GunungApiRingkas, Level } from "@/kontrak";
import { hurufJudul, ROMAWI } from "@/klien/format";
import { useData } from "@/klien/useData";
import { BadgeLevel } from "@/komponen/BadgeLevel";
import { JudulPerKata } from "@/komponen/JudulPerKata";
import { SkalaLevel } from "@/komponen/SkalaLevel";
import { ringkasRekomendasi } from "../beranda/KartuGunungApi";
import { jamDiperbarui, muatDetail, muatGunung, waktuLengkap } from "../beranda/data";
import { PetaGunungLeaflet } from "./PetaGunungLeaflet";
import css from "./daftar.module.css";

type Angka = 1 | 2 | 3 | 4;
const LABEL = { 4: "Awas", 3: "Siaga", 2: "Waspada", 1: "Normal" } as const;
const ANGKA: Angka[] = [4, 3, 2, 1];
const contohLevel = (angka: Angka): Level => ({ angka, label: LABEL[angka], teks: LABEL[angka] });

/** Arti tiap level, diringkas dari keterangan resmi PVMBG (Figma 3.0 · 03 Gunung Api, kartu statistik). */
const ARTI: Record<Angka, string> = {
  4: "Erupsi sedang terjadi atau sangat mungkin. Warga di zona bahaya wajib mengungsi.",
  3: "Aktivitas meningkat tajam, erupsi bisa terjadi. Kosongkan radius yang ditetapkan.",
  2: "Ada peningkatan aktivitas. Jangan mendekati kawah, tetap ikuti kabar resmi.",
  1: "Aktivitas dasar. Tetap patuhi larangan mendekati kawah aktif.",
};

/** Waspada ditampilkan empat dulu; Normal disembunyikan sampai diminta (tanpa memuat detail tiap gunung). */
const AWAL_WASPADA = 4;

type Urut = "level" | "nama" | "terbaru";
/** Saringan chip: semua di atas Normal (bawaan), satu level, atau semua termasuk Normal. */
type Saring = "atas" | "semua" | Angka;

const formatTanggal = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
function tanggalBerlaku(iso: string | null) {
  if (!iso) return "–";
  const t = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(t.getTime()) ? iso : formatTanggal.format(t);
}

/** Level/Meter: empat ruas, yang menyala sebanyak angka level. Dekoratif; level tertulis di sebelahnya. */
function Meter({ n }: { n: Angka }) {
  return (
    <span className={css.meter} data-level={n} aria-hidden="true">
      {[1, 2, 3, 4].map((i) => (
        <span key={i} data-nyala={i <= n || undefined} />
      ))}
    </span>
  );
}

export function DaftarGunungApi() {
  const data = useData(muatGunung, "gunung:semua");
  const [cari, setCari] = useState("");
  const [saring, setSaring] = useState<Saring>("atas");
  const [urut, setUrut] = useState<Urut>("level");
  const [tampilan, setTampilan] = useState<"daftar" | "peta">("daftar");
  const [buka, setBuka] = useState<Partial<Record<Angka, boolean>>>({});
  const idCari = useId();

  const semua = useMemo(() => (data.status === "berhasil" ? data.hasil.data : []), [data]);
  const hitung = (n: Angka) => semua.filter((g) => g.level.angka === n).length;
  const atasNormal = semua.filter((g) => g.level.angka > 1).length;

  const kunci = cari.trim().toLowerCase();
  const tersaring = semua.filter(
    (g) =>
      !kunci ||
      g.nama.toLowerCase().includes(kunci) ||
      g.kabupaten.toLowerCase().includes(kunci) ||
      g.provinsi.toLowerCase().includes(kunci),
  );
  const pembanding = (a: GunungApiRingkas, b: GunungApiRingkas) =>
    urut === "terbaru"
      ? (b.berlakuSejak ?? "").localeCompare(a.berlakuSejak ?? "") || a.nama.localeCompare(b.nama, "id")
      : a.nama.localeCompare(b.nama, "id");
  const levelTampil: Angka[] = typeof saring === "number" ? [saring] : ANGKA;
  // Level yang benar-benar diminta saringan: "Di atas Normal" tidak memuat Level I. Dipakai peta dan urutan A–Z;
  // daftar per level tetap menampilkan baris Normal yang tertutup.
  const levelDiminta: Angka[] = saring === "atas" ? [4, 3, 2] : levelTampil;
  const urutNama = tersaring
    .filter((g) => levelDiminta.includes(g.level.angka as Angka))
    .sort((a, b) => a.nama.localeCompare(b.nama, "id"));

  const meta = data.status === "berhasil" ? data.hasil.meta : null;
  const jam = meta ? jamDiperbarui(meta.diperbaruiSumber ?? meta.diambil) : null;
  const diperbarui = meta ? waktuLengkap(meta.diperbaruiSumber ?? meta.diambil) : null;
  const angka = (n: number) => (data.status === "berhasil" ? n : "–");

  const chip: { nilai: Saring; label: string; jumlah: number }[] = [
    { nilai: "atas", label: "Di atas Normal", jumlah: atasNormal },
    ...([4, 3, 2] as Angka[]).filter((n) => n !== 4 || hitung(4) > 0).map((n) => ({ nilai: n, label: LABEL[n], jumlah: hitung(n) })),
    { nilai: "semua", label: "Semua", jumlah: semua.length },
  ];

  return (
    <div className={css.halaman} data-penuh>
      {/* ───── Kepala (Figma 3.0 · 03 Gunung Api) ───── */}
      <section className={css.kepala} aria-labelledby="judul-gunung">
        <div className={css.bingkai}>
          <nav aria-label="Lokasi halaman" className={css.remah}>
            <Link href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Gunung Api</span>
          </nav>
          <div className={css.kepalaTata}>
            <div className={css.kepalaKiri}>
              <JudulPerKata as="h1" saatMuat id="judul-gunung" className={css.judulXL}>
                {"Gunung Api"}
              </JudulPerKata>
              <p className={css.lead}>
                Status {semua.length > 0 ? semua.length : "semua"} gunung api di Indonesia, persis seperti yang
                ditetapkan PVMBG. Pilih gunung untuk melihat rekomendasi radius dan laporan pengamatan harian.
              </p>
            </div>
            {jam && (
              <p className={css.diperbarui}>
                <Clock size={16} aria-hidden="true" /> Diperbarui {jam}
              </p>
            )}
          </div>

          {/* Sebaran level dalam satu batang (arah desain 4.0). Jumlahnya tertulis di kartu di bawah. */}
          {data.status === "berhasil" && (
            <div className={css.skala}>
              <SkalaLevel jumlah={[hitung(1), hitung(2), hitung(3), hitung(4)]} legenda={false} />
            </div>
          )}

          <ul className={css.statistik} aria-label="Jumlah gunung api per level">
            {ANGKA.map((n) => (
              <li key={n} data-level={n}>
                <span className={css.statistikAtas}>
                  <span className={css.statistikAngka}>{angka(hitung(n))}</span>
                  <Meter n={n} />
                </span>
                <BadgeLevel level={contohLevel(n)} />
                <p>{ARTI[n]}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───── Saringan ───── */}
      <div className={css.filterBagian}>
        <div className={css.bingkai}>
          <div className={css.filter} role="search">
            <label className={css.kolomCari} htmlFor={idCari}>
              <Search size={18} aria-hidden="true" />
              <span className="sr-only">Cari nama gunung atau provinsi</span>
              <input
                id={idCari}
                type="search"
                placeholder="Cari nama gunung atau provinsi"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                autoComplete="off"
              />
            </label>
            <div className={css.chipBaris} role="group" aria-label="Saring menurut level">
              {chip.map((c) => (
                <button
                  key={String(c.nilai)}
                  type="button"
                  className={css.chip}
                  aria-pressed={saring === c.nilai}
                  onClick={() => setSaring(c.nilai)}
                >
                  {c.label} · {angka(c.jumlah)}
                </button>
              ))}
            </div>
            <span className={css.pengisi} aria-hidden="true" />
            <label className={css.pilih}>
              <span className="sr-only">Urutan</span>
              <select value={urut} onChange={(e) => setUrut(e.target.value as Urut)}>
                <option value="level">Urut: level tertinggi</option>
                <option value="nama">Urut: nama A–Z</option>
                <option value="terbaru">Urut: status terbaru</option>
              </select>
              <ChevronDown size={18} aria-hidden="true" />
            </label>
            <div className={css.saklar} role="group" aria-label="Tampilan">
              <button type="button" aria-pressed={tampilan === "daftar"} onClick={() => setTampilan("daftar")}>
                <List size={16} aria-hidden="true" /> Daftar
              </button>
              <button type="button" aria-pressed={tampilan === "peta"} onClick={() => setTampilan("peta")}>
                <IkonPeta size={16} aria-hidden="true" /> Peta
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ───── Daftar per level ───── */}
      <section className={css.daftarBagian} aria-label="Daftar gunung api">
        <div className={css.bingkai}>
          {data.status === "memuat" && (
            <ul className={css.kisi} aria-busy="true" aria-label="Memuat daftar gunung api">
              {[0, 1, 2, 3].map((i) => (
                <li key={i} className={css.kerangka} />
              ))}
            </ul>
          )}

          {data.status === "gagal" && (
            <div className={css.gagal} role="alert">
              <p>{data.galat.message}</p>
              <button type="button" className={css.tombolSekunder} onClick={data.ulangi}>
                Coba lagi
              </button>
            </div>
          )}

          {data.status === "berhasil" && tersaring.length === 0 && (
            <p className={css.kosong} role="status">
              Tidak ada gunung api yang cocok dengan pencarian ini.
            </p>
          )}

          {data.status === "berhasil" && tampilan === "peta" && tersaring.length > 0 && (
            <PetaGunung gunung={tersaring.filter((g) => levelDiminta.includes(g.level.angka as Angka))} />
          )}

          {/* Urut nama A–Z: satu daftar lintas level (level tetap tampil di tiap baris). */}
          {data.status === "berhasil" && tampilan === "daftar" && urut === "nama" && urutNama.length > 0 && (
            <section className={css.grup} aria-labelledby="grup-nama">
              <div className={css.grupKepala}>
                <h2 id="grup-nama" className={css.judulS}>
                  Semua gunung sesuai saringan, A–Z
                </h2>
                <span className={css.grupJumlah}>{urutNama.length} gunung</span>
              </div>
              <div className={css.tabel}>
                <div className={css.tabelKepala} aria-hidden="true">
                  <span>Gunung</span>
                  <span>Level</span>
                  <span>Berlaku sejak</span>
                  <span>Rekomendasi PVMBG</span>
                  <span>Laporan</span>
                </div>
                <ul data-kartu-grup>
                  {urutNama.map((g) => (
                    <li key={g.kode ?? g.nama}>
                      <BarisGunung g={g} waktu={jam} tanpaRekomendasi={g.level.angka === 1} />
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {data.status === "berhasil" &&
            tampilan === "daftar" &&
            urut !== "nama" &&
            levelTampil.map((n) => {
              const grup = tersaring.filter((g) => g.level.angka === n).sort(pembanding);
              if (grup.length === 0) return null;
              const terbuka = Boolean(kunci) || saring === "semua" || saring === n || buka[n];
              const batas = n === 1 ? (terbuka ? grup.length : 0) : n === 2 && !terbuka ? AWAL_WASPADA : grup.length;
              const tampil = grup.slice(0, batas);
              const sisa = grup.length - tampil.length;

              // Normal tertutup: satu baris ringkas dengan tombol buka (Figma 3.0).
              if (n === 1 && tampil.length === 0) {
                return (
                  <section key={n} className={css.grupTutup} aria-labelledby="grup-1">
                    <Meter n={1} />
                    <h2 id="grup-1" className={css.grupJudulKecil}>
                      Level {ROMAWI[1]} · {LABEL[1]}
                    </h2>
                    <span className={css.grupJumlah}>{grup.length} gunung</span>
                    <span className={css.pengisi} aria-hidden="true" />
                    <button type="button" className={css.tombolTeks} onClick={() => setBuka((b) => ({ ...b, 1: true }))}>
                      Lihat daftar lengkap <ChevronDown size={18} aria-hidden="true" />
                    </button>
                  </section>
                );
              }

              return (
                <section key={n} className={css.grup} aria-labelledby={`grup-${n}`}>
                  <div className={css.grupKepala}>
                    <Meter n={n} />
                    <JudulPerKata id={`grup-${n}`} className={css.judulS}>
                      {`Level ${ROMAWI[n]} · ${LABEL[n]}`}
                    </JudulPerKata>
                    <span className={css.grupJumlah}>{grup.length} gunung</span>
                  </div>
                  <div className={css.tabel}>
                    <div className={css.tabelKepala} aria-hidden="true">
                      <span>Gunung</span>
                      <span>Level</span>
                      <span>Berlaku sejak</span>
                      <span>Rekomendasi PVMBG</span>
                      <span>Laporan</span>
                    </div>
                    <ul data-kartu-grup>
                      {tampil.map((g) => (
                        <li key={g.kode ?? g.nama}>
                          <BarisGunung g={g} waktu={jam} tanpaRekomendasi={n === 1} />
                        </li>
                      ))}
                    </ul>
                  </div>
                  {sisa > 0 && (
                    <button
                      type="button"
                      className={css.tombolTeks}
                      onClick={() => setBuka((b) => ({ ...b, [n]: true }))}
                    >
                      Tampilkan {sisa} gunung lainnya <ArrowRight size={18} aria-hidden="true" />
                    </button>
                  )}
                </section>
              );
            })}

          {meta && (
            <div className={css.atribusi}>
              <Database size={18} aria-hidden="true" />
              <p>
                Sumber: {meta.sumber}
                {diperbarui && ` · diperbarui ${diperbarui.replace(" · ", ", ")}`}. Lentera Bumi bukan kanal peringatan
                resmi PVMBG.
                <TautanMagma href={meta.tautanSumber} />
              </p>
              {meta.basi && <span className={css.chipGaris}>{LABEL_ARSIP}</span>}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

/**
 * Satu baris tabel gunung api (Figma 3.0). Rekomendasi diambil dari laporan terakhir gunung itu,
 * disalin apa adanya lalu dipotong satu butir; Normal tidak memuat detail agar daftar panjang tetap ringan.
 */
function BarisGunung({ g, waktu, tanpaRekomendasi }: { g: GunungApiRingkas; waktu: string | null; tanpaRekomendasi: boolean }) {
  const muat = !tanpaRekomendasi && g.kode;
  const detail = useData(
    () => (muat ? muatDetail(g.kode as string) : Promise.reject(new Error("tidak dimuat"))),
    muat ? `gunung:${g.kode}` : `gunung-tanpa:${g.nama}`,
  );
  const rekomendasi =
    detail.status === "berhasil" ? ringkasRekomendasi(detail.hasil.data.laporanTerakhir.rekomendasiHtml) : null;
  const pengganti =
    tanpaRekomendasi || detail.status === "gagal" ? "Buka untuk membaca rekomendasi resmi PVMBG." : "Memuat rekomendasi…";
  return (
    <Link href={g.kode ? `/gunung-api/${encodeURIComponent(g.kode)}` : "/gunung-api"} className={css.baris}>
      <span className={css.barisGunung}>
        <span className={css.barisNama}>{g.nama}</span>
        <span className={css.barisWilayah}>{hurufJudul(g.provinsi)}</span>
      </span>
      <span className={css.barisLevel}>
        <BadgeLevel level={g.level} />
      </span>
      <span className={css.barisSejak}>
        <span className={css.labelHP}>Berlaku sejak </span>
        {tanggalBerlaku(g.berlakuSejak)}
      </span>
      <span className={css.barisRekomendasi}>{rekomendasi ?? pengganti}</span>
      <span className={css.barisWaktu}>
        {waktu ?? ""}
        <ChevronRight size={18} aria-hidden="true" />
      </span>
    </Link>
  );
}

/** Tampilan peta: peta OSM dengan penanda dari koordinat MAGMA; ketuk penanda untuk detail gunungnya. */
function PetaGunung({ gunung }: { gunung: GunungApiRingkas[] }) {
  return (
    <figure className={css.petaKartu}>
      <PetaGunungLeaflet gunung={gunung} />
      <figcaption className={css.legenda}>
        {ANGKA.map((n) => (
          <span key={n}>
            <span className={css.titikLegenda} data-level={n} aria-hidden="true" />
            Level {ROMAWI[n]} · {LABEL[n]}
          </span>
        ))}
        <span className={css.mono}>{gunung.length} gunung api · ketuk penanda untuk detail</span>
      </figcaption>
    </figure>
  );
}
