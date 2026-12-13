"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Bell,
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
import { ROMAWI, hurufJudul, jarak } from "@/klien/format";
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

/** Pastikan teks dari sumber diakhiri tanda baca sebelum disambung kalimat lain. */
const kalimat = (t: string) => {
  const bersih = t.trim();
  // Huruf pertama dibesarkan karena kalimat ini berdiri sendiri; isinya tetap kutipan sumber.
  const awal = bersih.charAt(0).toLocaleUpperCase("id-ID") + bersih.slice(1);
  return /[.!?]$/.test(awal) ? awal : `${awal}.`;
};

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
          {dariPeta ? "Titik pilihan" : "Lokasi Anda"} ·{" "}
          {hurufJudul(hasil.kabupaten)}, {hurufJudul(hasil.provinsi)}
        </Alis>
        <div className={css.pahlawanGrid}>
          <div className={css.pahlawanIsi}>
            <h1
              id="judul-hasil"
              ref={judulRef}
              tabIndex={-1}
              className={css.judulHasil}
            >
              {krb ? (
                <>
                  {subjek} masuk KRB {ROMAWI[krb.tingkat]}{" "}
                  {gunung?.nama ?? "gunung api"}
                  {gunung && (
                    <>
                      , yang sedang <em>{gunung.level.label}</em>
                    </>
                  )}
                  .
                </>
              ) : (
                <>{subjek} di luar kawasan rawan gunung api yang dipetakan.</>
              )}
            </h1>
            <p className={css.leadGelap}>
              {krb ? (
                <>
                  {kalimat(krb.keterangan)}
                  {krb.jarakKePuncakKm !== null && (
                    <> Jarak ke puncak sekitar {jarak(krb.jarakKePuncakKm)}.</>
                  )}
                </>
              ) : terdekat ? (
                <>
                  Gunung api terdekat adalah {terdekat.nama}, sekitar{" "}
                  {jarak(terdekat.jarakKm)}, saat ini {terdekat.level.teks}.
                </>
              ) : (
                <>Tidak ada gunung api yang dipantau di dekat titik ini.</>
              )}
            </p>
            {titik && (
              <div className={css.aksi}>
                <TombolPantau
                  lokasi={{ jenis: "titik", ...titik }}
                  namaWilayah={hurufJudul(hasil.kabupaten)}
                  kabupaten={hurufJudul(hasil.kabupaten)}
                  gunung={gunung?.nama ?? terdekat?.nama ?? null}
                />
                <a href="#titik-aman" className={css.tombolTerang}>
                  <Navigation size={18} aria-hidden="true" />
                  Jalur ke titik aman
                </a>
              </div>
            )}
            {titik && <TombolJadikanRumah titipan={{ jenis: "titik", titik, dariPeta }} />}
            <p className={css.catatanGelap}>
              Zona dihitung untuk titik ini saja, bukan seluruh wilayah
              sekitarnya.
            </p>
          </div>

          <ul className={css.zona} aria-label="Zona bahaya di titik ini">
            <BarisZona
              ikon={<Mountain />}
              alis="Gunung api"
              judul={
                krb
                  ? `KRB ${ROMAWI[krb.tingkat]} ${gunung?.nama ?? ""}`.trim()
                  : null
              }
              ket={
                krb && gunung
                  ? `${gunung.level.teks}${krb.jarakKePuncakKm !== null ? ` · ${jarak(krb.jarakKePuncakKm)} dari puncak` : ""}`
                  : krb
                    ? krb.keterangan
                    : "Tidak masuk kawasan rawan bencana gunung api yang dipetakan"
              }
            />
            <BarisZona
              ikon={<Activity />}
              alis="Gempa bumi"
              judul={hasil.gempa?.kelas ?? null}
              ket={
                hasil.gempa?.keterangan ??
                "Tidak masuk kawasan rawan gempa bumi yang dipetakan"
              }
            />
            <BarisZona
              ikon={<IkonLongsor />}
              alis="Gerakan tanah"
              judul={
                hasil.gerakanTanah
                  ? `Kerentanan ${hasil.gerakanTanah.tingkat.toLowerCase()}`
                  : null
              }
              ket={
                hasil.gerakanTanah?.keterangan ??
                "Tidak masuk zona kerentanan gerakan tanah yang dipetakan"
              }
            />
            <BarisZona
              ikon={<Waves />}
              alis="Tsunami"
              judul={
                hasil.tsunami
                  ? `Rawan ${hasil.tsunami.tingkat.toLowerCase()}`
                  : null
              }
              ket={
                hasil.tsunami
                  ? `${hasil.tsunami.wilayah} · peta tahun ${hasil.tsunami.tahun}`
                  : "Tidak masuk zona rawan tsunami yang dipetakan"
              }
            />
            {hasil.pemodelan && (
              <BarisZona
                ikon={<TriangleAlert />}
                alis="Pemodelan · bukan KRB"
                judul={hasil.pemodelan.nama}
                ket={hasil.pemodelan.keterangan}
              />
            )}
          </ul>
        </div>
      </section>

      <div className={css.bawah}>
        {titik && (
          <div id="titik-aman" className={css.evakuasi} data-ada-rute={titikAman ? "" : undefined}>
            <TitikAman titik={titik} onHasil={setTitikAman} />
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
              <p className={css.kartuKet}>
                Dari laporan aktivitas terbaru{" "}
                {gunung?.nama ?? "gunung api terkait"}, dikutip apa adanya.
              </p>
              <RekomendasiPvmbg html={hasil.rekomendasiHtml} />
            </section>
          )}
          <KartuHubungi kabupaten={hurufJudul(hasil.kabupaten)} provinsi={hurufJudul(hasil.provinsi)} />
          <KartuSiaga hasil={hasil} meta={meta} titikAman={titikAman} dariPeta={dariPeta} />
        </div>
        <p className={css.privasi}>
          <ShieldCheck size={18} aria-hidden="true" />
          Koordinat dikirim sekali ke layanan zonasi PVMBG lewat server kami
          untuk mencocokkan zona. Lentera Bumi tidak menyimpan lokasi atau
          riwayatnya.
        </p>
        <Atribusi meta={meta} />
      </div>
    </>
  );
}

/** Rekomendasi sebagai daftar bernomor bila sumbernya bisa dipecah; bila tidak, HTML asli yang sudah disaring. */
const BUTIR_AWAL = 3;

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

function BarisZona({
  ikon,
  alis,
  judul,
  ket,
}: {
  ikon: ReactNode;
  alis: string;
  judul: string | null;
  ket: string;
}) {
  return (
    <li className={css.barisZona} data-di-luar={judul === null || undefined}>
      <span className={css.ikonZona} aria-hidden="true">
        {ikon}
      </span>
      <div>
        <p className={css.alisZona}>{alis}</p>
        <p className={css.judulZona}>
          {judul ?? "Di luar zona yang dipetakan"}
        </p>
        <p className={css.ketZona}>{ket}</p>
      </div>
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
          <p className={css.leadGelap}>
            Ini ringkasan tingkat kabupaten. Zona bahaya dihitung per titik,
            jadi untuk mengetahui zona di rumah Anda, pakai GPS dari lokasi itu
            atau pilih titiknya di peta.
          </p>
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
                      {t.waktu.lokal.slice(0, 16)} {t.waktu.zona} ·{" "}
                      {hurufJudul(t.kelurahan)}, Kec. {hurufJudul(t.kecamatan)}
                    </p>
                    <h3 className={css.gtJudul}>{t.judul}</h3>
                    <p>{t.deskripsi}</p>
                    <p className={css.gtRekomendasi}>
                      <strong>Rekomendasi: </strong>
                      {t.rekomendasi ?? "Kajian lapangan berjalan."}
                    </p>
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
