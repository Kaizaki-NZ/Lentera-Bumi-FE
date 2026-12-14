"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Flag,
  House,
  Info,
  MessageCircle,
  Mountain,
  Navigation,
  Phone,
  Plus,
  WifiOff,
  Waves,
} from "lucide-react";
import type { GunungApiDetail, Meta } from "@/kontrak";
import { api } from "@/klien/api";
import { ROMAWI, jarak } from "@/klien/format";
import { butirRekomendasi } from "@/klien/rekomendasi";
import {
  MAKS_RUMAH,
  MODE,
  hapusRumah,
  namaRumah,
  pilihRumah,
  tautanArah,
  teksBacakan,
  teksKabari,
  type DaftarRumah,
  type Mode,
  type Rumah,
} from "@/klien/rumah";
import { useTasSiaga } from "@/klien/tas-siaga";
import { gabungMeta } from "@/klien/meta";
import { useData } from "@/klien/useData";
import { Atribusi } from "@/komponen/Atribusi";
import { HtmlAman } from "@/komponen/HtmlAman";
import { IkonLongsor } from "@/komponen/IkonLongsor";
import { TombolPasang } from "@/komponen/TombolPasang";
import { ISI_TAS } from "../panduan-siaga/konten";
import { namaJenis } from "./Aktivasi";
import {
  DaftarPeriksa,
  KabarSekitar,
  KontakDarurat,
  LatihanEvakuasi,
  StatusNotifikasi,
  TombolBpbdDarurat,
  useKontakDarurat,
} from "./BagianRumah";
import { KompasKumpul } from "./KompasKumpul";
import { ModeKepala } from "./ModeKepala";
import { TombolBacakan } from "./TombolBacakan";
import { TombolKabari } from "./TombolKabari";
import css from "./rumah.module.css";

const formatWaktu = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZoneName: "short" });
function jam(iso: string | null) {
  if (!iso) return null;
  const t = new Date(iso);
  return Number.isNaN(t.getTime()) ? null : formatWaktu.format(t);
}

type Data = { gunung: GunungApiDetail[]; meta: Meta | null };

/** Tampilan Rumah: satu kartu mode mengikuti level resmi, lalu isi yang berbeda per mode (Figma R10–R40). */
export function TampilanRumah({
  rumah,
  daftar,
  modeDaftar,
  onUbah,
  onTambah,
}: {
  rumah: Rumah;
  daftar: DaftarRumah;
  modeDaftar: (Mode | null)[];
  onUbah: () => void;
  onTambah: () => void;
}) {
  const nama = namaRumah(rumah, daftar.aktif);
  const baris = (gelap?: boolean, modeAktif?: Mode | null) => (
    <BarisRumah
      rumah={rumah}
      nama={nama}
      daftar={daftar}
      modeDaftar={modeDaftar}
      modeAktif={modeAktif}
      onUbah={onUbah}
      onTambah={onTambah}
      gelap={gelap}
    />
  );
  const kunci = rumah.gunung.map((g) => g.kode).join(",");
  const data = useData<Data>(async () => {
    const hasil = await Promise.all(rumah.gunung.map((g) => api.gunungApi.detail(g.kode)));
    // Satu atribusi untuk semua gunung yang diikuti: "Data lama" bila salah satunya basi.
    return { gunung: hasil.map((h) => h.data), meta: gabungMeta(hasil.map((h) => h.meta)) };
  }, kunci);
  // "Lihat contoh mode" (keputusan E): selalu berlabel simulasi, tidak pernah tampil sebagai status asli.
  const [contoh, setContoh] = useState<Mode | null>(null);
  const kontak = useKontakDarurat(rumah);
  const bpbdUtama =
    kontak.status === "berhasil" ? (kontak.hasil.bpbdKabupaten ?? kontak.hasil.bpbdProvinsi) : null;

  if (data.status === "memuat") {
    return (
      <div className={css.rumah} data-penuh>
        {baris()}
        <div className={css.kerangkaKartu} aria-busy="true">
          <p className={css.ket}>Membaca status resmi PVMBG…</p>
        </div>
      </div>
    );
  }
  if (data.status === "gagal") {
    return (
      <div className={css.rumah} data-penuh>
        {baris(false, null)}
        <div className={css.gagal} role="alert">
          <p>{data.galat.message}</p>
          <p className={css.ket}>Mode tidak ditampilkan tanpa status resmi terbaru. Cek langsung di MAGMA Indonesia.</p>
          <button type="button" className={css.tombolKedua} onClick={data.ulangi}>
            Coba lagi
          </button>
        </div>
      </div>
    );
  }

  const { gunung, meta } = data.hasil;
  // Bila rumah mengikuti beberapa gunung (pilihan kecamatan), yang levelnya tertinggi yang menentukan.
  const utama = gunung.reduce<GunungApiDetail | null>((a, g) => (!a || g.level.angka > a.level.angka ? g : a), null);
  const modeAsli: Mode | null = utama ? utama.level.angka : null;
  const mode = contoh ?? modeAsli;
  const simulasi = contoh !== null;
  const waktu = jam(meta?.diperbaruiSumber ?? meta?.diambil ?? null);
  const kabari = teksKabari(rumah, mode ?? 1, simulasi ? null : (utama?.nama ?? null), simulasi ? null : (utama?.level.teks ?? null));
  const bacakan = teksBacakan({
    rumah,
    mode: mode ?? 1,
    gunung: utama?.nama ?? null,
    simulasi,
    bpbdNama: bpbdUtama?.nama,
    bpbdTelepon: bpbdUtama?.telepon,
  });

  const isi = {
    rumah,
    utama,
    mode,
    simulasi,
    waktu,
    kabari,
    bacakan,
  };

  if (mode === 4) {
    return (
      <div className={css.darurat} data-penuh data-diam>
        <div className={css.daruratIsi}>
          {baris(true, modeAsli)}
          <ModeKepala mode={4} gunung={utama?.nama ?? null} waktu={waktu} simulasi={simulasi} gelap>
            <KalimatMode {...isi} />
          </ModeKepala>
          <AksiDarurat {...isi} />
          <p className={css.daruratPetugas}>Ikuti arahan petugas di lapangan.</p>
          {!simulasi && utama && <Rekomendasi utama={utama} gelap />}
          <KontakDarurat rumah={rumah} gelap />
          <PemilihContoh contoh={contoh} setContoh={setContoh} modeAsli={modeAsli} gelap />
          {/* Atribusi wajib tetap tampil di layar Darurat, juga saat rumah tidak mengikuti gunung mana pun. */}
          {meta ? (
            <Atribusi meta={meta} />
          ) : (
            <p className={css.daruratOffline}>
              Sumber: MAGMA Indonesia, PVMBG. Lentera Bumi bukan kanal peringatan resmi PVMBG.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={css.rumah} data-penuh>
      {baris(false, modeAsli)}
      <div className={css.rumahGrid}>
        <div className={css.kolom}>
          <ModeKepala mode={mode} gunung={utama?.nama ?? null} waktu={waktu} simulasi={simulasi}>
            <KalimatMode {...isi} />
          </ModeKepala>
          {mode === 3 && <AksiSiapMengungsi {...isi} />}
          {mode === 2 && <DaftarPeriksa />}
          {mode === 3 ? <BawaSaatMengungsi /> : <KesiapanKeluarga rumah={rumah} onUbah={onUbah} />}
          {(mode === 1 || mode === null) && <LatihanEvakuasi rumah={rumah} />}
          <KontakDarurat rumah={rumah} />
        </div>
        <div className={css.kolom}>
          {mode === 3 && <TitikKumpulRumah rumah={rumah} onUbah={onUbah} />}
          {mode !== null && mode >= 2 && !simulasi && utama && <Rekomendasi utama={utama} />}
          {simulasi && mode !== null && mode >= 2 && (
            <section className={css.bagian}>
              <h2 className={css.bagianJudul}>Rekomendasi PVMBG</h2>
              <p className={css.kartuTeks}>Pada status sebenarnya, teks rekomendasi resmi PVMBG tampil di sini apa adanya.</p>
            </section>
          )}
          <KabarSekitar rumah={rumah} />
          <ZonaRumah rumah={rumah} />
          <StatusNotifikasi onUbah={onUbah} beberapaRumah={daftar.daftar.length > 1} />
          <p className={css.catatan}>
            <Info size={16} aria-hidden="true" />
            Mode berubah otomatis bila PVMBG mengubah level {utama?.nama ?? "gunung api"}. Gempa dan gerakan tanah
            tampil sebagai kabar dan tidak mengubah mode.
          </p>
          <PemilihContoh contoh={contoh} setContoh={setContoh} modeAsli={modeAsli} />
          <TombolPasang />
        </div>
      </div>
      {meta ? (
        <Atribusi meta={meta} />
      ) : (
        <p className={css.ket}>Sumber: MAGMA Indonesia, PVMBG. Lentera Bumi bukan kanal peringatan resmi PVMBG.</p>
      )}
      <button
        type="button"
        className={css.tombolTeksKecil}
        onClick={() => {
          if (window.confirm(`Hapus ${nama} dari HP ini?`)) hapusRumah();
        }}
      >
        Hapus {nama} dari HP ini
      </button>
    </div>
  );
}

type Isi = {
  rumah: Rumah;
  utama: GunungApiDetail | null;
  mode: Mode | null;
  simulasi: boolean;
  waktu: string | null;
  kabari: string;
  bacakan: string;
};

function BarisRumah({
  rumah,
  nama,
  daftar,
  modeDaftar,
  modeAktif,
  onUbah,
  onTambah,
  gelap,
}: {
  rumah: Rumah;
  nama: string;
  daftar: DaftarRumah;
  modeDaftar: (Mode | null)[];
  modeAktif?: Mode | null;
  onUbah: () => void;
  onTambah: () => void;
  gelap?: boolean;
}) {
  const bisaTambah = daftar.daftar.length < MAKS_RUMAH;
  return (
    <div className={css.kepalaRumah} data-gelap={gelap || undefined}>
      {(daftar.daftar.length > 1 || bisaTambah) && (
        <div className={css.pilihRumah} role="group" aria-label="Rumah tersimpan">
          {daftar.daftar.length > 1 &&
            daftar.daftar.map((r, i) => {
              const m = i === daftar.aktif && modeAktif !== undefined ? modeAktif : (modeDaftar[i] ?? null);
              return (
                <button
                  key={i}
                  type="button"
                  className={css.chip}
                  data-mode={m ?? undefined}
                  aria-pressed={i === daftar.aktif}
                  onClick={() => pilihRumah(i)}
                >
                  <span className={css.chipNama}>{namaRumah(r, i)}</span>
                  {m && (
                    <span className={css.chipMode} data-mode={m}>
                      <span className={css.chipTitik} aria-hidden="true" />
                      <span className="sr-only">, mode </span>
                      {MODE[m].nama}
                    </span>
                  )}
                </button>
              );
            })}
          {bisaTambah && (
            <button type="button" className={css.chip} data-kembali onClick={onTambah}>
              <Plus size={16} aria-hidden="true" /> Tambah rumah lain
            </button>
          )}
        </div>
      )}
      <div className={css.barisRumah} data-gelap={gelap || undefined}>
        <House size={18} aria-hidden="true" />
        <p>
          {nama} · {rumah.wilayah}
        </p>
        <button type="button" className={css.tautanUbah} onClick={onUbah}>
          Ubah<span className="sr-only"> lokasi {nama}</span>
        </button>
      </div>
    </div>
  );
}

/** Satu kalimat di kartu mode. Tidak pernah menyebut rumah "aman". */
function KalimatMode({ rumah, utama, mode }: Isi) {
  if (!mode || !utama) {
    return <p>Tidak ada gunung api yang dipantau di sekitar rumah ini. Kabar gempa dan gerakan tanah tetap ada di Beranda.</p>;
  }
  let letak: string;
  if (rumah.jenis === "wilayah") {
    letak = `Mengikuti ${utama.nama} di ${rumah.kabupaten}. Zona rumah belum dihitung karena lokasi dipilih per kecamatan.`;
  } else if (rumah.dalamKrb && rumah.krb) {
    letak = `Rumah Anda di KRB ${ROMAWI[rumah.krb]} ${utama.nama}${rumah.jarakKm ? `, sekitar ${rumah.jarakKm} km ${rumah.arah ? `di ${rumah.arah} ` : "dari "}puncak` : ""}.`;
  } else {
    letak = `Rumah Anda di luar KRB yang dipetakan. ${utama.nama} gunung terdekat${rumah.jarakKm ? `, sekitar ${rumah.jarakKm} km` : ""}.`;
  }
  return (
    <p>
      {letak} {MODE[mode].ringkas}
    </p>
  );
}

function AksiSiapMengungsi({ rumah, kabari, bacakan }: Isi) {
  return (
    <div className={css.aksiDua}>
      {rumah.titikKumpul ? (
        <a className={css.tombolUtama} href={tautanArah(rumah.titikKumpul)} target="_blank" rel="noopener noreferrer">
          <Navigation size={18} aria-hidden="true" /> Ke titik kumpul
          <span className="sr-only">(membuka aplikasi peta)</span>
        </a>
      ) : (
        <Link className={css.tombolUtama} href="/cek-lokasi">
          Cari titik kumpul
        </Link>
      )}
      <TombolKabari teks={kabari} className={css.tombolKedua} />
      <TombolBacakan teks={bacakan} className={`${css.tombolKedua} ${css.aksiPenuh}`} />
    </div>
  );
}

function AksiDarurat({ rumah, kabari, bacakan }: Isi) {
  const t = rumah.titikKumpul;
  return (
    <section className={css.daruratAksi} aria-labelledby="judul-lakukan">
      <h2 id="judul-lakukan" className={css.daruratAlis}>
        Lakukan sekarang
      </h2>
      {t ? (
        <>
          <a className={css.tombolDarurat} data-utama href={tautanArah(t)} target="_blank" rel="noopener noreferrer">
            <span className={css.tombolDaruratIkon}>
              <Flag size={24} aria-hidden="true" />
            </span>
            <span className={css.tombolDaruratTeks}>
              <span className={css.tombolDaruratJudul}>Ke titik kumpul</span>
              <span>
                {t.nama} · {jarak(t.jarakKm)} ke {t.arah}
              </span>
            </span>
            <ChevronRight size={20} aria-hidden="true" />
            <span className="sr-only">(membuka aplikasi peta)</span>
          </a>
          <KompasKumpul titikKumpul={t} />
        </>
      ) : (
        <Link className={css.tombolDarurat} data-utama href="/cek-lokasi">
          <span className={css.tombolDaruratIkon}>
            <Flag size={24} aria-hidden="true" />
          </span>
          <span className={css.tombolDaruratTeks}>
            <span className={css.tombolDaruratJudul}>Cari titik aman</span>
            <span>Belum ada titik kumpul tersimpan. Ikuti arah petugas.</span>
          </span>
          <ChevronRight size={20} aria-hidden="true" />
        </Link>
      )}
      <a className={css.tombolDarurat} href="tel:112">
        <span className={css.tombolDaruratIkon}>
          <Phone size={24} aria-hidden="true" />
        </span>
        <span className={css.tombolDaruratTeks}>
          <span className={css.tombolDaruratJudul}>Telepon 112</span>
          <span>Darurat nasional, bebas pulsa</span>
        </span>
        <ChevronRight size={20} aria-hidden="true" />
      </a>
      <TombolBpbdDarurat rumah={rumah} className={css.tombolDarurat} />
      <TombolKabari teks={kabari} className={css.tombolDarurat}>
        <span className={css.tombolDaruratIkon}>
          <MessageCircle size={24} aria-hidden="true" />
        </span>
        <span className={css.tombolDaruratTeks}>
          <span className={css.tombolDaruratJudul}>Kabari keluarga</span>
          <span>Kirim tujuan Anda, tanpa koordinat</span>
        </span>
        <ChevronRight size={20} aria-hidden="true" />
      </TombolKabari>
      <TombolBacakan teks={bacakan} className={css.tombolDarurat} darurat />
      <p className={css.daruratOffline}>
        <WifiOff size={16} aria-hidden="true" /> Telepon 112 tetap bisa tanpa data internet.
      </p>
    </section>
  );
}

function KesiapanKeluarga({ rumah, onUbah }: { rumah: Rumah; onUbah: () => void }) {
  const tas = useTasSiaga();
  const siap = (rumah.titikKumpul ? 1 : 0) + (tas.siap.length === tas.total ? 1 : 0);
  return (
    <section className={css.bagian} aria-labelledby="judul-kesiapan">
      <div className={css.bagianKepala}>
        <h2 id="judul-kesiapan" className={css.bagianJudul}>
          Kesiapan keluarga
        </h2>
        <p className={css.ket}>{siap} dari 2 siap</p>
      </div>
      <ul className={css.daftarKartu}>
        <li className={css.baris}>
          <Centang ya={Boolean(rumah.titikKumpul)} />
          <p className={css.barisIsi}>
            {rumah.titikKumpul ? `Titik kumpul: ${rumah.titikKumpul.nama}` : "Titik kumpul belum dipilih"}
          </p>
          {!rumah.titikKumpul && (
            <button type="button" className={css.tautanUbah} onClick={onUbah}>
              Pilih
            </button>
          )}
        </li>
        <li className={css.baris}>
          <Centang ya={tas.siap.length === tas.total} />
          <p className={css.barisIsi}>Tas siaga</p>
          <Link href="/panduan-siaga#judul-tas" className={css.meta}>
            {tas.siap.length}/{tas.total}
          </Link>
        </li>
      </ul>
    </section>
  );
}

function Centang({ ya }: { ya: boolean }) {
  return (
    <span className={css.kotak} data-ya={ya || undefined} aria-label={ya ? "Sudah" : "Belum"} role="img">
      {ya && <Check size={14} strokeWidth={3} aria-hidden="true" />}
    </span>
  );
}

/** Daftar barang tas yang bisa dicentang di sini juga; simpanannya sama dengan Panduan Siaga. */
function BawaSaatMengungsi() {
  const tas = useTasSiaga();
  const [semua, setSemua] = useState(false);
  const tampil = semua ? ISI_TAS : ISI_TAS.slice(0, 5);
  return (
    <section className={css.bagian} aria-labelledby="judul-bawa">
      <div className={css.bagianKepala}>
        <h2 id="judul-bawa" className={css.bagianJudul}>
          Bawa saat mengungsi
        </h2>
        <p className={css.ket} aria-live="polite">
          {tas.siap.length} dari {tas.total}
        </p>
      </div>
      <ul className={css.daftarKartu}>
        {tampil.map((barang) => (
          <li key={barang} className={css.baris}>
            <label className={css.barisLabel}>
              <input
                type="checkbox"
                className={css.kotakAsli}
                checked={tas.siap.includes(barang)}
                onChange={(e) => tas.ubah(barang, e.target.checked)}
              />
              <span className={css.kotak} aria-hidden="true">
                <Check size={14} strokeWidth={3} />
              </span>
              <span className={css.barisIsi}>{barang}</span>
            </label>
          </li>
        ))}
      </ul>
      <button type="button" className={css.tombolTeks} onClick={() => setSemua((s) => !s)} aria-expanded={semua}>
        {semua ? "Ringkas" : `Lihat ${ISI_TAS.length} barang`} <ArrowRight size={16} aria-hidden="true" />
      </button>
    </section>
  );
}

function TitikKumpulRumah({ rumah, onUbah }: { rumah: Rumah; onUbah: () => void }) {
  const t = rumah.titikKumpul;
  return (
    <section className={css.bagian} aria-labelledby="judul-kumpul">
      <h2 id="judul-kumpul" className={css.bagianJudul}>
        Titik kumpul
      </h2>
      {t ? (
        <div className={css.kumpul} data-dipilih>
          <Flag size={20} aria-hidden="true" />
          <span className={css.kumpulIsi}>
            <span className={css.kumpulNama}>{t.nama}</span>
            <span className={css.ket}>
              {namaJenis(t.jenis)} · {jarak(t.jarakKm)} ke {t.arah} dari rumah (garis lurus)
            </span>
            {t.terverifikasi && (
              <span className={css.tanda}>
                <BadgeCheck size={14} aria-hidden="true" /> Zonanya dicek ke PVMBG saat disimpan
              </span>
            )}
          </span>
        </div>
      ) : (
        <div className={css.kartu}>
          <p className={css.kartuTeks}>Belum ada titik kumpul tersimpan.</p>
          <button type="button" className={css.tombolKedua} onClick={onUbah}>
            Pilih lewat GPS atau peta
          </button>
        </div>
      )}
      <p className={css.ket}>
        Garis lurus, bukan rute. Titik kumpul dari kontributor OpenStreetMap. Bila berbeda dengan arahan BPBD, ikuti
        BPBD dan petugas.
      </p>
    </section>
  );
}

function Rekomendasi({ utama, gelap }: { utama: GunungApiDetail; gelap?: boolean }) {
  const html = utama.laporanTerakhir.rekomendasiHtml;
  const butir = useMemo(() => butirRekomendasi(html), [html]);
  return (
    <section className={css.bagian} data-gelap={gelap || undefined} aria-labelledby="judul-rekomendasi">
      <h2 id="judul-rekomendasi" className={css.bagianJudul}>
        Rekomendasi PVMBG
      </h2>
      <div className={css.kartu}>
        <p className={css.peringatanRadius}>
          <CircleAlert size={18} aria-hidden="true" />
          Radius dan sektor bahaya ditetapkan PVMBG di teks ini. Lentera Bumi tidak menafsirkannya ulang.
        </p>
        {butir ? (
          <ol className={css.rekomendasi}>
            {butir.map((teks, i) => (
              <li key={i}>{teks}</li>
            ))}
          </ol>
        ) : (
          <HtmlAman className={css.rekomendasi} html={html} />
        )}
        {utama.kode && (
          <Link href={`/gunung-api/${utama.kode}`} className={css.tombolTeks}>
            Lihat laporan {utama.nama} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
    </section>
  );
}

function ZonaRumah({ rumah }: { rumah: Rumah }) {
  if (rumah.jenis === "wilayah") {
    return (
      <section className={css.bagian} aria-labelledby="judul-zona">
        <h2 id="judul-zona" className={css.bagianJudul}>
          Zona di rumah Anda
        </h2>
        <p className={css.kartuTeks}>
          Zona dihitung per titik. Pakai GPS dari rumah atau pilih titiknya di peta lewat tombol Ubah.
        </p>
      </section>
    );
  }
  const g = rumah.gunung[0];
  return (
    <section className={css.bagian} aria-labelledby="judul-zona">
      <h2 id="judul-zona" className={css.bagianJudul}>
        Zona di rumah Anda
      </h2>
      <ul className={css.daftarKartu}>
        <ZonaBaris ikon={<Mountain size={18} aria-hidden="true" />} alis="Gunung api">
          {rumah.dalamKrb && rumah.krb
            ? `KRB ${ROMAWI[rumah.krb]} ${g?.nama ?? ""}${rumah.jarakKm ? ` · ${rumah.jarakKm} km dari puncak` : ""}`
            : "Di luar KRB yang dipetakan"}
        </ZonaBaris>
        <ZonaBaris ikon={<IkonLongsor size={18} aria-hidden="true" />} alis="Gerakan tanah">
          {rumah.gerakanTanah ?? "Di luar zona yang dipetakan"}
        </ZonaBaris>
        <ZonaBaris ikon={<Activity size={18} aria-hidden="true" />} alis="Gempa bumi">
          {rumah.gempa ?? "Di luar zona yang dipetakan"}
        </ZonaBaris>
        <ZonaBaris ikon={<Waves size={18} aria-hidden="true" />} alis="Tsunami">
          {rumah.tsunami ?? "Di luar zona genangan yang dipetakan"}
          <a className={css.tautanKecil} href="https://www.bmkg.go.id/" target="_blank" rel="noopener noreferrer">
            Peringatan tsunami: BMKG<span className="sr-only"> (membuka tab baru)</span>
          </a>
        </ZonaBaris>
      </ul>
    </section>
  );
}

function ZonaBaris({ ikon, alis, children }: { ikon: React.ReactNode; alis: string; children: React.ReactNode }) {
  return (
    <li className={css.baris}>
      {ikon}
      <div className={css.barisIsi}>
        <p className={css.barisAlis}>{alis}</p>
        <p className={css.barisJudul}>{children}</p>
      </div>
    </li>
  );
}

function PemilihContoh({
  contoh,
  setContoh,
  modeAsli,
  gelap,
}: {
  contoh: Mode | null;
  setContoh: (m: Mode | null) => void;
  modeAsli: Mode | null;
  gelap?: boolean;
}) {
  return (
    <details className={css.contoh} data-gelap={gelap || undefined} open={contoh !== null || undefined}>
      <summary>
        Lihat contoh mode
        <ChevronDown size={16} aria-hidden="true" className={css.contohPanah} />
      </summary>
      <p className={css.ket}>Simulasi untuk mengenal tiap mode. Bukan status sebenarnya.</p>
      <div className={css.contohPilihan} role="group" aria-label="Contoh mode">
        {([1, 2, 3, 4] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            className={css.chip}
            aria-pressed={contoh === m}
            onClick={() => setContoh(contoh === m ? null : m)}
          >
            {MODE[m].nama}
          </button>
        ))}
        {contoh !== null && (
          <button type="button" className={css.chip} data-kembali onClick={() => setContoh(null)}>
            Kembali ke status sebenarnya{modeAsli ? ` (${MODE[modeAsli].nama})` : ""}
          </button>
        )}
      </div>
    </details>
  );
}
