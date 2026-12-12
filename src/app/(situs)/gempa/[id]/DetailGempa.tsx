"use client";

import Link from "next/link";
import { useEffect, useMemo, type CSSProperties } from "react";
import { MapPin } from "lucide-react";
import type { Gempa, Meta } from "@/kontrak";
import { api, GalatApi } from "@/klien/api";
import { useData } from "@/klien/useData";
import { Atribusi } from "@/komponen/Atribusi";
import { HtmlAman } from "@/komponen/HtmlAman";
import { butirRekomendasi } from "@/klien/rekomendasi";
import { magnitudo, rapikanLokasi } from "../format-gempa";
import { KartuGempaUtama, PanelPosisi } from "../KartuGempa";
import css from "../gempa.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";

/** UUID MAGMA atau id lain yang aman dipakai di path. */
const ID_SAH = /^[A-Za-z0-9-]{1,64}$/;

export function DetailGempa({ id }: { id: string }) {
  const sah = ID_SAH.test(id);
  const data = useData(
    () => (sah ? api.gempa.detail(id) : Promise.reject(new GalatApi("TIDAK_DITEMUKAN", 404, "Id kajian gempa tidak dikenal."))),
    `gempa:${id}`,
  );

  if (data.status === "memuat") {
    return (
      <div aria-busy="true" aria-label="Memuat kajian gempa" className={css.kerangkaWadah}>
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
          {tidakAda ? "Kajian gempa tidak ditemukan" : "Kajian gempa belum bisa dimuat"}
        </JudulPerKata>
        <p>{data.galat.message}</p>
        <div className={css.aksi}>
          {!tidakAda && (
            <button type="button" className={css.tombolUtama} onClick={data.ulangi}>
              Coba lagi
            </button>
          )}
          <Link href="/gempa" className={css.tombolKedua}>
            Lihat semua kajian gempa
          </Link>
        </div>
      </div>
    );
  }
  return <Isi g={data.hasil.data} meta={data.hasil.meta} />;
}

function Isi({ g, meta }: { g: Gempa; meta: Meta }) {
  // Aman memakai DOMParser saat render: Isi baru tampil di browser setelah data dimuat.
  const butir = useMemo(() => butirRekomendasi(g.rekomendasiHtml), [g.rekomendasiHtml]);

  useEffect(() => {
    document.title = `Gempa M ${magnitudo(g.magnitudo)} ${rapikanLokasi(g.lokasi)} · Lentera Bumi`;
    document.querySelector<HTMLElement>("#isi h1")?.focus({ preventScroll: true });
  }, [g.magnitudo, g.lokasi]);

  return (
    <article className={css.halaman}>
      <nav aria-label="Lokasi halaman" className={css.remah}>
        <Link href="/">Beranda</Link>
        <span aria-hidden="true">/</span>
        <Link href="/gempa">Gempa bumi</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">M {magnitudo(g.magnitudo)}</span>
      </nav>

      <section className={css.sorotan} aria-label="Ringkasan kejadian">
        <KartuGempaUtama g={g} judul="h1" label="Waktu kejadian" />
        <PanelPosisi g={g} />
      </section>

      <section aria-labelledby="judul-rekomendasi" className={css.pita}>
        <div className={css.pitaKepala}>
          <JudulPerKata id="judul-rekomendasi" className={css.judulBagian}>
            {"Rekomendasi Badan Geologi"}
          </JudulPerKata>
          <p className={css.ket}>Disalin dari kajian PVMBG tanpa diubah.</p>
        </div>
        {butir ? (
          <ol className={css.rekomendasi} style={{ "--kolom": Math.min(butir.length, 3) } as CSSProperties}>
            {butir.map((teks, i) => (
              <li key={i}>
                <span className={css.nomor} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p>{teks}</p>
              </li>
            ))}
          </ol>
        ) : (
          <div className={css.kartuPutih}>
            <HtmlAman html={g.rekomendasiHtml} className={css.html} />
          </div>
        )}
      </section>

      <section aria-labelledby="judul-kajian" className={css.kajian}>
        <JudulPerKata id="judul-kajian" className={css.judulBagian}>
          {"Kajian geologi"}
        </JudulPerKata>
        <p className={css.ket}>{rapikanLokasi(g.judul)}</p>
        <HtmlAman html={g.deskripsiHtml} className={css.kajianIsi} />
        <div className={css.aksi}>
          <Link href="/cek-lokasi" className={css.tombolUtama}>
            <MapPin size={18} aria-hidden="true" />
            Cek zona gempa di lokasi saya
          </Link>
          <Link href="/gempa" className={css.tombolKedua}>
            Semua kajian gempa
          </Link>
        </div>
      </section>

      <Atribusi meta={meta} />
    </article>
  );
}
