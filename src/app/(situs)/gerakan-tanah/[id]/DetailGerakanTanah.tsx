"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Clock, MapPin, Search } from "lucide-react";
import type { Meta, TanggapanGerakanTanah } from "@/kontrak";
import { api, GalatApi } from "@/klien/api";
import { useData } from "@/klien/useData";
import { tanggalResmi } from "@/klien/format";
import { Atribusi } from "@/komponen/Atribusi";
import { KartuHubungi } from "@/komponen/KartuHubungi";
import { hari, koordinat, urlAman } from "../../gempa/format-gempa";
import { MeterKerentanan, StatusTanggapan, TandaAwal } from "../BagianGerakanTanah";
import { wilayah, wilayahRinci } from "../format-gerakan-tanah";
import css from "../gerakan-tanah.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";

/** Id MAGMA atau id lain yang aman dipakai di path. */
const ID_SAH = /^[A-Za-z0-9-]{1,64}$/;

export function DetailGerakanTanah({ id }: { id: string }) {
  const sah = ID_SAH.test(id);
  const data = useData(
    () =>
      sah
        ? api.gerakanTanah.detail(id)
        : Promise.reject(new GalatApi("TIDAK_DITEMUKAN", 404, "Id tanggapan gerakan tanah tidak dikenal.")),
    `gerakan-tanah:${id}`,
  );

  if (data.status === "memuat") {
    return (
      <div aria-busy="true" aria-label="Memuat tanggapan gerakan tanah" className={css.kerangkaWadah}>
        <div className={`${css.kerangka} ${css.kerangkaUtama}`} />
        <div className={`${css.kerangka} ${css.kerangkaBaris}`} />
      </div>
    );
  }
  if (data.status === "gagal") {
    const tidakAda = data.galat instanceof GalatApi && data.galat.kode === "TIDAK_DITEMUKAN";
    return (
      <div className={css.gagal} role="alert">
        <JudulPerKata as="h1" saatMuat className={css.judulBagian}>
          {tidakAda ? "Tanggapan gerakan tanah tidak ditemukan" : "Tanggapan gerakan tanah belum bisa dimuat"}
        </JudulPerKata>
        <p>{data.galat.message}</p>
        <div className={css.aksi}>
          {!tidakAda && (
            <button type="button" className={css.tombolUtama} onClick={data.ulangi}>
              Coba lagi
            </button>
          )}
          <Link href="/gerakan-tanah" className={css.tombolKedua}>
            Lihat semua tanggapan
          </Link>
        </div>
      </div>
    );
  }
  return <Isi g={data.hasil.data} meta={data.hasil.meta} />;
}

function Isi({ g, meta }: { g: TanggapanGerakanTanah; meta: Meta }) {
  useEffect(() => {
    document.title = `Gerakan tanah ${wilayah(g)} · Lentera Bumi`;
    document.querySelector<HTMLElement>("#isi h1")?.focus({ preventScroll: true });
  }, [g]);

  return (
    <article className={css.halaman}>
      <nav aria-label="Lokasi halaman" className={css.remah}>
        <Link href="/">Beranda</Link>
        <span aria-hidden="true">/</span>
        <Link href="/gerakan-tanah">Gerakan tanah</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{g.kabupaten}</span>
      </nav>

      <section className={css.sorotan} aria-label="Ringkasan kejadian">
        <div className={css.kartuGelap}>
          <p className={css.alisGelap}>
            <Clock size={16} aria-hidden="true" />
            Kejadian · {hari(g.waktu)} {g.waktu.lokal.slice(11, 16)} {g.waktu.zona}
          </p>
          <JudulPerKata as="h1" saatMuat className={css.judulDetail} tabIndex={-1}>
            {wilayah(g)}
          </JudulPerKata>
          <p className={css.teksGelap}>{wilayahRinci(g)}</p>
          <dl className={css.fakta}>
            <div>
              <dt>Kerentanan</dt>
              <dd>
                <MeterKerentanan teks={g.kerentanan} gelap />
              </dd>
            </div>
            <div>
              <dt>Tanggapan</dt>
              <dd>{g.rekomendasi ? "Rekomendasi terbit" : "Kajian lapangan berjalan"}</dd>
            </div>
            <div>
              <dt>Titik</dt>
              <dd>{koordinat(g.titik.lat, g.titik.lng)}</dd>
            </div>
          </dl>
        </div>
        <Foto g={g} />
      </section>

      <div className={css.duaKolom}>
        <div className={css.daftarBagian}>
          <section aria-labelledby="judul-kejadian" className={css.bacaan}>
            <JudulPerKata id="judul-kejadian" className={css.judulBagian}>
              {"Kejadian"}
            </JudulPerKata>
            <TeksTanggapan teks={g.deskripsi} />
            {g.deskripsi.trimEnd().endsWith("…") && (
              <p className={css.ket}>Ringkasan dari MAGMA dibatasi 300 karakter. Teks lengkapnya ada di MAGMA.</p>
            )}
          </section>

          <section aria-labelledby="judul-rekomendasi" className={css.kartuRekomendasi}>
            <div className={css.pitaKepala}>
              <JudulPerKata id="judul-rekomendasi" className={css.judulBagian}>
                {"Rekomendasi Badan Geologi"}
              </JudulPerKata>
              <StatusTanggapan rekomendasi={g.rekomendasi} />
            </div>
            {g.rekomendasi ? (
              <>
                <TeksTanggapan teks={g.rekomendasi} besar />
                <p className={css.ket}>Disalin dari tanggapan PVMBG tanpa diubah.</p>
              </>
            ) : (
              <p className={css.bacaanBesar}>
                <Search size={18} aria-hidden="true" className={css.ikonSebaris} />
                Tim PVMBG masih mengkaji lokasi ini dan belum menerbitkan rekomendasi. Sementara itu, ikuti arahan BPBD
                dan aparat setempat.
              </p>
            )}
            <p className={css.ket}>Diperbarui sumber: {tanggalResmi(g.diperbarui)}</p>
          </section>

          <div className={css.aksi}>
            <Link href="/cek-lokasi" className={css.tombolUtama}>
              <MapPin size={18} aria-hidden="true" />
              Cek zona di lokasi saya
            </Link>
            <Link href="/gerakan-tanah" className={css.tombolKedua}>
              Semua tanggapan
            </Link>
          </div>
          <Atribusi meta={meta} />
        </div>
        <div className={css.samping}>
          <TandaAwal />
          <KartuHubungi kabupaten={g.kabupaten} provinsi={g.provinsi} />
        </div>
      </div>
    </article>
  );
}

/** Deteksi baris subjudul singkat pada teks polos laporan PVMBG (mis. "Morfologi", "Geologi"). */
function adalahSubjudul(baris: string) {
  return (
    baris.length <= 65 &&
    /^[A-Z]/.test(baris) &&
    !/[.;?!,…]$/.test(baris) &&
    !/^\d+[.)]\s/.test(baris)
  );
}

/**
 * Memecah teks laporan PVMBG per baris baru menjadi paragraf terpisah dan subjudul rapi
 * tanpa mengubah satu kata pun dari teks sumber.
 */
function TeksTanggapan({ teks, besar }: { teks: string; besar?: boolean }) {
  const baris = teks
    .split(/\r?\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return (
    <div className={besar ? `${css.paragrafDaftar} ${css.bacaanBesar}` : css.paragrafDaftar}>
      {baris.map((b, i) =>
        adalahSubjudul(b) ? (
          <h3 key={i} className={css.subJudulBacaan}>
            {b}
          </h3>
        ) : (
          <p key={i} className={css.paragrafRata}>
            {b}
          </p>
        ),
      )}
    </div>
  );
}

/** Foto lapangan bila ada. Kalau tidak ada atau gagal dimuat, panel tidak dirender dan kartu ringkasan melebar. */
function Foto({ g }: { g: TanggapanGerakanTanah }) {
  const [gagal, setGagal] = useState(false);
  const src = urlAman(g.foto);
  if (!src || gagal) return null;
  return (
    <figure className={css.panelFoto}>
      {/* eslint-disable-next-line @next/next/no-img-element -- gambar dari proxy /api/gambar, ukurannya tidak diketahui */}
      <img src={src} alt={`Foto lapangan gerakan tanah di ${wilayah(g)}`} className={css.foto} onError={() => setGagal(true)} />
      <figcaption className={css.panelKet}>Foto lapangan PVMBG</figcaption>
    </figure>
  );
}
