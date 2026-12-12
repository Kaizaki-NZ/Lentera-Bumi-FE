"use client";

import { ExternalLink, FileText } from "lucide-react";
import Link from "next/link";
import type { LaporanKhusus, Meta } from "@/kontrak";
import { api, GalatApi } from "@/klien/api";
import { useData } from "@/klien/useData";
import { Atribusi } from "@/komponen/Atribusi";
import { HtmlAman } from "@/komponen/HtmlAman";
import {
  bahayaLaporan,
  judulLaporan,
  nomorLaporan,
  ROUTE_SAH,
  tanggalLaporan,
} from "../../artikel/kabar";
import { Sampul } from "../../artikel/Sampul";
import css from "../../artikel/artikel.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";

/** Gambar hanya lewat proxy kita sendiri (CSP img-src 'self'). */
const gambarSah = (u: string) => u.startsWith("/api/gambar?u=");

/** Tautan keluar hanya ke https domain ESDM, seperti tautan "Lihat di MAGMA". */
function tautanEsdm(u: string | null) {
  if (!u) return null;
  try {
    const url = new URL(u);
    const esdm =
      url.hostname === "esdm.go.id" || url.hostname.endsWith(".esdm.go.id");
    return url.protocol === "https:" && esdm ? url.href : null;
  } catch {
    return null;
  }
}

export function DetailKabar({ route }: { route: string }) {
  const sah = ROUTE_SAH.test(route);
  const data = useData(
    () =>
      sah
        ? api.kabar.detail(route)
        : Promise.reject(
            new GalatApi("TIDAK_DITEMUKAN", 404, "Alamat kabar tidak dikenal."),
          ),
    `kabar:${route}`,
  );

  if (data.status === "memuat") {
    return (
      <div
        className={css.halaman}
        data-penuh
        aria-busy="true"
        aria-label="Memuat kabar"
        // Setinggi layar agar kaki halaman tidak melompat saat kabar selesai dimuat (CLS).
        style={{ minHeight: "100dvh" }}
      >
        <div className={css.kerangkaKisi} />
      </div>
    );
  }
  if (data.status === "gagal") {
    const tidakAda =
      data.galat instanceof GalatApi && data.galat.kode === "TIDAK_DITEMUKAN";
    return (
      <div className={css.halaman} data-penuh role="alert">
        <JudulPerKata as="h1" saatMuat className={css.judulBaca}>
          {tidakAda ? "Kabar tidak ditemukan" : "Kabar belum bisa dimuat"}
        </JudulPerKata>
        <p className={css.lead}>{data.galat.message}</p>
        <div className={css.muatLagi}>
          {!tidakAda && (
            <button
              type="button"
              className={css.tombolGaris}
              onClick={data.ulangi}
            >
              Coba lagi
            </button>
          )}
          <Link href="/artikel?kategori=kabar" className={css.tombolTeks}>
            Lihat semua kabar
          </Link>
        </div>
      </div>
    );
  }
  return <Isi l={data.hasil.data} meta={data.hasil.meta} />;
}

function Isi({ l, meta }: { l: LaporanKhusus; meta: Meta }) {
  const sumber = tautanEsdm(l.tautanSumber);
  const lampiran = l.lampiran.filter((b) => tautanEsdm(b.url));
  const gambar = [...l.peta, ...l.gambar].filter((b) => gambarSah(b.url));

  return (
    <article className={css.halaman} data-penuh>
      <nav aria-label="Lokasi halaman" className={css.remah}>
        <Link href="/">Beranda</Link>
        <span aria-hidden="true">/</span>
        <Link href="/artikel?kategori=kabar">Kabar &amp; artikel</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Kabar bencana</span>
      </nav>

      <header className={css.kepalaBaca}>
        <p className={css.alisAksen}>Kabar bencana · Rilis resmi PVMBG</p>
        <JudulPerKata as="h1" saatMuat className={css.judulBaca}>
          {judulLaporan(l)}
        </JudulPerKata>
        <dl className={css.meta}>
          <div>
            <dt>Diterbitkan</dt>
            <dd>PVMBG, Badan Geologi</dd>
          </div>
          {l.nomorSurat && (
            <div>
              <dt>Nomor</dt>
              <dd>{nomorLaporan(l.nomorSurat)?.slice(4)}</dd>
            </div>
          )}
          <div>
            <dt>Tanggal</dt>
            <dd>
              <time dateTime={l.tanggal}>{tanggalLaporan(l.tanggal)}</time>
            </dd>
          </div>
          {l.penulis && (
            <div>
              <dt>Penyusun</dt>
              <dd>{l.penulis.replace(/\s+/g, " ")}</dd>
            </div>
          )}
          {l.gunung && (
            <div>
              <dt>Gunung api</dt>
              <dd>
                <Link href={`/gunung-api/${encodeURIComponent(l.gunung.kode)}`}>
                  {l.gunung.nama}
                </Link>
              </dd>
            </div>
          )}
        </dl>
      </header>

      <Sampul bahaya={bahayaLaporan(l)} nada={2} besar />

      <div className={css.tataBacaKabar}>
        <div className={css.isiBaca}>
          <HtmlAman className={css.isiRilis} html={l.contentHtml} />

          {gambar.length > 0 && (
            <section aria-labelledby="judul-gambar" className={css.bagian}>
              <JudulPerKata id="judul-gambar" className={css.alis}>
                {"Peta dan gambar dari rilis"}
              </JudulPerKata>
              <ul className={css.galeriRilis}>
                {gambar.map((g) => (
                  <li key={g.url}>
                    <figure>
                      {/* eslint-disable-next-line @next/next/no-img-element -- gambar lewat proxy /api/gambar, ukuran tidak diketahui */}
                      <img
                        src={g.url}
                        alt={g.keterangan ?? g.nama}
                        loading="lazy"
                      />
                      <figcaption>{g.keterangan ?? g.nama}</figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="judul-sumber-rilis" className={css.sumber}>
            <JudulPerKata id="judul-sumber-rilis" className={css.alis}>
              {"Sumber"}
            </JudulPerKata>
            <ul>
              {sumber && (
                <li>
                  <a href={sumber} target="_blank" rel="noopener noreferrer">
                    Rilis asli di vsi.esdm.go.id{" "}
                    <ExternalLink size={14} aria-hidden="true" />
                    <span className="sr-only">(membuka situs lain)</span>
                  </a>
                </li>
              )}
              {lampiran.map((b) => (
                <li key={b.url}>
                  <a
                    href={tautanEsdm(b.url) ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FileText size={14} aria-hidden="true" /> {b.nama}
                    <span className="sr-only">
                      (berkas, membuka situs lain)
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <p className={css.penafian}>
              Teks di atas adalah rilis resmi PVMBG, tidak diubah oleh Lentera
              Bumi. Saat bencana, ikuti arahan BPBD dan petugas setempat.
            </p>
          </section>

          <Atribusi meta={meta} />
        </div>
      </div>
    </article>
  );
}
