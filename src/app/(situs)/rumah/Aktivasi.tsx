"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, BadgeCheck, Bell, Flag, Loader2, Mountain, ShieldCheck } from "lucide-react";
import type { HasilCekTitik, HasilCekWilayah, HasilTitikAman, LokasiLangganan, Meta, TitikAmanKandidat } from "@/kontrak";
import { api } from "@/klien/api";
import { bacaSemuaLangganan, cekDukungan, MAKS_LANGGANAN } from "@/klien/push";
import { Atribusi } from "@/komponen/Atribusi";
import { LembarPantau } from "@/komponen/LembarPantau";
import { ROMAWI, hurufJudul, jarak } from "@/klien/format";
import {
  bacaTitipan,
  buangTitipan,
  jadiTitikKumpul,
  rumahDariTitik,
  rumahDariWilayah,
  MAKS_RUMAH,
  NAMA_RUMAH,
  simpanRumah,
  useRumah,
  type TitipanLokasi,
} from "@/klien/rumah";
import { useData } from "@/klien/useData";
import { PemilihLokasi } from "../cek-lokasi/PemilihLokasi";
import { Lintasan } from "./ModeKepala";
import css from "./rumah.module.css";
import { Selengkapnya } from "@/komponen/Selengkapnya";

type Props = {
  /** Menambah rumah baru (mis. rumah orang tua) alih-alih mengganti rumah yang aktif. */
  tambah?: boolean;
  /** Jumlah rumah yang sudah tersimpan, untuk nama bawaan rumah baru. */
  jumlahRumah?: number;
  /** Ada bila rumah lama tersimpan: kembali ke tampilan mode tanpa mengubah apa pun. */
  onBatal?: () => void;
  /** Dipanggil tepat sebelum rumah disimpan, supaya langkah notifikasi tetap tampil. */
  onTersimpan: () => void;
  onSelesai: () => void;
};

/** Bahan langkah 3: lokasi langganan push hanya hidup di memori selama aktivasi. */
export type BahanNotif = { lokasi: LokasiLangganan; namaWilayah: string; kabupaten: string; gunung: string | null };

/**
 * Aktivasi Siaga Rumah (Figma R01, R02, R03): pilih lokasi rumah, lihat zonanya, pilih titik kumpul, simpan,
 * lalu tawarkan notifikasi. Koordinat rumah hanya hidup di state komponen ini dan dikirim di body POST;
 * yang disimpan di HP hanya ringkasannya. Server membulatkan titik langganan ke 0,05° (±5 km).
 */
export function Aktivasi({ tambah = false, jumlahRumah = 0, onBatal, onTersimpan, onSelesai }: Props) {
  const aktif = useRumah();
  // Nama bawaan: rumah pertama "Rumah saya", rumah tambahan "Rumah orang tua", ganti lokasi memakai nama lama.
  const namaAwal = tambah
    ? (NAMA_RUMAH[Math.min(jumlahRumah, NAMA_RUMAH.length - 1)] ?? NAMA_RUMAH[1])
    : (aktif?.nama ?? NAMA_RUMAH[0]);
  const [nama, setNama] = useState<string>(namaAwal);
  const [pilihan, setPilihan] = useState<TitipanLokasi | null>(bacaTitipan);
  const [notif, setNotif] = useState<BahanNotif | null>(null);
  const langkahKe: 1 | 2 | 3 = notif ? 3 : pilihan ? 2 : 1;
  useEffect(() => buangTitipan(), []);
  // Kembalikan guliran ke atas tiap berpindah langkah aktivasi (1 -> 2 -> 3 atau kembali)
  // supaya tidak terjatuh ke footer saat tinggi halaman menyusut ke spinner / langkah berikutnya.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [langkahKe]);

  const tersimpan = (bahan: BahanNotif) => {
    onTersimpan();
    setNotif(bahan);
  };

  if (notif) {
    return (
      <div className={css.aktivasi} data-penuh>
        <Langkah ke={3} />
        <LangkahNotif bahan={notif} tambah={tambah} onSelesai={onSelesai} />
      </div>
    );
  }

  return (
    <div className={css.aktivasi} data-penuh>
      <Langkah ke={pilihan ? 2 : 1} />
      {pilihan ? (
        <LangkahZona
          pilihan={pilihan}
          onKembali={() => setPilihan(null)}
          onSelesai={tersimpan}
          simpan={{ nama, setNama, tambah }}
        />
      ) : (
        <PemilihLokasi
          onTitik={(titik) => setPilihan({ jenis: "titik", titik, dariPeta: false })}
          onTitikPeta={(titik) => setPilihan({ jenis: "titik", titik, dariPeta: true })}
          onKecamatan={(id) => setPilihan({ jenis: "wilayah", id })}
          kepala={<KepalaAktivasi onBatal={onBatal} tambah={tambah} />}
        />
      )}
    </div>
  );
}

const NAMA_LANGKAH = { 1: "Lokasi rumah", 2: "Zona dan titik kumpul", 3: "Notifikasi" } as const;

function Langkah({ ke }: { ke: 1 | 2 | 3 }) {
  return (
    <div className={css.langkah}>
      <div className={css.langkahBatang} aria-hidden="true">
        <span data-aktif />
        <span data-aktif={ke >= 2 || undefined} />
        <span data-aktif={ke === 3 || undefined} />
      </div>
      <p className={css.langkahTeks}>
        Langkah {ke} dari 3 · {NAMA_LANGKAH[ke]}
      </p>
    </div>
  );
}

/* ───────────── Langkah 3 (Figma R03) ───────────── */

function LangkahNotif({ bahan, tambah, onSelesai }: { bahan: BahanNotif; tambah: boolean; onSelesai: () => void }) {
  const [buka, setBuka] = useState(false);
  const [daftar, setDaftar] = useState(bacaSemuaLangganan);
  const [dukungan] = useState(cekDukungan);
  const tersimpan = daftar[0] ?? null;
  const sudahAdaIni = daftar.some(
    (x) => x.wilayah.toLowerCase() === bahan.namaWilayah.toLowerCase(),
  );
  const bisaTambah = !sudahAdaIni && daftar.length < MAKS_LANGGANAN;
  return (
    <div className={css.langkahIsi}>
      <header className={css.aktivasiKepala}>
        <h1 className={css.judulBesar}>
          {tambah && !bisaTambah ? "Rumah ditambahkan" : "Kabari saya saat level berubah"}
        </h1>
        <p className={css.lead}>
          Rumah sudah tersimpan. Notifikasi dikirim saat PVMBG mengubah level {bahan.gunung ?? "gunung api"} di sekitar rumah
          (mendukung hingga {MAKS_LANGGANAN} rumah per perangkat). Isinya status resmi apa adanya, lalu membuka tab Rumah.
        </p>
      </header>
      <p className={css.catatanPrivasi}>
        <ShieldCheck size={18} aria-hidden="true" />
        Server hanya menyimpan wilayah dan titik yang dibulatkan sekitar 5 km. Notifikasi bisa dimatikan kapan saja.
      </p>
      {dukungan === "perlu-pasang-ios" && (
        <p className={css.ket}>
          Di iPhone, pasang Lentera Bumi ke Layar Utama dulu (Bagikan, lalu Tambahkan ke Layar Utama), lalu buka dari
          ikonnya untuk menyalakan notifikasi.
        </p>
      )}
      {daftar.length > 0 ? (
        <p className={css.tanda}>
          <BadgeCheck size={14} aria-hidden="true" /> Notifikasi aktif ({daftar.length}/{MAKS_LANGGANAN}):{" "}
          {daftar.map((x) => x.wilayah).join(", ")}
        </p>
      ) : null}
      {bisaTambah ? (
        <button
          type="button"
          className={css.tombolUtamaLebar}
          onClick={() => setBuka(true)}
          aria-haspopup="dialog"
          disabled={dukungan === "tidak-didukung"}
        >
          <Bell size={18} aria-hidden="true" />{" "}
          {daftar.length > 0 ? "Nyalakan notifikasi untuk rumah ini" : "Nyalakan notifikasi"}
        </button>
      ) : null}
      {dukungan === "tidak-didukung" && (
        <p className={css.ket}>Peramban ini belum mendukung notifikasi. Buka tab Rumah secara berkala.</p>
      )}
      <button type="button" className={!bisaTambah ? css.tombolUtamaLebar : css.tombolKedua} onClick={onSelesai}>
        {!bisaTambah ? "Buka tab Rumah" : "Nanti saja"}
      </button>
      <SumberTetap />
      <LembarPantau
        buka={buka}
        onTutup={() => setBuka(false)}
        lokasi={bahan.lokasi}
        namaWilayah={bahan.namaWilayah}
        kabupaten={bahan.kabupaten}
        gunung={bahan.gunung}
        tersimpan={tersimpan}
        onBerubah={() => setDaftar(bacaSemuaLangganan())}
      />
    </div>
  );
}

function KepalaAktivasi({ onBatal, tambah }: { onBatal?: () => void; tambah?: boolean }) {
  return (
    <header className={css.aktivasiKepala}>
      {onBatal && (
        <button type="button" className={css.tombolTeks} onClick={onBatal}>
          <ArrowLeft size={18} aria-hidden="true" /> Kembali ke rumah tersimpan
        </button>
      )}
      <h1 className={css.judulBesar}>{tambah ? "Tambah rumah lain" : "Pilih lokasi rumah Anda"}</h1>
      <p className={css.lead}>
        {tambah
          ? "Rumah orang tua atau keluarga, dengan mode sendiri."
          : "Tampilan Rumah berubah mengikuti level resmi PVMBG."}
      </p>
      <div className={css.panelPenjelas}>
        <p className={css.panelPenjelasJudul}>Empat mode, mengikuti level resmi</p>
        <Lintasan mode={1} />
        <Selengkapnya>
          <p>
            Mode berubah sendiri saat PVMBG mengubah level gunung yang diikuti rumah Anda. Tidak ada skor atau
            ramalan buatan kami.
          </p>
        </Selengkapnya>
      </div>
      <p className={css.catatanPrivasi}>
        <ShieldCheck size={18} aria-hidden="true" />
        Disimpan di HP ini saja: wilayah, zona, jarak ke puncak yang dibulatkan, arah, dan titik kumpul pilihan.
        Koordinat tepat rumah tidak disimpan. Bisa menyimpan sampai {MAKS_RUMAH} rumah, misalnya rumah orang tua;
        notifikasi bisa dinyalakan untuk semuanya (maks. {MAKS_LANGGANAN} rumah per perangkat).
      </p>
      <SumberTetap />
    </header>
  );
}

/* ───────────── Langkah 2 ───────────── */

type Simpan = { nama: string; setNama: (n: string) => void; tambah: boolean };

function LangkahZona({
  pilihan,
  onKembali,
  onSelesai,
  simpan,
}: {
  pilihan: TitipanLokasi;
  onKembali: () => void;
  onSelesai: (bahan: BahanNotif) => void;
  simpan: Simpan;
}) {
  return (
    <div className={css.langkahIsi}>
      <button type="button" className={css.tombolTeks} onClick={onKembali}>
        <ArrowLeft size={18} aria-hidden="true" /> Pilih lokasi lain
      </button>
      {pilihan.jenis === "titik" ? (
        <ZonaTitik pilihan={pilihan} onSelesai={onSelesai} simpan={simpan} />
      ) : (
        <ZonaWilayah id={pilihan.id} onSelesai={onSelesai} simpan={simpan} />
      )}
    </div>
  );
}

function Memuat({ teks }: { teks: string }) {
  return (
    <p className={css.memuat} role="status">
      <Loader2 size={20} className={css.putar} aria-hidden="true" /> {teks}
    </p>
  );
}

function Gagal({ pesan, ulangi }: { pesan: string; ulangi: () => void }) {
  return (
    <div className={css.gagal} role="alert">
      <p>{pesan}</p>
      <button type="button" className={css.tombolKedua} onClick={ulangi}>
        Coba lagi
      </button>
    </div>
  );
}

function ZonaTitik({
  pilihan,
  onSelesai,
  simpan: opsi,
}: {
  pilihan: Extract<TitipanLokasi, { jenis: "titik" }>;
  onSelesai: (bahan: BahanNotif) => void;
  simpan: Simpan;
}) {
  const { titik } = pilihan;
  const data = useData<{ cek: HasilCekTitik; meta: Meta; aman: HasilTitikAman | null }>(
    async () => {
      const [cek, aman] = await Promise.all([
        api.cekLokasi.titik(titik),
        // Titik kumpul boleh gagal; rumah tetap bisa disimpan tanpa titik kumpul.
        api.evakuasi.titikAman({ ...titik, mode: "jalan-kaki" }).catch(() => null),
      ]);
      return { cek: cek.data, meta: cek.meta, aman: aman?.data ?? null };
    },
    `${titik.lat},${titik.lng}`,
  );
  const [dipilih, setDipilih] = useState(0);

  if (data.status === "memuat") return <Memuat teks="Mencocokkan rumah dengan peta zonasi PVMBG dan mencari titik kumpul…" />;
  if (data.status === "gagal") return <Gagal pesan={data.galat.message} ulangi={data.ulangi} />;

  const { cek, meta, aman } = data.hasil;
  const kandidat: TitikAmanKandidat[] = aman ? [aman.tujuanUtama, ...aman.alternatif] : [];
  const gunung = cek.krb?.gunung ?? cek.gunungTerdekat[0] ?? null;

  function simpan() {
    const k = kandidat[dipilih];
    const rumah = { ...rumahDariTitik(cek, titik, k ? jadiTitikKumpul(k) : null), nama: opsi.nama };
    onSelesai({
      lokasi: { jenis: "titik", ...titik },
      namaWilayah: rumah.kabupaten,
      kabupaten: rumah.kabupaten,
      gunung: gunung?.nama ?? null,
    });
    simpanRumah(rumah, { tambah: opsi.tambah });
  }

  return (
    <>
      <header className={css.aktivasiKepala}>
        <h1 className={css.judulBesar}>Zona di rumah Anda</h1>
        <p className={css.lead}>
          {hurufJudul(cek.kabupaten)}, {hurufJudul(cek.provinsi)} · {pilihan.dariPeta ? "titik di peta" : "lokasi GPS"}
        </p>
      </header>

      <ul className={css.daftarKartu} aria-label="Zona resmi PVMBG di titik rumah">
        <li className={css.baris}>
          <Mountain size={18} aria-hidden="true" />
          <div>
            <p className={css.barisAlis}>Gunung api</p>
            <p className={css.barisJudul}>
              {cek.krb
                ? `KRB ${ROMAWI[cek.krb.tingkat]} ${cek.krb.gunung?.nama ?? ""}`.trim()
                : "Di luar KRB yang dipetakan"}
              {cek.krb?.jarakKePuncakKm != null && ` · ${Math.max(1, Math.round(cek.krb.jarakKePuncakKm))} km dari puncak`}
            </p>
            {gunung && (
              <p className={css.ket}>
                Mode akan mengikuti status {gunung.nama}
                {!cek.krb?.gunung && "jarakKm" in gunung && gunung.jarakKm !== undefined
                  ? ` (gunung terdekat, ${jarak(gunung.jarakKm)})`
                  : ""}
                , saat ini {gunung.level.teks}.
              </p>
            )}
          </div>
        </li>
      </ul>

      <section className={css.bagian} aria-labelledby="judul-titik-kumpul">
        <h2 id="judul-titik-kumpul" className={css.bagianJudul}>
          Pilih titik kumpul keluarga
        </h2>
        {kandidat.length === 0 ? (
          <p className={css.ket}>
            Titik kumpul belum bisa dicari sekarang. Rumah tetap bisa disimpan; tanyakan titik kumpul resmi ke
            BPBD atau perangkat desa.
          </p>
        ) : (
          <>
            <p className={css.ket}>
              Kandidat tempat umum di luar zona bahaya resmi, dari kontributor OpenStreetMap. Bila berbeda dengan
              arahan BPBD, ikuti BPBD.
            </p>
            <fieldset className={css.pilihanKumpul}>
              <legend className="sr-only">Titik kumpul</legend>
              {kandidat.map((k, i) => (
                <label key={`${k.nama}-${i}`} className={css.kumpul} data-dipilih={i === dipilih || undefined}>
                  <input
                    type="radio"
                    name="titik-kumpul"
                    className={css.radio}
                    checked={i === dipilih}
                    onChange={() => setDipilih(i)}
                  />
                  <span className={css.kumpulIsi}>
                    <span className={css.kumpulNama}>{k.nama}</span>
                    <span className={css.ket}>
                      {NAMA_JENIS[k.jenis] ?? "Tempat umum"} · {jarak(k.jarakGarisLurusKm)} ke {k.arahKompas.toLowerCase()}{" "}
                      (garis lurus)
                    </span>
                    <span className={css.tanda}>
                      {k.terverifikasiAmanMagma ? (
                        <>
                          <BadgeCheck size={14} aria-hidden="true" /> Zonanya dicek ke PVMBG
                        </>
                      ) : (
                        <>
                          <Flag size={14} aria-hidden="true" /> Belum dicek ulang
                        </>
                      )}
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>
          </>
        )}
      </section>

      <PilihNama nama={opsi.nama} setNama={opsi.setNama} />
      <button type="button" className={css.tombolUtamaLebar} onClick={simpan}>
        Simpan rumah
      </button>
      <Atribusi meta={meta} />
    </>
  );
}

const NAMA_JENIS: Record<string, string> = {
  lapangan: "Lapangan terbuka",
  "balai-desa": "Balai desa",
  sekolah: "Sekolah",
  "fasilitas-kesehatan": "Fasilitas kesehatan",
  "tempat-ibadah": "Tempat ibadah",
  "titik-luar-zona": "Titik di luar zona",
};

export function namaJenis(jenis: string) {
  return NAMA_JENIS[jenis] ?? "Tempat umum";
}

function ZonaWilayah({
  id,
  onSelesai,
  simpan: opsi,
}: {
  id: string;
  onSelesai: (bahan: BahanNotif) => void;
  simpan: Simpan;
}) {
  const data = useData<{ hasil: HasilCekWilayah; meta: Meta }>(async () => {
    const r = await api.cekLokasi.kecamatan(id);
    return { hasil: r.data, meta: r.meta };
  }, `wilayah:${id}`);

  if (data.status === "memuat") return <Memuat teks="Memuat ringkasan wilayah…" />;
  if (data.status === "gagal") return <Gagal pesan={data.galat.message} ulangi={data.ulangi} />;

  const { hasil, meta } = data.hasil;
  const gunung = hasil.gunungApi.filter((g) => g.kode);

  return (
    <>
      <header className={css.aktivasiKepala}>
        <h1 className={css.judulBesar}>
          Kec. {hurufJudul(hasil.kecamatan)}, {hurufJudul(hasil.kabupaten)}
        </h1>
        <p className={css.lead}>
          Tanpa GPS, zona rumah belum bisa dihitung. Mode mengikuti gunung api yang dipantau di kabupaten ini, dan
          titik kumpul perlu dipilih lewat GPS atau titik di peta.
        </p>
      </header>
      <ul className={css.daftarKartu} aria-label="Gunung api di kabupaten ini">
        {gunung.length === 0 ? (
          <li className={css.baris}>
            <Mountain size={18} aria-hidden="true" />
            <p className={css.barisJudul}>Tidak ada gunung api yang dipantau di kabupaten ini.</p>
          </li>
        ) : (
          gunung.map((g) => (
            <li key={g.kode} className={css.baris}>
              <Mountain size={18} aria-hidden="true" />
              <div>
                <p className={css.barisJudul}>{g.nama}</p>
                <p className={css.ket}>{g.level.teks}</p>
              </div>
            </li>
          ))
        )}
      </ul>
      <PilihNama nama={opsi.nama} setNama={opsi.setNama} />
      <button
        type="button"
        className={css.tombolUtamaLebar}
        onClick={() => {
          const rumah = { ...rumahDariWilayah(hasil, id), nama: opsi.nama };
          onSelesai({
            lokasi: { jenis: "kecamatan", idKecamatan: id },
            namaWilayah: rumah.wilayah,
            kabupaten: rumah.kabupaten,
            gunung: gunung[0]?.nama ?? null,
          });
          simpanRumah(rumah, { tambah: opsi.tambah });
        }}
      >
        Simpan rumah
      </button>
      <Atribusi meta={meta} />
    </>
  );
}

/** Nama pendek rumah, supaya rumah sendiri dan rumah orang tua mudah dibedakan. */
function PilihNama({ nama, setNama }: { nama: string; setNama: (n: string) => void }) {
  return (
    <fieldset className={css.pilihNama}>
      <legend>Nama rumah ini</legend>
      <div className={css.pilihRumah}>
        {NAMA_RUMAH.map((n) => (
          <button key={n} type="button" className={css.chip} aria-pressed={nama === n} onClick={() => setNama(n)}>
            {n}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Untuk langkah yang belum memuat data MAGMA: sumber dan pernyataan bukan kanal resmi tetap tampil (Ketentuan 8). */
function SumberTetap() {
  return (
    <p className={css.ket}>Sumber: MAGMA Indonesia, PVMBG. Lentera Bumi bukan kanal peringatan resmi PVMBG.</p>
  );
}
