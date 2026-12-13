"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Bell,
  Check,
  House,
  LocateFixed,
  Map as IkonPeta,
  MapPin,
  Mountain,
  Navigation,
  ShieldCheck,
  TriangleAlert,
  Waves,
} from "lucide-react";
import type {
  HasilCekTitik,
  HasilCekWilayah,
  HasilTitikAman,
  LokasiLangganan,
  Meta,
  Titik,
} from "@/kontrak";
import { api } from "@/klien/api";
import { ROMAWI, hurufJudul, jarak, waktuResmi } from "@/klien/format";
import { butirRekomendasi } from "@/klien/rekomendasi";
import { useData } from "@/klien/useData";
import { bacaLangganan } from "@/klien/push";
import { titipLokasi, type TitipanLokasi } from "@/klien/rumah";
import { useGps } from "@/klien/useGps";
import { Atribusi } from "@/komponen/Atribusi";
import { HtmlAman } from "@/komponen/HtmlAman";
import { IkonLongsor } from "@/komponen/IkonLongsor";
import { KartuHubungi } from "@/komponen/KartuHubungi";
import { LabelLevel } from "@/komponen/LabelLevel";
import { LembarPantau } from "@/komponen/LembarPantau";
import { PetaRute } from "@/komponen/PetaRute";
import { TitikAman } from "@/komponen/TitikAman";
import { KartuSiaga } from "./KartuSiaga";
import css from "./cek-lokasi.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";

type Pilihan =
  | { jenis: "titik"; titik: Titik; dariPeta?: boolean }
  | { jenis: "wilayah"; id: string };
type Props = {
  pilihan: Pilihan;
  onGanti: () => void;
  onGps: (t: Titik) => void;
  onPeta?: () => void;
};

export function Hasil({ pilihan, onGanti, onGps, onPeta }: Props) {
  const kunci =
    pilihan.jenis === "titik"
      ? `titik:${pilihan.titik.lat},${pilihan.titik.lng}`
      : `wilayah:${pilihan.id}`;
  const data = useData<{ data: HasilCekTitik | HasilCekWilayah; meta: Meta }>(
    () =>
      pilihan.jenis === "titik"
        ? api.cekLokasi.titik(pilihan.titik)
        : api.cekLokasi.kecamatan(pilihan.id),
    kunci,
  );

  if (data.status === "memuat") {
    return (
      <div className={css.pahlawan} aria-busy="true">
        <div className={css.pahlawanIsi}>
          <p className={css.alisGelap}>Mencocokkan dengan peta zonasi PVMBG…</p>
          <div className={css.kerangkaJudul} />
          <div className={css.kerangkaBaris} />
        </div>
      </div>
    );
  }

  if (data.status === "gagal") {
    return (
      <div className={css.gagal} role="alert">
        <JudulPerKata as="h1" saatMuat className={css.gagalJudul}>
          {"Hasil belum bisa ditampilkan"}
        </JudulPerKata>
        <p>{data.galat.message}</p>
        <div className={css.aksi}>
          <button
            type="button"
            className={css.tombolKedua}
            onClick={data.ulangi}
          >
            Coba lagi
          </button>
          <button type="button" className={css.tombolTeks} onClick={onGanti}>
            Ganti lokasi
          </button>
        </div>
      </div>
    );
  }

  const { data: hasil, meta } = data.hasil;
  return hasil.jenis === "titik" ? (
    <HasilTitik
      hasil={hasil}
      meta={meta}
      onGanti={onGanti}
      titik={pilihan.jenis === "titik" ? pilihan.titik : null}
      dariPeta={pilihan.jenis === "titik" && Boolean(pilihan.dariPeta)}
    />
  ) : (
    <HasilWilayah
      hasil={hasil}
      meta={meta}
      onGanti={onGanti}
      onGps={onGps}
      onPeta={onPeta}
      idKecamatan={pilihan.jenis === "wilayah" ? pilihan.id : null}
    />
  );
}

/** Pindahkan fokus ke judul hasil agar pembaca layar langsung mendengar hasilnya. */
function useFokusJudul() {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return ref;
}

function Alis({
  children,
  onGanti,
}: {
  children: ReactNode;
  onGanti: () => void;
}) {
  return (
    <div className={css.pahlawanAtas}>
      <p className={css.alisGelap}>
        <MapPin size={14} aria-hidden="true" />
        {children}
      </p>
      <button type="button" className={css.tombolGelap} onClick={onGanti}>
        Ganti lokasi
      </button>
    </div>
  );
}

/* ───────────── Hasil dari titik GPS (R5a) ───────────── */

/** "Kawasan Rawan Bencana Gempabumi Rendah" → "Rawan rendah". Tingkat resmi tetap utuh; bila pola tak dikenal, teks asli. */
function gempaPendek(kelas: string) {
  const m = /(sangat tinggi|tinggi|menengah|sedang|rendah)\s*$/i.exec(kelas.trim());
  return m ? `Rawan ${m[1].toLowerCase()}` : kelas;
}

function HasilTitik({
  hasil,
  meta,
  onGanti,
  titik,
  dariPeta,
}: {
  hasil: HasilCekTitik;
  meta: Meta;
  onGanti: () => void;
  titik: Titik | null;
  /** Titik dari peta (R19) bisa rumah orang lain, jadi tidak disebut "lokasi Anda". */
  dariPeta: boolean;
}) {
  const subjek = dariPeta ? "Titik ini" : "Lokasi Anda";
  const judulRef = useFokusJudul();
  const { krb } = hasil;
  const gunung = krb?.gunung ?? null;
  const terdekat = hasil.gunungTerdekat[0];
  const [titikAman, setTitikAman] = useState<HasilTitikAman | null>(null);

  return (
    <>
      <section className={css.pahlawan} aria-labelledby="judul-hasil">
        <Alis onGanti={onGanti}>
          {dariPeta ? "Titik pilihan" : "Lokasi Anda"} · {hurufJudul(hasil.kabupaten)}, {hurufJudul(hasil.provinsi)}
        </Alis>
        <div className={css.pahlawanGrid}>
          <div className={css.pahlawanIsi}>
            {/* Satu jawaban besar: zona gunung api di titik ini. Rincian lain ada di ubin. */}
            <p className={css.alisStatus}>Zona gunung api di titik ini</p>
            <h1 id="judul-hasil" ref={judulRef} tabIndex={-1} className={css.judulStatus}>
              {krb ? (
                <>
                  <span className="sr-only">{subjek} masuk </span>
                  KRB {ROMAWI[krb.tingkat]} {gunung?.nama ?? "gunung api"}
                </>
              ) : (
                <>
                  <span className="sr-only">{subjek} </span>Di luar KRB
                </>
              )}
            </h1>
            <p className={css.statusBaris}>
              {gunung ? (
                <>
                  <LabelLevel level={gunung.level} />
                  {krb?.jarakKePuncakKm != null && <span>{jarak(krb.jarakKePuncakKm)} dari puncak</span>}
                </>
              ) : terdekat ? (
                <>
                  <span>
                    Terdekat: {terdekat.nama} · {jarak(terdekat.jarakKm)}
                  </span>
                  <LabelLevel level={terdekat.level} />
                </>
              ) : (
                <span>Tidak ada gunung api dipantau di dekat titik ini</span>
              )}
            </p>
            {titik && (
              <div className={css.aksi}>
                <a href="#titik-aman" className={css.tombolTerang}>
                  <Navigation size={18} aria-hidden="true" />
                  Jalur ke titik aman
                </a>
                <TombolPantau
                  lokasi={{ jenis: "titik", ...titik }}
                  namaWilayah={hurufJudul(hasil.kabupaten)}
                  kabupaten={hurufJudul(hasil.kabupaten)}
                  gunung={gunung?.nama ?? terdekat?.nama ?? null}
                />
              </div>
            )}
            {titik && <TombolJadikanRumah titipan={{ jenis: "titik", titik, dariPeta }} />}
          </div>

          <div className={css.ubinWadah}>
            <p className={css.alisStatus}>Semua zona resmi PVMBG · untuk titik ini saja</p>
            <ul className={css.ubin} aria-label="Zona bahaya di titik ini">
              <Ubin
                ikon={<Mountain />}
                label="Gunung api"
                nilai={krb ? `KRB ${ROMAWI[krb.tingkat]}` : null}
              />
              <Ubin ikon={<Activity />} label="Gempa bumi" nilai={hasil.gempa ? gempaPendek(hasil.gempa.kelas) : null} />
              <Ubin
                ikon={<IkonLongsor />}
                label="Longsor"
                nilai={hasil.gerakanTanah ? `Kerentanan ${hasil.gerakanTanah.tingkat.toLowerCase()}` : null}
              />
              <Ubin
                ikon={<Waves />}
                label="Tsunami"
                nilai={hasil.tsunami ? `Rawan ${hasil.tsunami.tingkat.toLowerCase()}` : null}
              />
              {hasil.pemodelan && (
                <Ubin ikon={<TriangleAlert />} label="Pemodelan · sementara" nilai={hasil.pemodelan.nama} lebar />
              )}
            </ul>
          </div>
        </div>
      </section>

      <div className={css.bawah}>
        {titik && (
          <div id="titik-aman" className={css.evakuasi} data-ada-rute={titikAman ? "" : undefined}>
            <TitikAman titik={titik} onHasil={setTitikAman} padat />
            {titikAman && <PetaRute asal={titik} hasil={titikAman} />}
          </div>
        )}
        <div className={css.kartuGrid} data-kartu-grup>
          {hasil.gunungTerdekat.length > 0 && (
            <section className={css.kartu} aria-labelledby="judul-terdekat">
              <JudulPerKata id="judul-terdekat" className={css.kartuJudul} ikon={<Mountain size={20} aria-hidden="true" />}>
                {"Gunung api terdekat"}
              </JudulPerKata>
              <ul className={css.daftarGunung}>
                {hasil.gunungTerdekat.map((g) => (
                  <li key={g.kode ?? g.nama}>
                    {g.kode ? (
                      <Link href={`/gunung-api/${encodeURIComponent(g.kode)}`}>
                        {g.nama}
                      </Link>
                    ) : (
                      <span>{g.nama}</span>
                    )}
                    <LabelLevel level={g.level} />
                    <span className={css.km}>{jarak(g.jarakKm)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {hasil.rekomendasiHtml && (
            <section className={css.kartu} aria-labelledby="judul-rekomendasi">
              <JudulPerKata id="judul-rekomendasi" className={css.kartuJudul} ikon={<ShieldCheck size={20} aria-hidden="true" />}>
                {"Rekomendasi PVMBG"}
              </JudulPerKata>
              <p className={css.alisKartu}>
                Laporan terbaru {gunung?.nama ?? "gunung api terkait"} · dikutip apa adanya
              </p>
              <RekomendasiPvmbg html={hasil.rekomendasiHtml} />
            </section>
          )}
          <KartuHubungi kabupaten={hurufJudul(hasil.kabupaten)} provinsi={hurufJudul(hasil.provinsi)} />
          <KartuSiaga hasil={hasil} meta={meta} titikAman={titikAman} dariPeta={dariPeta} />
        </div>
        <p className={css.privasiPendek}>
          <ShieldCheck size={16} aria-hidden="true" />
          Koordinat hanya dipakai sekali untuk mencocokkan zona, tidak disimpan.
        </p>
        <Atribusi meta={meta} />
      </div>
    </>
  );
}

/** Rekomendasi sebagai daftar bernomor bila sumbernya bisa dipecah; bila tidak, HTML asli yang sudah disaring. */
const BUTIR_AWAL = 2;

function RekomendasiPvmbg({ html }: { html: string }) {
  const butir = useMemo(() => butirRekomendasi(html), [html]);
  const [semua, setSemua] = useState(false);
  if (!butir) return <HtmlAman className={css.rekomendasi} html={html} />;
  const tampil = semua ? butir : butir.slice(0, BUTIR_AWAL);
  const sisa = butir.length - BUTIR_AWAL;
  return (
    <div className={css.rekomendasi}>
      <ol>
        {tampil.map((teks, i) => (
          <li key={i}>{teks}</li>
        ))}
      </ol>
      {sisa > 0 && (
        <button
          type="button"
          className={css.tombolTeks}
          onClick={() => setSemua((s) => !s)}
          aria-expanded={semua}
        >
          {semua ? "Ringkas lagi" : `Tampilkan ${sisa} butir lainnya`}
        </button>
      )}
    </div>
  );
}

/** Ubin zona: ikon, jenis bahaya, dan nilai singkat. Di luar zona tampil redup dengan tanda centang. */
function Ubin({ ikon, label, nilai, lebar }: { ikon: ReactNode; label: string; nilai: string | null; lebar?: boolean }) {
  const masuk = nilai !== null;
  return (
    <li className={css.ubinItem} data-masuk={masuk || undefined} data-lebar={lebar || undefined}>
      <span className={css.ubinIkon} aria-hidden="true">
        {ikon}
      </span>
      <span className={css.ubinLabel}>{label}</span>
      <span className={css.ubinNilai}>
        {masuk ? (
          nilai
        ) : (
          <>
            <Check size={16} aria-hidden="true" /> Di luar zona
          </>
        )}
      </span>
    </li>
  );
}

/* ───────────── Hasil dari kecamatan (R5b) ───────────── */

function HasilWilayah({
  hasil,
  meta,
  onGanti,
  onGps,
  onPeta,
  idKecamatan,
}: {
  hasil: HasilCekWilayah;
  meta: Meta;
  onGanti: () => void;
  onGps: (t: Titik) => void;
  onPeta?: () => void;
  idKecamatan: string | null;
}) {
  const judulRef = useFokusJudul();
  const gps = useGps(onGps);
  const kab = hurufJudul(hasil.kabupaten);

  return (
    <>
      <section className={css.pahlawan} aria-labelledby="judul-hasil">
        <Alis onGanti={onGanti}>
          Kec. {hurufJudul(hasil.kecamatan)} · {kab} ·{" "}
          {hurufJudul(hasil.provinsi)}
        </Alis>
        <div className={css.pahlawanIsi}>
          <JudulPerKata as="h1" saatMuat id="judul-hasil" ref={judulRef} tabIndex={-1} className={css.judulHasil}>
            {`Ringkasan wilayah ${kab}`}
          </JudulPerKata>
          <p className={css.leadGelap}>Ringkasan kabupaten. Untuk zona rumah, cek per titik:</p>
          <div className={css.aksi}>
            <button
              type="button"
              className={css.tombolTerang}
              onClick={gps.minta}
              disabled={gps.status.tahap === "meminta"}
            >
              <LocateFixed size={18} aria-hidden="true" />
              {gps.status.tahap === "meminta"
                ? "Menentukan lokasi…"
                : "Cek zona dengan GPS"}
            </button>
            {onPeta && (
              <button
                type="button"
                className={css.tombolTerang}
                onClick={onPeta}
              >
                <IkonPeta size={18} aria-hidden="true" />
                Pilih titik di peta
              </button>
            )}
            {idKecamatan && (
              <TombolPantau
                lokasi={{ jenis: "kecamatan", idKecamatan }}
                namaWilayah={`Kec. ${hurufJudul(hasil.kecamatan)}`}
                kabupaten={kab}
                gunung={hasil.gunungApi[0]?.nama ?? null}
                gelap
              />
            )}
          </div>
          {idKecamatan && <TombolJadikanRumah titipan={{ jenis: "wilayah", id: idKecamatan }} />}
          <p className={css.catatanGelap} role="status">
            {gps.status.tahap === "gagal" ? gps.status.pesan : ""}
          </p>
        </div>
      </section>

      <div className={css.bawah}>
        <div className={css.kartuGrid} data-kartu-grup>
          <section className={css.kartu} aria-labelledby="judul-gunung-wilayah">
            <JudulPerKata id="judul-gunung-wilayah" className={css.kartuJudul} ikon={<Mountain size={20} aria-hidden="true" />}>
              {"Gunung api di wilayah ini"}
            </JudulPerKata>
            {hasil.gunungApi.length === 0 ? (
              <p className={css.kartuKet}>
                Tidak ada gunung api yang dipantau PVMBG di kabupaten atau
                provinsi ini.
              </p>
            ) : (
              <ul className={css.daftarGunung}>
                {hasil.gunungApi.map((g) => (
                  <li key={g.kode ?? g.nama}>
                    {g.kode ? (
                      <Link href={`/gunung-api/${encodeURIComponent(g.kode)}`}>
                        {g.nama}
                      </Link>
                    ) : (
                      <span>{g.nama}</span>
                    )}
                    <LabelLevel level={g.level} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section
            className={`${css.kartu} ${css.kartuLebar}`}
            aria-labelledby="judul-gt"
          >
            <JudulPerKata id="judul-gt" className={css.kartuJudul} ikon={<IkonLongsor size={20} aria-hidden="true" />}>
              {"Tanggapan gerakan tanah terbaru"}
            </JudulPerKata>
            {hasil.gerakanTanahTerbaru.length === 0 ? (
              <p className={css.kartuKet}>
                Belum ada tanggapan gerakan tanah dari PVMBG di {kab}.
              </p>
            ) : (
              <ul className={css.daftarGt}>
                {hasil.gerakanTanahTerbaru.map((t) => (
                  <li key={t.id}>
                    <p className={css.gtWaktu}>
                      {waktuResmi(t.waktu)} ·{" "}
                      {hurufJudul(t.kelurahan)}, Kec. {hurufJudul(t.kecamatan)}
                    </p>
                    <h3 className={css.gtJudul}>{t.judul}</h3>
                    <p className={css.gtDeskripsi}>{t.deskripsi}</p>
                    <details className={css.lipat}>
                      <summary>Rekomendasi PVMBG</summary>
                      <p>{t.rekomendasi ?? "Kajian lapangan berjalan."}</p>
                    </details>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <KartuHubungi kabupaten={kab} provinsi={hurufJudul(hasil.provinsi)} />
        </div>
        <Atribusi meta={meta} />
      </div>
    </>
  );
}

/* ───────────── Tombol "Pantau lokasi ini" (R11) ───────────── */

function TombolPantau({
  lokasi,
  namaWilayah,
  kabupaten,
  gunung,
  gelap,
}: {
  lokasi: LokasiLangganan;
  namaWilayah: string;
  kabupaten: string;
  gunung: string | null;
  gelap?: boolean;
}) {
  const [buka, setBuka] = useState(false);
  // Aman dibaca saat render: komponen ini hanya tampil di klien setelah hasil dimuat.
  const [tersimpan, setTersimpan] = useState(bacaLangganan);
  return (
    <>
      <button
        type="button"
        className={gelap ? css.tombolGelapBesar : css.tombolTerang}
        onClick={() => setBuka(true)}
        aria-haspopup="dialog"
      >
        <Bell size={18} aria-hidden="true" />
        {tersimpan ? "Atur pemantauan" : "Pantau lokasi ini"}
      </button>
      <LembarPantau
        buka={buka}
        onTutup={() => setBuka(false)}
        lokasi={lokasi}
        namaWilayah={namaWilayah}
        kabupaten={kabupaten}
        gunung={gunung}
        tersimpan={tersimpan}
        onBerubah={setTersimpan}
      />
    </>
  );
}

/* ───────────── "Jadikan rumah saya" (Siaga Rumah) ───────────── */

/**
 * Membuka aktivasi Siaga Rumah dengan lokasi ini. Titik dititipkan di memori, tidak lewat URL.
 * Tautan teks di bawah baris tombol, supaya baris tombol hasil tetap seperti semula.
 */
function TombolJadikanRumah({ titipan }: { titipan: TitipanLokasi }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className={css.tautanRumah}
      onClick={() => {
        titipLokasi(titipan);
        router.push("/rumah");
      }}
    >
      <House size={16} aria-hidden="true" />
      Jadikan rumah saya di Siaga Rumah
    </button>
  );
}
