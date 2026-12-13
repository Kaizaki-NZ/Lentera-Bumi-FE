"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { CircleCheck, CircleHelp, CircleX, ExternalLink, ShieldCheck, Waves } from "lucide-react";
import type { Gempa, GunungApiRingkas, Meta } from "@/kontrak";
import { api } from "@/klien/api";
import { cekKabar, type HasilCekKabar } from "@/klien/cek-kabar";
import { ROMAWI, tanggalResmi, waktuResmi } from "@/klien/format";
import { gabungMeta } from "@/klien/meta";
import { useData } from "@/klien/useData";
import { Atribusi } from "@/komponen/Atribusi";
import { BadgeLevel } from "@/komponen/BadgeLevel";
import css from "./cek-kabar.module.css";
import { Selengkapnya } from "@/komponen/Selengkapnya";

type Resmi = { gunung: GunungApiRingkas[]; gempa: Gempa[]; meta: Meta };

const CONTOH =
  "Info terbaru: Gunung Merapi naik ke level IV Awas, warga Sleman diminta segera mengungsi! Tadi juga ada gempa magnitudo 5,9 di selatan Jawa. Sebarkan!";

/**
 * Cek Kabar (eksplorasi "Cek Kabar + Kabar Siap Kirim"). Pesan dicocokkan di browser dengan
 * daftar gunung api dan kajian gempa PVMBG. Hasilnya hanya tiga: sama, berbeda (nilai resmi ditampilkan),
 * atau belum ada di data resmi. Tidak pernah menyatakan pesan "hoaks" atau "benar".
 */
export function CekKabar() {
  const idTeks = useId();
  const [teks, setTeks] = useState("");
  const [hasil, setHasil] = useState<HasilCekKabar | null>(null);
  const resmi = useData<Resmi>(async () => {
    const [g, e1, e2] = await Promise.all([
      api.gunungApi.daftar(),
      api.gempa.daftar(1),
      api.gempa.daftar(2).catch(() => null),
    ]);
    // Satu atribusi untuk tiga respons: "Data lama" bila salah satunya basi.
    const meta = gabungMeta([g.meta, e1.meta, e2?.meta]) ?? g.meta;
    return { gunung: g.data, gempa: [...e1.data.item, ...(e2?.data.item ?? [])], meta };
  }, "cek-kabar");

  const siap = resmi.status === "berhasil";
  const cocokkan = () => {
    if (resmi.status !== "berhasil" || !teks.trim()) return;
    setHasil(cekKabar(teks, resmi.hasil.gunung, resmi.hasil.gempa));
  };

  return (
    <div className={css.halaman} data-penuh>
      <header className={css.kepala}>
        <nav aria-label="Lokasi halaman" className={css.remah}>
          <Link href="/">Beranda</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Cek kabar berantai</span>
        </nav>
        <h1 className={css.judul}>Cek kabar berantai</h1>
        <p className={css.lead}>Tempel pesan WhatsApp. Kami cocokkan dengan data PVMBG.</p>
        <Selengkapnya>
          <p>
            Nama gunung, level, dan magnitudo di dalam pesan dicocokkan dengan data resmi PVMBG saat ini, langsung di HP
            Anda dan tanpa AI.
          </p>
        </Selengkapnya>
      </header>

      <form
        className={css.form}
        onSubmit={(e) => {
          e.preventDefault();
          cocokkan();
        }}
      >
        <label htmlFor={idTeks} className={css.label}>
          Isi pesan
        </label>
        <textarea
          id={idTeks}
          className={css.teks}
          rows={6}
          maxLength={4000}
          value={teks}
          onChange={(e) => {
            setTeks(e.target.value);
            setHasil(null);
          }}
          placeholder="Tempel pesan di sini"
        />
        <div className={css.aksi}>
          <button type="submit" className={css.tombolUtama} disabled={!siap || !teks.trim()}>
            Cocokkan dengan data resmi
          </button>
          <button
            type="button"
            className={css.tombolTeks}
            onClick={() => {
              setTeks(CONTOH);
              setHasil(null);
            }}
          >
            Pakai contoh pesan
          </button>
        </div>
        {resmi.status === "memuat" && <p className={css.ket}>Memuat data resmi PVMBG…</p>}
        {resmi.status === "gagal" && (
          <p className={css.ket} role="alert">
            {resmi.galat.message}{" "}
            <button type="button" className={css.tombolTeks} onClick={resmi.ulangi}>
              Coba lagi
            </button>
          </p>
        )}
        <p className={css.privasi}>
          <ShieldCheck size={18} aria-hidden="true" />
          Teks pesan tidak dikirim ke server mana pun. Yang diambil dari server hanya daftar status gunung api dan kajian
          gempa PVMBG.
        </p>
      </form>

      {hasil && resmi.status === "berhasil" && <Hasil hasil={hasil} meta={resmi.hasil.meta} />}
    </div>
  );
}

function Hasil({ hasil, meta }: { hasil: HasilCekKabar; meta: Meta }) {
  const kosong = hasil.gunung.length === 0 && hasil.gempa.length === 0;
  return (
    <section className={css.hasil} aria-labelledby="judul-hasil" aria-live="polite">
      <h2 id="judul-hasil" className={css.hasilJudul}>
        Hasil pencocokan
      </h2>
      {kosong && (
        <p className={css.kartu}>
          Tidak ada nama gunung api yang dipantau PVMBG atau angka magnitudo gempa di pesan ini, jadi tidak ada yang bisa
          dicocokkan. Cek sumber pesan, lalu buka MAGMA Indonesia atau BMKG langsung.
        </p>
      )}

      {hasil.gunung.map((h, i) => (
        <article key={i} className={css.kartu} data-hasil={h.hasil}>
          <p className={css.status}>
            {h.hasil === "sama" && (
              <>
                <CircleCheck size={20} aria-hidden="true" /> Level sama dengan data resmi
              </>
            )}
            {h.hasil === "berbeda" && (
              <>
                <CircleX size={20} aria-hidden="true" /> Level berbeda dari data resmi
              </>
            )}
            {h.hasil === "tanpa-level" && (
              <>
                <CircleHelp size={20} aria-hidden="true" /> Pesan menyebut {h.gunung.nama} tanpa level
              </>
            )}
          </p>
          <blockquote className={css.kutipan}>{h.kutipan}</blockquote>
          <dl className={css.banding}>
            {h.disebut !== null && (
              <div>
                <dt>Di pesan</dt>
                <dd>Level {ROMAWI[h.disebut]}</dd>
              </div>
            )}
            <div>
              <dt>Data resmi PVMBG</dt>
              <dd className={css.resmi}>
                <BadgeLevel level={h.gunung.level} />
                {h.gunung.berlakuSejak && <span className={css.ket}> · sejak {tanggalResmi(h.gunung.berlakuSejak)}</span>}
              </dd>
            </div>
          </dl>
          {h.gunung.kode && (
            <Link className={css.tautan} href={`/gunung-api/${h.gunung.kode}`}>
              Laporan dan rekomendasi {h.gunung.nama}
            </Link>
          )}
        </article>
      ))}

      {hasil.gempa.map((h, i) => (
        <article key={`g${i}`} className={css.kartu} data-hasil={h.cocok.length ? "sama" : "belum-ada"}>
          <p className={css.status}>
            {h.cocok.length ? (
              <>
                <CircleCheck size={20} aria-hidden="true" /> Ada kajian gempa PVMBG dengan magnitudo{" "}
                {h.disebut.toLocaleString("id-ID")}
              </>
            ) : (
              <>
                <CircleHelp size={20} aria-hidden="true" /> Belum ada di kajian gempa PVMBG terbaru
              </>
            )}
          </p>
          <blockquote className={css.kutipan}>{h.kutipan}</blockquote>
          {h.cocok.length > 0 ? (
            <ul className={css.daftar}>
              {h.cocok.map((e) => (
                <li key={e.id}>
                  <Link className={css.tautan} href={`/gempa/${encodeURIComponent(e.id)}`}>
                    M {e.magnitudo.toLocaleString("id-ID")} · {e.kotaTerdekat} · {waktuResmi(e.waktuKejadian)}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className={css.ket}>
              PVMBG hanya mengkaji sebagian gempa. Data gempa lengkap dan peringatan tsunami ada di BMKG.
            </p>
          )}
        </article>
      ))}

      {hasil.menyebutTsunami && (
        <article className={css.kartu}>
          <p className={css.status}>
            <Waves size={20} aria-hidden="true" /> Pesan menyebut tsunami
          </p>
          <p>Peringatan dini tsunami resmi hanya dikeluarkan BMKG. Cek langsung di situs atau aplikasi BMKG.</p>
          <a className={css.tautan} href="https://www.bmkg.go.id/" target="_blank" rel="noopener noreferrer">
            Buka bmkg.go.id <ExternalLink size={14} aria-hidden="true" />
            <span className="sr-only">(membuka tab baru)</span>
          </a>
        </article>
      )}

      <p className={css.ket}>Hanya nama gunung, level, dan magnitudo yang dicek. Ikuti arahan BPBD setempat.</p>
      <Selengkapnya label="Apa yang tidak dicek">
        <p>Isi lain pesan (perintah mengungsi, jumlah korban, foto) tidak bisa dicek di sini.</p>
      </Selengkapnya>
      <Atribusi meta={meta} />
    </section>
  );
}
