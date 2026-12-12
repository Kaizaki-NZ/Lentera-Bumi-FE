"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  Database,
  List,
  Map as IkonPeta,
  Search,
} from "lucide-react";
import type { GunungApiRingkas, Level } from "@/kontrak";
import { hurufJudul, ROMAWI } from "@/klien/format";
import { useData } from "@/klien/useData";
import { BadgeLevel } from "@/komponen/BadgeLevel";
import { KartuGunungApi } from "../beranda/KartuGunungApi";
import { jamDiperbarui, muatGunung, waktuLengkap } from "../beranda/data";
import { PetaGunungLeaflet } from "./PetaGunungLeaflet";
import css from "./daftar.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";

type Angka = 1 | 2 | 3 | 4;
const LABEL = { 4: "Awas", 3: "Siaga", 2: "Waspada", 1: "Normal" } as const;
const ANGKA: Angka[] = [4, 3, 2, 1];
const contohLevel = (angka: Angka): Level => ({
  angka,
  label: LABEL[angka],
  teks: LABEL[angka],
});

const ARTI: { angka: 1 | 2 | 3 | 4; teks: string }[] = [
  {
    angka: 4,
    teks: "Awas. Erupsi sedang atau segera terjadi. Wajib mengungsi dari zona bahaya.",
  },
  {
    angka: 3,
    teks: "Siaga. Aktivitas meningkat tajam, erupsi mungkin terjadi. Siapkan evakuasi.",
  },
  {
    angka: 2,
    teks: "Waspada. Aktivitas di atas normal. Hindari kawah dan radius yang ditetapkan.",
  },
  {
    angka: 1,
    teks: "Normal. Tidak ada gejala peningkatan. Tetap patuhi aturan pendakian.",
  },
];

/** Waspada ditampilkan empat dulu; Normal disembunyikan sampai diminta (tanpa memuat detail tiap gunung). */
const AWAL_WASPADA = 4;

type Urut = "level" | "nama" | "terbaru";

export function DaftarGunungApi() {
  const data = useData(muatGunung, "gunung:semua");
  const [cari, setCari] = useState("");
  const [provinsi, setProvinsi] = useState("");
  const [urut, setUrut] = useState<Urut>("level");
  const [tampilan, setTampilan] = useState<"kartu" | "peta">("kartu");
  const [buka, setBuka] = useState<Partial<Record<Angka, boolean>>>({});
  const idCari = useId();

  const semua = useMemo(
    () => (data.status === "berhasil" ? data.hasil.data : []),
    [data],
  );
  const daftarProvinsi = useMemo(
    () =>
      [...new Set(semua.map((g) => hurufJudul(g.provinsi)))].sort((a, b) =>
        a.localeCompare(b, "id"),
      ),
    [semua],
  );
  const hitung = (n: Angka) => semua.filter((g) => g.level.angka === n).length;

  const kunci = cari.trim().toLowerCase();
  const tersaring = semua.filter(
    (g) =>
      (!kunci ||
        g.nama.toLowerCase().includes(kunci) ||
        g.kabupaten.toLowerCase().includes(kunci)) &&
      (!provinsi || hurufJudul(g.provinsi) === provinsi),
  );
  const pembanding = (a: GunungApiRingkas, b: GunungApiRingkas) =>
    urut === "terbaru"
      ? (b.berlakuSejak ?? "").localeCompare(a.berlakuSejak ?? "") ||
        a.nama.localeCompare(b.nama, "id")
      : a.nama.localeCompare(b.nama, "id");
  const adaSaringan = Boolean(kunci || provinsi);

  const meta = data.status === "berhasil" ? data.hasil.meta : null;
  const jam = meta
    ? jamDiperbarui(meta.diperbaruiSumber ?? meta.diambil)
    : null;
  const diperbarui = meta
    ? waktuLengkap(meta.diperbaruiSumber ?? meta.diambil)
    : null;

  return (
    <div className={css.halaman} data-penuh>
      {/* ───── Kepala ───── */}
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
                Status {semua.length > 0 ? semua.length : "semua"} gunung api
                aktif di Indonesia, persis seperti yang ditetapkan PVMBG. Pilih
                gunung untuk melihat rekomendasi radius aman dan laporan harian.
              </p>
              <dl className={css.hitungan}>
                {ANGKA.map((n) => (
                  <div key={n} data-level={n}>
                    <dt>
                      Level {ROMAWI[n]} · {LABEL[n]}
                    </dt>
                    <dd>{data.status === "berhasil" ? hitung(n) : "–"}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <aside className={css.arti} aria-labelledby="judul-arti">
              <JudulPerKata id="judul-arti" className={css.judulS}>
                {"Apa arti tiap level?"}
              </JudulPerKata>
              <ul>
                {ARTI.map((a) => (
                  <li key={a.angka}>
                    <BadgeLevel level={contohLevel(a.angka)} />
                    <p>{a.teks}</p>
                  </li>
                ))}
              </ul>
              <p className={css.mono}>Ringkasan dari keterangan resmi PVMBG.</p>
            </aside>
          </div>
        </div>
      </section>

      {/* ───── Filter ───── */}
      <div className={css.filterBagian}>
        <div className={css.bingkai}>
          <div className={css.filter} role="search">
            <label className={css.kolomCari} htmlFor={idCari}>
              <Search size={18} aria-hidden="true" />
              <span className="sr-only">Cari nama gunung</span>
              <input
                id={idCari}
                type="search"
                placeholder="Cari nama gunung"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                autoComplete="off"
              />
            </label>
            <label className={css.pilih}>
              <span className="sr-only">Provinsi</span>
              <select
                value={provinsi}
                onChange={(e) => setProvinsi(e.target.value)}
              >
                <option value="">Semua provinsi</option>
                {daftarProvinsi.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <ChevronDown size={18} aria-hidden="true" />
            </label>
            <label className={css.pilih}>
              <span className="sr-only">Urutan</span>
              <select
                value={urut}
                onChange={(e) => setUrut(e.target.value as Urut)}
              >
                <option value="level">Urut: level tertinggi</option>
                <option value="nama">Urut: nama A–Z</option>
                <option value="terbaru">Urut: status terbaru</option>
              </select>
              <ChevronDown size={18} aria-hidden="true" />
            </label>
            <span className={css.pengisi} aria-hidden="true" />
            <div className={css.saklar} role="group" aria-label="Tampilan">
              <button
                type="button"
                aria-pressed={tampilan === "kartu"}
                onClick={() => setTampilan("kartu")}
              >
                <List size={16} aria-hidden="true" /> Kartu
              </button>
              <button
                type="button"
                aria-pressed={tampilan === "peta"}
                onClick={() => setTampilan("peta")}
              >
                <IkonPeta size={16} aria-hidden="true" /> Peta
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ───── Daftar ───── */}
      <section className={css.daftarBagian} aria-label="Daftar gunung api">
        <div className={css.bingkai}>
          {data.status === "memuat" && (
            <ul
              className={css.kisi}
              aria-busy="true"
              aria-label="Memuat daftar gunung api"
            >
              {[0, 1, 2, 3].map((i) => (
                <li key={i} className={css.kerangka} />
              ))}
            </ul>
          )}

          {data.status === "gagal" && (
            <div className={css.gagal} role="alert">
              <p>{data.galat.message}</p>
              <button
                type="button"
                className={css.tombolSekunder}
                onClick={data.ulangi}
              >
                Coba lagi
              </button>
            </div>
          )}

          {data.status === "berhasil" && tersaring.length === 0 && (
            <p className={css.kosong} role="status">
              Tidak ada gunung api yang cocok dengan pencarian ini.
            </p>
          )}

          {data.status === "berhasil" &&
            tampilan === "peta" &&
            tersaring.length > 0 && <PetaGunung gunung={tersaring} />}

          {data.status === "berhasil" &&
            tampilan === "kartu" &&
            ANGKA.map((n) => {
              const grup = tersaring
                .filter((g) => g.level.angka === n)
                .sort(pembanding);
              if (grup.length === 0) return null;
              const terbuka = adaSaringan || buka[n];
              const batas =
                n === 1
                  ? terbuka
                    ? grup.length
                    : 0
                  : n === 2 && !terbuka
                    ? AWAL_WASPADA
                    : grup.length;
              const tampil = grup.slice(0, batas);
              const sisa = grup.length - tampil.length;
              return (
                <section
                  key={n}
                  className={css.grup}
                  aria-labelledby={`grup-${n}`}
                >
                  <div className={css.grupKepala}>
                    <BadgeLevel level={contohLevel(n)} />
                    <JudulPerKata id={`grup-${n}`} className={css.judulS}>
                      {`${grup.length} gunung · ${LABEL[n]}`}
                    </JudulPerKata>
                  </div>
                  {tampil.length > 0 && (
                    <ul className={css.kisi} data-kartu-grup>
                      {tampil.map((g) => (
                        <li key={g.kode ?? g.nama}>
                          <KartuGunungApi
                            g={g}
                            waktu={jam}
                            tanpaRekomendasi={n === 1}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                  {sisa > 0 && (
                    <button
                      type="button"
                      className={css.tombolSekunder}
                      onClick={() => setBuka((b) => ({ ...b, [n]: true }))}
                    >
                      {n === 1
                        ? `Lihat daftar lengkap gunung berstatus ${LABEL[n]}`
                        : `Tampilkan ${sisa} lainnya`}
                      <ArrowRight size={18} aria-hidden="true" />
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
                {diperbarui &&
                  ` · diperbarui ${diperbarui.replace(" · ", ", ")}`}
                . Lentera Bumi bukan kanal peringatan resmi PVMBG.
              </p>
              {meta.basi && <span className={css.chipGaris}>Data lama</span>}
            </div>
          )}
        </div>
      </section>
    </div>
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
            <span
              className={css.titikLegenda}
              data-level={n}
              aria-hidden="true"
            />
            Level {ROMAWI[n]} · {LABEL[n]}
          </span>
        ))}
        <span className={css.mono}>
          {gunung.length} gunung api · ketuk penanda untuk detail
        </span>
      </figcaption>
    </figure>
  );
}
