"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronRight, Loader2, LocateFixed, MapPin, ShieldCheck } from "lucide-react";
import type { Titik } from "@/kontrak";
import { api } from "@/klien/api";
import { useData } from "@/klien/useData";
import { useGps } from "@/klien/useGps";
import { Atribusi } from "@/komponen/Atribusi";
import { MeterKerentanan } from "./BagianGerakanTanah";
import css from "./gerakan-tanah.module.css";

/**
 * "Apakah kampung saya rawan longsor?" (desain Desktop 06).
 * Zona kerentanan hanya bisa dihitung untuk titik, jadi jalurnya GPS. Titik disimpan di memori saja,
 * tidak di URL atau penyimpanan. Tanpa GPS, warga diarahkan ke Cek Lokasi (ringkasan per kabupaten).
 */
export function CekZona() {
  const [titik, setTitik] = useState<Titik | null>(null);
  const gps = useGps(setTitik);
  const meminta = gps.status.tahap === "meminta";

  return (
    <section className={css.pita} aria-labelledby="judul-cek-zona">
      <div className={css.cekKiri}>
        <h2 id="judul-cek-zona" className={css.judulCek}>
          Apakah kampung saya rawan longsor?
        </h2>
        <p className={css.lead}>
          Kami cocokkan titik Anda dengan peta zona kerentanan gerakan tanah PVMBG. Zona menunjukkan seberapa mudah
          lereng di sana bergerak, bukan ramalan kapan longsor terjadi.
        </p>
        <button type="button" className={css.tombolUtama} onClick={gps.minta} disabled={meminta} aria-describedby="status-gps-gt">
          {meminta ? <Loader2 size={20} className={css.putar} aria-hidden="true" /> : <LocateFixed size={20} aria-hidden="true" />}
          {meminta ? "Menentukan lokasi…" : titik ? "Cek ulang lokasi saya" : "Pakai lokasi saya"}
        </button>
        <p id="status-gps-gt" className={css.statusGps} role="status">
          {gps.status.tahap === "gagal" ? gps.status.pesan : ""}
        </p>
        <p className={css.ket}>
          Tanpa GPS?{" "}
          <Link href="/cek-lokasi" className={css.tautanPanah}>
            Pilih kecamatan di Cek Lokasi
            <ChevronRight size={16} aria-hidden="true" />
          </Link>
        </p>
        <p className={css.privasi}>
          <ShieldCheck size={18} aria-hidden="true" />
          Lokasi dikirim sekali untuk mencocokkan zona, lalu dibuang. Lentera Bumi tidak menyimpannya.
        </p>
      </div>

      {titik ? <HasilZona key={`${titik.lat},${titik.lng}`} titik={titik} /> : <KartuPenjelas />}
    </section>
  );
}

function KartuPenjelas() {
  return (
    <div className={css.kartuGelap}>
      <p className={css.alisGelap}>
        <MapPin size={16} aria-hidden="true" />
        Zona kerentanan gerakan tanah
      </p>
      <p className={css.judulGelap}>Lihat zona di titik tempat Anda berdiri.</p>
      <p className={css.teksGelap}>
        Gerakan tanah lebih mudah terjadi di lereng terjal, tebing jalan, dan tepi lembah sungai, terutama saat curah
        hujan di atas normal.
      </p>
      <Fakta />
    </div>
  );
}

function Fakta() {
  return (
    <dl className={css.fakta}>
      <div>
        <dt>Sumber</dt>
        <dd>Peta zonasi PVMBG</dd>
      </div>
      <div>
        <dt>Sifat</dt>
        <dd>Kerentanan, bukan ramalan</dd>
      </div>
    </dl>
  );
}

function HasilZona({ titik }: { titik: Titik }) {
  const data = useData(() => api.cekLokasi.titik(titik), `titik:${titik.lat},${titik.lng}`);
  const judul = useRef<HTMLParagraphElement>(null);
  const berhasil = data.status === "berhasil";
  // Pembaca layar langsung mendengar hasilnya begitu zona selesai dicocokkan.
  useEffect(() => {
    if (berhasil) judul.current?.focus({ preventScroll: true });
  }, [berhasil]);

  if (data.status === "memuat") {
    return (
      <div className={css.kartuGelap} aria-busy="true">
        <p className={css.alisGelap}>Mencocokkan dengan peta zonasi PVMBG…</p>
        <div className={css.kerangkaGelap} style={{ height: "2.5rem", width: "80%" }} />
        <div className={css.kerangkaGelap} style={{ height: "4rem" }} />
      </div>
    );
  }
  if (data.status === "gagal") {
    return (
      <div className={css.kartuGelap} role="alert">
        <p className={css.judulGelap}>Zona belum bisa dicek.</p>
        <p className={css.teksGelap}>{data.galat.message}</p>
        <button type="button" className={css.tombolTerang} onClick={data.ulangi}>
          Coba lagi
        </button>
      </div>
    );
  }

  const { data: hasil, meta } = data.hasil;
  const zona = hasil.gerakanTanah;
  return (
    <div className={css.hasilWadah}>
      <div className={css.kartuGelap}>
        <div className={css.alisBaris}>
          <p className={css.alisGelap}>
            <MapPin size={16} aria-hidden="true" />
            {hasil.kabupaten} · {hasil.provinsi}
          </p>
          {zona && <MeterKerentanan teks={zona.tingkat} gelap />}
        </div>
        <p className={css.judulGelap} tabIndex={-1} ref={judul}>
          {zona
            ? `Zona kerentanan gerakan tanah ${zona.tingkat.toLowerCase()}.`
            : "Peta PVMBG tidak mencantumkan zona kerentanan gerakan tanah di titik ini."}
        </p>
        <p className={css.teksGelap}>
          {zona
            ? zona.keterangan
            : "Bukan berarti bebas longsor. Tetap waspadai tanda awalnya, terutama saat hujan deras."}
        </p>
        <Fakta />
        <Link href="/cek-lokasi" className={css.tautanTerangPanah}>
          Cek bahaya lain lewat Cek Lokasi
          <ChevronRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <Atribusi meta={meta} />
    </div>
  );
}
