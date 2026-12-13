"use client";

import { BadgeCheck, CircleAlert, Footprints, Car, Navigation, Route, Wind } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import type { HasilTitikAman, Meta, ModeRute, TitikAmanKandidat, Titik } from "@/kontrak";
import { api, type GalatApi } from "@/klien/api";
import { jarak } from "@/klien/format";
import { Atribusi } from "./Atribusi";
import css from "./TitikAman.module.css";

type Keadaan =
  | { tahap: "diam" }
  | { tahap: "memuat" }
  | { tahap: "berhasil"; hasil: HasilTitikAman; meta: Meta }
  | { tahap: "gagal"; pesan: string };

const NAMA_JENIS: Record<TitikAmanKandidat["jenis"], string> = {
  lapangan: "Lapangan terbuka",
  "balai-desa": "Balai desa",
  sekolah: "Sekolah",
  "fasilitas-kesehatan": "Fasilitas kesehatan",
  "tempat-ibadah": "Tempat ibadah",
  "titik-luar-zona": "Titik di luar zona",
};

const formatJam = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZoneName: "short",
});

function waktu(iso: string) {
  const t = new Date(iso);
  return Number.isNaN(t.getTime()) ? iso : formatJam.format(t);
}

function durasi(menit: number | null) {
  if (menit === null) return null;
  if (menit < 60) return `±${Math.round(menit)} menit`;
  const jam = Math.floor(menit / 60);
  const sisa = Math.round(menit % 60);
  return `±${jam} jam${sisa ? ` ${sisa} menit` : ""}`;
}

type Props = {
  /** Titik asal, hanya di memori. Dikirim di body POST, tidak pernah di URL. */
  titik: Titik;
  /** Dipanggil saat hasil berubah, supaya peta di luar komponen bisa menggambar rutenya. */
  onHasil?: (hasil: HasilTitikAman | null) => void;
  /** Tampilan sempit untuk kartu di atas peta. */
  ringkas?: boolean;
  /** Mulai mencari begitu tampil, tanpa menunggu tombol. */
  langsung?: boolean;
  /**
   * Tampilan ringkas halaman Cek Lokasi: tanpa paragraf pengantar; sektor aman, abu, dan titik aman lain dilipat
   * di "Rincian". Peringatan resmi dan sumber rute tetap tampil.
   */
  padat?: boolean;
};

/**
 * "Jalur ke titik aman" (kontrak v0.4). Alat bantu navigasi untuk menjauhi zona bahaya tercatat PVMBG,
 * bukan jalur evakuasi resmi dan bukan prakiraan. Semua penilaian zona berasal dari data resmi yang
 * dibaca backend; komponen ini hanya menampilkan.
 */
export function TitikAman({ titik, onHasil, ringkas = false, langsung = false, padat = false }: Props) {
  const [mode, setMode] = useState<ModeRute>("kendaraan");
  const [keadaan, setKeadaan] = useState<Keadaan>(langsung ? { tahap: "memuat" } : { tahap: "diam" });
  const [percobaan, setPercobaan] = useState(langsung ? 1 : 0);

  useEffect(() => {
    if (percobaan === 0) return;
    let batal = false;
    api.evakuasi.titikAman({ ...titik, mode }).then(
      ({ data, meta }) => {
        if (batal) return;
        setKeadaan({ tahap: "berhasil", hasil: data, meta });
        onHasil?.(data);
      },
      (galat: GalatApi | Error) => {
        if (batal) return;
        setKeadaan({ tahap: "gagal", pesan: galat.message });
        onHasil?.(null);
      },
    );
    return () => {
      batal = true;
    };
    // onHasil sengaja tidak jadi dependensi: cukup titik, mode, dan percobaan yang memicu muat ulang.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [titik, mode, percobaan]);

  function cari() {
    setKeadaan({ tahap: "memuat" });
    setPercobaan((n) => n + 1);
  }

  function gantiMode(m: ModeRute) {
    if (m === mode) return;
    setMode(m);
    if (percobaan > 0) setKeadaan({ tahap: "memuat" });
  }

  return (
    <section className={css.panel} data-ringkas={ringkas || undefined} aria-labelledby="judul-titik-aman">
      <div className={css.kepala}>
        <h2 id="judul-titik-aman" className={css.judul}>
          <Route size={20} aria-hidden="true" /> Jalur ke titik aman
        </h2>
        <p className={css.alis}>Alat bantu · bukan jalur evakuasi resmi</p>
      </div>

      <div className={css.mode} role="group" aria-label="Cara bepergian">
        <button type="button" aria-pressed={mode === "kendaraan"} onClick={() => gantiMode("kendaraan")}>
          <Car size={16} aria-hidden="true" /> Kendaraan
        </button>
        <button type="button" aria-pressed={mode === "jalan-kaki"} onClick={() => gantiMode("jalan-kaki")}>
          <Footprints size={16} aria-hidden="true" /> Jalan kaki
        </button>
      </div>

      {keadaan.tahap === "diam" && (
        <>
          {!padat && (
            <p className={css.ket}>
              Cari tempat terbuka atau fasilitas umum terdekat yang berada di luar zona bahaya resmi PVMBG, menjauhi
              puncak gunung dan arah sebaran abu terbaru.
            </p>
          )}
          <button type="button" className={css.tombolUtama} onClick={cari}>
            <Navigation size={18} aria-hidden="true" /> Cari jalur ke titik aman
          </button>
        </>
      )}

      {keadaan.tahap === "memuat" && (
        <p className={css.ket} role="status" aria-busy="true">
          Mencari titik aman dan memeriksa zonanya ke MAGMA…
        </p>
      )}

      {keadaan.tahap === "gagal" && (
        <div className={css.gagal} role="alert">
          <p>{keadaan.pesan}</p>
          <p className={css.ket}>
            Bila sinyal lemah, menjauhlah dari puncak gunung atau pantai dan ikuti rambu evakuasi setempat.
          </p>
          <button type="button" className={css.tombolKedua} onClick={cari}>
            Coba lagi
          </button>
        </div>
      )}

      {keadaan.tahap === "berhasil" && (
        <Isi hasil={keadaan.hasil} meta={keadaan.meta} ringkas={ringkas} padat={padat} />
      )}
    </section>
  );
}

function Isi({ hasil, meta, ringkas, padat }: { hasil: HasilTitikAman; meta: Meta; ringkas: boolean; padat: boolean }) {
  const { tujuanUtama: tujuan, ruteUtama: rute } = hasil;
  const lewatJalan = rute.sumberRouting !== "garis-kompas";

  return (
    <div className={css.isi} aria-live="polite">
      {!hasil.asalDalamZonaBahaya && (
        <p className={css.catatan}>
          {padat
            ? "Titik ini di luar zona bahaya yang dipetakan PVMBG."
            : "Titik ini tidak masuk zona bahaya yang dipetakan PVMBG. Arah di bawah tetap berguna bila keadaan berubah."}
        </p>
      )}

      <div className={css.tujuan}>
        <Kompas derajat={tujuan.derajatKompas} />
        <div className={css.tujuanTeks}>
          <p className={css.alis}>
            {NAMA_JENIS[tujuan.jenis]} · arah {tujuan.arahKompas}
          </p>
          <p className={css.tujuanNama}>{tujuan.nama}</p>
          <p className={css.ket}>
            {lewatJalan ? (
              <>
                {jarak(rute.jarakKm)} lewat jalan
                {durasi(rute.estimasiMenit) && <> · {durasi(rute.estimasiMenit)}</>}
                {rute.mode === "jalan-kaki" ? " berjalan kaki" : " berkendara"}
              </>
            ) : (
              <>{jarak(tujuan.jarakGarisLurusKm)} garis lurus · rute jalan belum tersedia, ikuti arah kompas</>
            )}
          </p>
          <Verifikasi k={tujuan} />
        </div>
      </div>

      <Lipat padat={padat} jumlahLain={ringkas ? 0 : hasil.alternatif.length}>
      <dl className={css.rincian}>
        <div>
          <dt>Sektor aman</dt>
          <dd>
            {hasil.sektorAman.arahUtama}. {hasil.sektorAman.alasan}
          </dd>
        </div>
        {hasil.bahayaAsal.length > 0 && (
          <div>
            <dt>Zona resmi di titik asal</dt>
            <dd>{hasil.bahayaAsal.join(" · ")}</dd>
          </div>
        )}
        {hasil.arahAbuAktif && (
          <div>
            <dt>
              <Wind size={14} aria-hidden="true" /> Abu vulkanik terbaru
            </dt>
            <dd>
              VONA {hasil.arahAbuAktif.gunung} ({hasil.arahAbuAktif.kodeWarnaPenerbangan}) mencatat sebaran abu ke arah{" "}
              {hasil.arahAbuAktif.arah}, terbit {waktu(hasil.arahAbuAktif.terbit)}.
            </dd>
          </div>
        )}
      </dl>

      {hasil.alternatif.length > 0 && !ringkas && (
        <div className={css.alternatif}>
          <p className={css.alis}>Titik aman lain</p>
          <ul>
            {hasil.alternatif.map((k) => (
              <li key={`${k.nama}-${k.derajatKompas}`}>
                <span className={css.altNama}>{k.nama}</span>
                <span className={css.ket}>
                  {NAMA_JENIS[k.jenis]} · {k.arahKompas} · {jarak(k.jarakGarisLurusKm)} garis lurus
                </span>
                <Verifikasi k={k} />
              </li>
            ))}
          </ul>
        </div>
      )}

      </Lipat>

      <p className={css.peringatan}>
        <CircleAlert size={18} aria-hidden="true" />
        {hasil.peringatan}
      </p>
      <p className={css.sumberRute}>
        Rute: {lewatJalan ? "OSRM, data jalan © kontributor OpenStreetMap (ODbL)" : "garis kompas, tanpa data jalan"}.
        Zona: {meta.sumber}.
      </p>
      <Atribusi meta={meta} ringkas />
    </div>
  );
}

/** Di tampilan padat, rincian arah dan titik aman lain dilipat; di tampilan lain tampil apa adanya. */
function Lipat({ padat, jumlahLain, children }: { padat: boolean; jumlahLain: number; children: ReactNode }) {
  if (!padat) return <>{children}</>;
  return (
    <details className={css.lipat}>
      <summary>Rincian arah{jumlahLain > 0 ? ` dan ${jumlahLain} titik aman lain` : ""}</summary>
      <div className={css.lipatIsi}>{children}</div>
    </details>
  );
}

function Verifikasi({ k }: { k: TitikAmanKandidat }) {
  return k.terverifikasiAmanMagma ? (
    <p className={css.terverifikasi}>
      <BadgeCheck size={16} aria-hidden="true" /> Dicek ulang ke MAGMA: {k.ringkasanZonaTujuan}
    </p>
  ) : (
    <p className={css.belumDicek}>{k.ringkasanZonaTujuan}</p>
  );
}

/** Panah arah tetap (utara di atas). Tetap terbaca tanpa sinyal, karena tidak butuh peta. */
function Kompas({ derajat }: { derajat: number }) {
  return (
    <svg className={css.kompas} viewBox="0 0 64 64" role="img" aria-label={`Arah ${Math.round(derajat)} derajat dari utara`}>
      <circle cx="32" cy="32" r="30" className={css.kompasLingkar} />
      <text x="32" y="12" textAnchor="middle" className={css.kompasU}>
        U
      </text>
      <g transform={`rotate(${derajat} 32 32)`}>
        <path d="M32 14 40 38 32 33 24 38Z" className={css.kompasPanah} />
      </g>
    </svg>
  );
}
