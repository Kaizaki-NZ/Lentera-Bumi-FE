"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Loader2, LocateFixed, MapPin, Search } from "lucide-react";
import { LABEL_ARSIP } from "@/komponen/Atribusi";
import type { Titik } from "@/kontrak";
import { api } from "@/klien/api";
import { hurufJudul } from "@/klien/format";
import { useData } from "@/klien/useData";
import { useGps } from "@/klien/useGps";
import { waktuLengkap } from "../beranda/data";
import { MeterKerentanan } from "./BagianGerakanTanah";
import css from "./gerakan-tanah.module.css";
import tata from "./tata.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";
import { Selengkapnya } from "@/komponen/Selengkapnya";

/**
 * "Apakah kampung saya rawan longsor?" (Figma 25:1434).
 * Zona kerentanan hanya bisa dihitung untuk titik, jadi jalurnya GPS. Titik disimpan di memori saja,
 * tidak di URL atau penyimpanan. Pilihan kecamatan ada di Cek Lokasi (ringkasan per kabupaten).
 */
export function CekZona() {
  const [titik, setTitik] = useState<Titik | null>(null);
  const gps = useGps(setTitik);
  const meminta = gps.status.tahap === "meminta";

  return (
    <section className={tata.pita} aria-labelledby="judul-cek-zona">
      <div className={tata.bingkai}>
        <div className={tata.pitaTata}>
          <div className={tata.cekKiri}>
            <JudulPerKata id="judul-cek-zona" className={tata.judulM}>
              {"Apakah kampung saya rawan longsor?"}
            </JudulPerKata>
            <div className={tata.bidang}>
              <span className={tata.bidangLabel} id="label-kecamatan">
                Kecamatan
              </span>
              <div className={tata.kolom}>
                <Search size={20} aria-hidden="true" />
                <Link href="/cek-lokasi" className={tata.kolomIsi} aria-describedby="bantuan-kecamatan">
                  <span className={tata.lebarSaja}>Ketik nama kecamatan, mis. Cangkringan</span>
                  <span className={tata.hpSaja}>Nama kecamatan</span>
                </Link>
                <button
                  type="button"
                  className={tata.tombolGps}
                  onClick={gps.minta}
                  disabled={meminta}
                  aria-describedby="status-gps-gt"
                >
                  {meminta ? (
                    <Loader2 size={18} className={css.putar} aria-hidden="true" />
                  ) : (
                    <LocateFixed size={18} aria-hidden="true" />
                  )}
                  {meminta ? (
                    "Mencari…"
                  ) : (
                    <>
                      <span className={tata.lebarSaja}>Pakai </span>GPS
                    </>
                  )}
                </button>
              </div>
              <p id="status-gps-gt" className={tata.statusGps} role="status">
                {gps.status.tahap === "gagal" ? gps.status.pesan : ""}
              </p>
              <p id="bantuan-kecamatan" className={tata.bantuan}>
                Pilih dari daftar kecamatan resmi, atau pakai GPS. Lokasi hanya dipakai untuk mencocokkan zona bahaya
                PVMBG, tidak disimpan.
              </p>
            </div>
          </div>

          {titik ? <HasilZona key={`${titik.lat},${titik.lng}`} titik={titik} /> : <KartuPenjelas />}
        </div>
      </div>
    </section>
  );
}

function KartuPenjelas() {
  return (
    <div className={tata.hasil}>
      <p className={tata.alis}>
        <MapPin size={16} aria-hidden="true" />
        Zona kerentanan gerakan tanah
      </p>
      <p className={tata.judulHasil}>Lihat zona di titik tempat Anda berdiri.</p>
      <Selengkapnya label="Di mana longsor biasa terjadi">
        <p>
          Gerakan tanah dapat terjadi di daerah yang berbatasan dengan lembah sungai, gawir, tebing jalan, atau lereng
          yang mengalami gangguan, terutama jika curah hujan di atas normal.
        </p>
      </Selengkapnya>
      <Fakta />
    </div>
  );
}

/** Atribusi wajib (Ketentuan Teknis 8.1, 8.4): sumber literal, waktu, label "Data lama", dan bukan kanal resmi. */
function Fakta({ diperbarui, basi }: { diperbarui?: string | null; basi?: boolean }) {
  return (
    <>
    <dl className={tata.fakta}>
      <div>
        <dt>Sumber</dt>
        <dd>MAGMA Indonesia, PVMBG (peta zonasi)</dd>
      </div>
      <div>
        <dt>Sifat</dt>
        <dd>Kerentanan, bukan ramalan</dd>
      </div>
      {diperbarui && (
        <div>
          <dt>Dicek</dt>
          <dd>
            {diperbarui}
            {basi && <> · {LABEL_ARSIP}</>}
          </dd>
        </div>
      )}
    </dl>
    <p className={tata.teksHasil}>Lentera Bumi bukan kanal peringatan resmi PVMBG.</p>
    </>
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
      <div className={tata.hasil} aria-busy="true">
        <p className={tata.alis}>Mencocokkan dengan peta zonasi PVMBG…</p>
        <div className={css.kerangkaGelap} style={{ height: "2.5rem", width: "80%" }} />
        <div className={css.kerangkaGelap} style={{ height: "4rem" }} />
      </div>
    );
  }
  if (data.status === "gagal") {
    return (
      <div className={tata.hasil} role="alert">
        <p className={tata.judulHasil}>Zona belum bisa dicek.</p>
        <p className={tata.teksHasil}>{data.galat.message}</p>
        <button type="button" className={tata.tombolTerang} onClick={data.ulangi}>
          Coba lagi
        </button>
      </div>
    );
  }

  const { data: hasil, meta } = data.hasil;
  const zona = hasil.gerakanTanah;
  return (
    <div className={tata.hasil}>
      <div className={tata.alisBaris}>
        <p className={tata.alis}>
          <MapPin size={16} aria-hidden="true" />
          {hurufJudul(hasil.kabupaten)} · {hurufJudul(hasil.provinsi)}
        </p>
        {zona && <MeterKerentanan teks={zona.tingkat} gelap />}
      </div>
      <p className={tata.judulHasil} tabIndex={-1} ref={judul}>
        {zona
          ? `Zona kerentanan gerakan tanah ${zona.tingkat.toLowerCase()}.`
          : "Peta PVMBG tidak mencantumkan zona kerentanan gerakan tanah di titik ini."}
      </p>
      <p className={tata.teksHasil}>
        {zona ? zona.keterangan : "Bukan berarti bebas longsor. Tetap waspadai tanda awalnya, terutama saat hujan deras."}
      </p>
      <Fakta diperbarui={waktuLengkap(meta.diperbaruiSumber ?? meta.diambil)} basi={meta.basi} />
      <Link href="/cek-lokasi" className={tata.tautanTerang}>
        Cek bahaya lain lewat Cek Lokasi
        <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </div>
  );
}
