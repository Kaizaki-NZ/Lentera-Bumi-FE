"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Activity, ArrowRight, Check, CloudSun, Database, ExternalLink, FileText, Plane, Wind } from "lucide-react";
import { TautanMagma, LABEL_ARSIP } from "@/komponen/Atribusi";
import type { GunungApiDetail, JumlahHarian, Meta, TrenGempa, Waktu } from "@/kontrak";
import { api, GalatApi } from "@/klien/api";
import { artinya, sektorDari, jarakKm, type Sektor } from "@/klien/artinya";
import { ROMAWI } from "@/klien/format";
import { butirRekomendasi } from "@/klien/rekomendasi";
import { useData } from "@/klien/useData";
import { BadgeLevel } from "@/komponen/BadgeLevel";
import { HtmlAman } from "@/komponen/HtmlAman";
import { waktuLengkap } from "../../beranda/data";
import css from "./detail.module.css";
import { MawarAbu } from "./MawarAbu";
import { KameraPengamatan } from "./PengamatanLanjut";
import { JudulPerKata } from "@/komponen/JudulPerKata";
import { GambarProxy } from "@/komponen/GambarProxy";
import kisiGambar from "@/komponen/GambarProxy.module.css";

const KODE_SAH = /^[A-Z0-9]{2,6}$/;
/** Jendela riwayat: perubahan level 90 hari terakhir, grafik 14 hari terakhir. */
const HARI_RIWAYAT = 90;
const HARI_GRAFIK = 14;

export function DetailGunungApi({ kode }: { kode: string }) {
  const sah = KODE_SAH.test(kode);
  const data = useData(
    () => (sah ? api.gunungApi.detail(kode) : Promise.reject(new GalatApi("TIDAK_DITEMUKAN", 404, "Kode gunung api tidak dikenal."))),
    `gunung-api:${kode}`,
  );

  if (data.status === "memuat") return <Kerangka />;
  if (data.status === "gagal") {
    const tidakAda = data.galat instanceof GalatApi && data.galat.kode === "TIDAK_DITEMUKAN";
    return (
      <div className={css.gagal} role="alert">
        <JudulPerKata as="h1" saatMuat className={css.judulGagal}>
          {tidakAda ? "Gunung api tidak ditemukan" : "Data gunung api belum bisa dimuat"}
        </JudulPerKata>
        <p>{data.galat.message}</p>
        <div className={css.aksi}>
          {!tidakAda && (
            <button type="button" className={css.tombolPrimer} onClick={data.ulangi}>
              Coba lagi
            </button>
          )}
          <Link href="/gunung-api" className={css.tombolSekunder}>
            Lihat daftar gunung api
          </Link>
        </div>
      </div>
    );
  }
  return <Isi g={data.hasil.data} meta={data.hasil.meta} />;
}

/* ───────────── Format ───────────── */

const tanggalPanjang = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const tanggalPendek = new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
const tanggalSumbu = new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", timeZone: "UTC" });

/** Tanggal tanpa jam ("2026-11-04") dibaca apa adanya, tanpa geser zona waktu. */
const keTanggal = (t: string) => new Date(`${t.slice(0, 10)}T00:00:00Z`);
const bentuk = (f: Intl.DateTimeFormat) => (t: string) => {
  const d = keTanggal(t);
  return Number.isNaN(d.getTime()) ? t : f.format(d);
};
const tanggal = bentuk(tanggalPanjang);
const tanggalRiwayat = bentuk(tanggalPendek);
const tanggalGrafik = bentuk(tanggalSumbu);

const waktu = (w: Waktu) => `${tanggal(w.lokal)}, ${w.lokal.slice(11, 16)} ${w.zona}`;

const koordinat = (lat: number, lng: number) =>
  `${Math.abs(lat).toLocaleString("id-ID", { maximumFractionDigits: 2 })}° ${lat < 0 ? "LS" : "LU"} ${Math.abs(lng).toLocaleString("id-ID", { maximumFractionDigits: 2 })}° BT`;

const hurufAwal = (t: string) => t.toLowerCase().replace(/(^|[\s(-])\p{L}/gu, (h) => h.toUpperCase())
  .replace(/\b(Dan|Di|Ke)\b/g, (k) => k.toLowerCase())
  // Singkatan nama provinsi tetap kapital: "DI Yogyakarta", "DKI Jakarta".
  .replace(/\bdi Yogyakarta\b/g, "DI Yogyakarta")
  .replace(/\bDki\b/g, "DKI");

/** Hanya proxy gambar kita sendiri (/api/gambar, kontrak §3.6) atau tautan https yang dipasang. */
const urlAman = (u: string | null) => {
  if (!u) return null;
  if (u.startsWith("/api/gambar?")) return u;
  try {
    return new URL(u).protocol === "https:" ? u : null;
  } catch {
    return null;
  }
};

/* ───────────── Isi ───────────── */

function Isi({ g, meta }: { g: GunungApiDetail; meta: Meta }) {
  const judul = useRef<HTMLHeadingElement>(null);
  const laporan = g.laporanTerakhir;
  const tren = useData(() => api.gunungApi.tren(g.kode ?? "", HARI_RIWAYAT), `tren:${g.kode}:${HARI_RIWAYAT}`);
  // Aman memakai DOMParser saat render: Isi baru tampil di browser setelah data dimuat.
  const butir = useMemo(() => butirRekomendasi(laporan.rekomendasiHtml), [laporan.rekomendasiHtml]);

  useEffect(() => {
    document.title = `${g.nama} · Lentera Bumi`;
    judul.current?.focus({ preventScroll: true });
  }, [g.nama]);

  const khusus = g.laporanKhusus.filter((l) => urlAman(l.tautan));
  const foto = urlAman(laporan.foto);
  const helicorder = urlAman(g.helicorder);
  const diperbarui = waktuLengkap(meta.diperbaruiSumber ?? meta.diambil);
  const pos = tren.status === "berhasil" ? tren.hasil.data.posPengamatan.stasiun.filter(Boolean) : [];
  const teksRekomendasi = butir ?? [laporan.rekomendasiHtml.replace(/<[^>]+>/g, " ")];

  return (
    <article className={css.halaman} data-penuh>
      {/* ───── Status ───── */}
      <section className={`${css.bagian} ${css.status}`} aria-labelledby="judul-gunung">
        <div className={css.bingkai}>
          <nav aria-label="Lokasi halaman" className={css.remah}>
            <Link href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <Link href="/gunung-api">Gunung Api</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{g.nama}</span>
          </nav>

          <div className={css.statusTata}>
            <div className={css.statusKiri}>
              {/* Desain Stitch: nama gunung dan lencana level di satu baris. */}
              <div className={css.judulBaris}>
                <JudulPerKata as="h1" saatMuat id="judul-gunung" ref={judul} tabIndex={-1} className={css.nama}>
                  {g.nama}
                </JudulPerKata>
                <span className={css.badgeBesar}>
                  <BadgeLevel level={g.level} />
                </span>
              </div>
              <p className={css.identitas}>
                {hurufAwal(g.kabupaten)}, {hurufAwal(g.provinsi)} · {g.elevasi.toLocaleString("id-ID")} mdpl ·{" "}
                {koordinat(g.titik.lat, g.titik.lng)}
              </p>
              <p className={css.ringkas}>
                {g.berlakuSejak ? `Berstatus ${g.level.label} sejak ${tanggal(g.berlakuSejak)}.` : `Status saat ini ${g.level.teks}.`}{" "}
                {g.level.angka >= 2
                  ? "Ikuti rekomendasi PVMBG di bawah dan arahan BPBD setempat."
                  : "Aktivitas tidak menunjukkan peningkatan. Tetap ikuti rekomendasi PVMBG."}
              </p>
              <dl className={css.fakta}>
                {diperbarui && (
                  <div>
                    <dt>Diperbarui</dt>
                    <dd>{diperbarui}</dd>
                  </div>
                )}
                <div>
                  <dt>Periode laporan</dt>
                  <dd>{laporan.periode}</dd>
                </div>
                {pos.length > 0 && (
                  <div>
                    <dt>Pos pengamatan</dt>
                    <dd>{pos.join(", ")}</dd>
                  </div>
                )}
              </dl>
              <div className={css.aksi}>
                <Link href="/cek-lokasi" className={css.tombolPrimer}>
                  Cek jarak dari lokasi saya <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <TombolBagikan nama={g.nama} />
              </div>
            </div>

            <SkemaBahaya teks={teksRekomendasi} level={g.level.angka} />
          </div>
        </div>
      </section>

      {/* ───── Yang harus dihindari ───── */}
      <section className={`${css.bagian} ${css.pasir}`} aria-labelledby="judul-rekomendasi">
        <div className={css.bingkai}>
          <div className={css.kepalaBagian}>
            <JudulPerKata id="judul-rekomendasi" className={css.judulL}>
              {"Yang harus dihindari sekarang"}
            </JudulPerKata>
            <p>
              Disalin dari laporan resmi PVMBG tanpa diubah. Bahasa sehari-hari di bawah tiap poin adalah penjelasan kami.
            </p>
          </div>
          {butir ? (
            <ol className={css.rekomendasi}>
              {butir.map((teks, i) => {
                const arti = artinya(teks, g.nama);
                return (
                  <li key={i}>
                    <span className={css.nomor} aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p>{teks}</p>
                    {arti && (
                      <div className={css.artinya}>
                        <span className={css.mono}>Artinya</span>
                        <p>{arti}</p>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className={css.rekomendasiUtuh}>
              <HtmlAman html={laporan.rekomendasiHtml} className={css.html} />
            </div>
          )}
        </div>
      </section>

      {/* ───── Riwayat & laporan ───── */}
      <section className={css.bagian} aria-label="Riwayat status dan laporan pengamatan">
        <div className={css.bingkai}>
          <div className={css.riwayatTata}>
            <div className={css.riwayat}>
              <JudulPerKata className={css.judulS}>
                {"Riwayat status"}
              </JudulPerKata>
              <RiwayatStatus g={g} tren={tren.status === "berhasil" ? tren.hasil.data : null} memuat={tren.status === "memuat"} />
            </div>

            <div className={css.laporan}>
              <h2 className={css.judulS}>
                Laporan pengamatan, <span className={css.redup}>{laporan.periode}</span>
              </h2>
              <div className={css.kartuTiga} data-kartu-grup>
                <KartuLaporan ikon={<Wind size={18} />} label="Visual">
                  {laporan.visual}
                </KartuLaporan>
                <KartuLaporan ikon={<CloudSun size={18} />} label="Klimatologi">
                  {laporan.klimatologi}
                </KartuLaporan>
                <KartuLaporan ikon={<Activity size={18} />} label="Kegempaan">
                  {laporan.gempa.length > 0 ? ringkasGempa(laporan.gempa) : "Tidak ada gempa tercatat pada periode ini."}
                </KartuLaporan>
              </div>
              {laporan.gempa.length > 0 && (
                <details className={css.rincian}>
                  <summary>Rincian kegempaan dari laporan</summary>
                  <ul>
                    {laporan.gempa.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </details>
              )}
              {tren.status === "berhasil" && <GrafikHarian hari={tren.hasil.data.jumlahGuguranPerHari} />}
              {tren.status === "memuat" && <div className={`${css.kerangka} ${css.kerangkaGrafik}`} aria-busy="true" />}
              {tren.status === "gagal" && (
                <p className={css.catatan}>
                  Grafik harian belum bisa dimuat.{" "}
                  <button type="button" className={css.tombolTeks} onClick={tren.ulangi}>
                    Coba lagi
                  </button>
                </p>
              )}
              {(foto || helicorder) && (
                <div className={kisiGambar.kisi}>
                  <GambarProxy src={foto} alt={`Foto pengamatan visual ${g.nama}`} keterangan="Foto pengamatan · PVMBG" />
                  <GambarProxy
                    src={helicorder}
                    alt={`Rekaman seismograf (helicorder) ${g.nama}`}
                    keterangan="Rekaman seismograf (helicorder) · PVMBG"
                  />
                </div>
              )}
              {(foto || helicorder) && (
                <p className={css.tautanBaris}>
                  {foto && <TautanLuar href={foto}>Foto pengamatan</TautanLuar>}
                  {helicorder && <TautanLuar href={helicorder}>Rekaman seismograf (helicorder)</TautanLuar>}
                </p>
              )}
            </div>
          </div>

          {g.kode && <KameraPengamatan kode={g.kode} />}
          {g.kode && <MawarAbu kode={g.kode} />}

          {(g.letusanTerakhir || g.vonaTerakhir || khusus.length > 0) && (
            <div className={css.kartuDua} data-kartu-grup>
              {g.letusanTerakhir && (
                <KartuLaporan ikon={<Activity size={18} />} label="Letusan terakhir" panjang>
                  <span className={css.labelKuat}>{waktu(g.letusanTerakhir.waktu)}</span>
                  <span>{g.letusanTerakhir.visual}</span>
                </KartuLaporan>
              )}
              {g.vonaTerakhir && (
                <KartuLaporan ikon={<Plane size={18} />} label="Peringatan penerbangan (VONA)" panjang>
                  <span className={css.labelKuat}>
                    {waktu(g.vonaTerakhir.terbit)} · Kode warna {g.vonaTerakhir.kodeWarnaPenerbangan}
                  </span>
                  <span>{g.vonaTerakhir.ringkasan}</span>
                  <span className={css.catatan}>
                    Kode warna ini untuk penerbangan, bukan level gunung api. Level gunung api tetap Level{" "}
                    {ROMAWI[g.level.angka]} ({g.level.label}).
                  </span>
                </KartuLaporan>
              )}
              {khusus.length > 0 && (
                <KartuLaporan ikon={<FileText size={18} />} label="Laporan khusus" panjang>
                  {khusus.map((l) => (
                    <span key={l.tautan + l.judul} className={css.barisKhusus}>
                      <TautanLuar href={l.tautan}>{l.judul}</TautanLuar>
                      <span className={css.catatan}>{tanggal(l.tanggal)}</span>
                    </span>
                  ))}
                </KartuLaporan>
              )}
            </div>
          )}

          <div className={css.atribusi}>
            <Database size={18} aria-hidden="true" />
            <p>
              Sumber: {meta.sumber}
              {diperbarui && ` · diperbarui ${diperbarui.replace(" · ", ", ")}`}. Lentera Bumi bukan kanal peringatan resmi PVMBG.
              <TautanMagma href={meta.tautanSumber} />
            </p>
            {meta.basi && <span className={css.chipGaris}>{LABEL_ARSIP}</span>}
          </div>
        </div>
      </section>
    </article>
  );
}

/* ───────────── Skema radius & sektor ───────────── */

const PUSAT = { x: 250, y: 200 };
const R_MAKS = 171;

/** Titik di lingkaran: 0° = utara, searah jarum jam. */
const titik = (sudut: number, r: number) => {
  const rad = ((sudut - 90) * Math.PI) / 180;
  return { x: PUSAT.x + r * Math.cos(rad), y: PUSAT.y + r * Math.sin(rad) };
};

function irisan(s: Sektor, skala: number) {
  const r = s.km * skala;
  const a = titik(s.dari, r);
  const b = titik(s.ke, r);
  const besar = s.ke - s.dari > 180 ? 1 : 0;
  return `M${PUSAT.x},${PUSAT.y} L${a.x.toFixed(1)},${a.y.toFixed(1)} A${r},${r} 0 ${besar} 1 ${b.x.toFixed(1)},${b.y.toFixed(1)} Z`;
}

/**
 * Skema radius dan sektor bahaya yang dibaca dari teks rekomendasi. Bukan peta kawasan rawan
 * bencana resmi: hanya menggambar jarak dan arah yang disebut PVMBG, tanpa garis pantai atau desa.
 */
function SkemaBahaya({ teks, level }: { teks: string[]; level: number }) {
  const jarak = [...new Set(teks.flatMap(jarakKm))].sort((a, b) => b - a).slice(0, 5);
  const sektor = teks.flatMap(sektorDari);
  const terjauh = jarak[0] ?? 0;
  const skala = terjauh ? R_MAKS / terjauh : 0;
  const ringkasan = jarak.length
    ? `Jarak yang disebut rekomendasi: ${[...jarak].reverse().map((k) => `${k.toLocaleString("id-ID")} km`).join(", ")}.`
    : "";

  return (
    <figure className={css.skema} data-level={level}>
      <figcaption className={css.skemaKepala}>
        <span className={css.labelKuat}>Radius &amp; sektor bahaya</span>
        <span className={css.mono}>Skematik · bukan peta resmi</span>
      </figcaption>
      <div className={css.kanvas}>
        {jarak.length === 0 ? (
          <p className={css.kanvasKosong}>Rekomendasi terakhir tidak menyebut radius atau jarak dalam kilometer.</p>
        ) : (
          <svg viewBox="0 0 500 400" role="img" aria-label={`Skema dari teks rekomendasi. ${ringkasan}`}>
            {sektor.map((s, i) => (
              <path key={i} d={irisan(s, skala)} className={css.sektor} />
            ))}
            {jarak.map((k) => {
              const r = k * skala;
              const label = titik(45, r);
              return (
                <g key={k}>
                  <circle cx={PUSAT.x} cy={PUSAT.y} r={r} className={css.cincin} />
                  <text x={label.x + 4} y={label.y - 4} className={css.labelCincin}>
                    {k.toLocaleString("id-ID")} KM
                  </text>
                </g>
              );
            })}
            <path d={`M${PUSAT.x},${PUSAT.y - 10} l11,18 h-22 Z`} className={css.puncak} />
          </svg>
        )}
      </div>
      <div className={css.legenda}>
        {sektor.length > 0 && (
          <span>
            <span className={css.legendaSektor} aria-hidden="true" /> Sektor bahaya aktif
          </span>
        )}
        <span>
          <span className={css.legendaGaris} aria-hidden="true" /> Radius jarak dari puncak
        </span>
      </div>
    </figure>
  );
}

/* ───────────── Riwayat status ───────────── */

function RiwayatStatus({ g, tren, memuat }: { g: GunungApiDetail; tren: TrenGempa | null; memuat: boolean }) {
  if (memuat) return <div className={`${css.kerangka} ${css.kerangkaRiwayat}`} aria-busy="true" />;

  const transisi = tren ? [...tren.riwayatStatus.transisi].reverse() : [];
  const baris = transisi.map((t, i) => {
    const sebelum = transisi[i + 1]?.level.angka;
    const arah = sebelum === undefined ? "Berstatus" : t.level.angka > sebelum ? "Naik ke" : "Turun ke";
    return { tanggal: t.tanggal, level: t.level, teks: `${arah} ${t.level.label}.` };
  });
  // Tanpa perubahan di jendela ini: tampilkan status yang berlaku dan sejak kapan.
  if (baris.length === 0 && g.berlakuSejak) {
    baris.push({ tanggal: g.berlakuSejak, level: g.level, teks: `Berstatus ${g.level.label} sejak tanggal ini.` });
  }

  return (
    <>
      <ol className={css.riwayatDaftar}>
        {baris.map((b) => (
          <li key={b.tanggal + b.level.angka}>
            <time dateTime={b.tanggal.slice(0, 10)}>{tanggalRiwayat(b.tanggal)}</time>
            <span>
              <BadgeLevel level={b.level} />
              <span>{b.teks}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className={css.catatan}>
        {transisi.length > 0
          ? `Perubahan level yang tercatat dalam ${HARI_RIWAYAT} hari terakhir.`
          : `Tidak ada perubahan level dalam ${HARI_RIWAYAT} hari terakhir.`}
      </p>
    </>
  );
}

/* ───────────── Laporan ───────────── */

/** "59 kali gempa Guguran dengan amplitudo …" → "59 guguran". Teks yang tidak cocok dibiarkan utuh. */
function ringkasGempa(daftar: string[]) {
  const ringkas = daftar.map((t) => {
    const m = /^(\d+)\s+kali\s+gempa\s+(.+?)\s+dengan\b/i.exec(t.trim());
    return m ? `${m[1]} ${m[2].toLowerCase()}` : null;
  });
  return ringkas.every(Boolean) ? ringkas.join(" · ") : daftar.join(" ");
}

function KartuLaporan({
  ikon,
  label,
  panjang = false,
  children,
}: {
  ikon: ReactNode;
  label: string;
  panjang?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={css.kartuLaporan} data-panjang={panjang || undefined}>
      <h3 className={css.mono}>
        <span aria-hidden="true">{ikon}</span>
        {label}
      </h3>
      <p>{children}</p>
    </div>
  );
}

const JENIS: { kunci: keyof Omit<JumlahHarian, "tanggal">; label: string }[] = [
  { kunci: "guguran", label: "gempa guguran" },
  { kunci: "hembusan", label: "gempa hembusan" },
  { kunci: "vulkanikDangkal", label: "gempa vulkanik dangkal" },
  { kunci: "vulkanikDalam", label: "gempa vulkanik dalam" },
  { kunci: "tektonikLokal", label: "gempa tektonik lokal" },
];

/** Batang per hari, 14 hari terakhir. Hari tanpa laporan dibiarkan kosong, bukan nol. */
function GrafikHarian({ hari }: { hari: JumlahHarian[] }) {
  const urut = [...hari].sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  if (urut.length === 0) return null;

  const akhir = keTanggal(urut[urut.length - 1].tanggal).getTime();
  const slot = Array.from({ length: HARI_GRAFIK }, (_, i) => {
    const t = new Date(akhir - (HARI_GRAFIK - 1 - i) * 86_400_000).toISOString().slice(0, 10);
    return { tanggal: t, data: urut.find((h) => h.tanggal.slice(0, 10) === t) ?? null };
  });
  const isi = slot.filter((s) => s.data);
  // Guguran bila ada; kalau tidak, jenis dengan jumlah terbanyak di jendela ini.
  const total = (k: (typeof JENIS)[number]["kunci"]) => isi.reduce((n, s) => n + (s.data?.[k] ?? 0), 0);
  const jenis = total("guguran") > 0 ? JENIS[0] : [...JENIS].sort((a, b) => total(b.kunci) - total(a.kunci))[0];
  if (total(jenis.kunci) === 0) {
    return (
      <div className={css.grafik}>
        <p className={css.labelKuat}>Jumlah kejadian per hari</p>
        <p className={css.catatan}>Tidak ada kejadian tercatat dalam {HARI_GRAFIK} hari terakhir.</p>
      </div>
    );
  }

  const maks = Math.max(...isi.map((s) => s.data?.[jenis.kunci] ?? 0));
  const langkah = maks <= 12 ? Math.max(1, Math.ceil(maks / 3)) : Math.ceil(maks / 3 / 10) * 10;
  const atas = langkah * 3;
  const terakhir = slot[slot.length - 1];

  return (
    <figure className={css.grafik}>
      <figcaption className={css.grafikKepala}>
        <span className={css.labelKuat}>Jumlah {jenis.label} per hari</span>
        <span className={css.mono}>
          {tanggalGrafik(slot[0].tanggal)} – {tanggalGrafik(terakhir.tanggal)}
        </span>
      </figcaption>
      <div className={css.plot} aria-hidden="true">
        {[3, 2, 1, 0].map((n) => (
          <span key={n} className={css.garisSumbu} style={{ bottom: `${(n / 3) * 100}%` }}>
            <span>{(n * langkah).toLocaleString("id-ID")}</span>
          </span>
        ))}
        <div className={css.batangBaris}>
          {slot.map((s, i) => {
            const v = s.data?.[jenis.kunci];
            return (
              <span
                key={s.tanggal}
                className={css.batang}
                data-kosong={v === undefined || undefined}
                data-akhir={i === slot.length - 1 || undefined}
                style={{ height: v === undefined ? undefined : `${(v / atas) * 100}%` }}
                title={`${tanggalRiwayat(s.tanggal)}: ${v === undefined ? "tidak ada laporan" : v}`}
              />
            );
          })}
        </div>
      </div>
      <p className={css.grafikCatatan}>
        {terakhir.data
          ? `Terakhir, ${tanggalRiwayat(terakhir.tanggal)}: ${terakhir.data[jenis.kunci].toLocaleString("id-ID")} kejadian`
          : "Hari tanpa laporan dibiarkan kosong"}
      </p>
      <table className="sr-only">
        <caption>Jumlah {jenis.label} per hari</caption>
        <tbody>
          {slot.map((s) => (
            <tr key={s.tanggal}>
              <th scope="row">{tanggalRiwayat(s.tanggal)}</th>
              <td>{s.data ? s.data[jenis.kunci] : "tidak ada laporan"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

/* ───────────── Kecil-kecil ───────────── */

function TautanLuar({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={css.tautanLuar}>
      {children}
      <ExternalLink size={14} aria-hidden="true" />
      <span className="sr-only">(membuka tab baru)</span>
    </a>
  );
}

function TombolBagikan({ nama }: { nama: string }) {
  const [tersalin, setTersalin] = useState(false);
  const bagikan = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${nama} · Lentera Bumi`, url });
      } catch {
        /* dibatalkan pengguna */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setTersalin(true);
      setTimeout(() => setTersalin(false), 2500);
    } catch {
      /* clipboard ditolak: tidak ada yang perlu dilakukan */
    }
  };
  return (
    <button type="button" className={css.tombolSekunder} onClick={bagikan}>
      <span aria-live="polite">{tersalin ? "Tautan disalin" : "Bagikan"}</span>
      {tersalin ? <Check size={18} aria-hidden="true" /> : <ArrowRight size={18} aria-hidden="true" />}
    </button>
  );
}

function Kerangka() {
  return (
    <div className={`${css.halamanSempit} ${css.kerangkaHalaman}`} aria-busy="true" aria-label="Memuat data gunung api">
      <div className={`${css.kerangka} ${css.kerangkaLabel}`} />
      <div className={`${css.kerangka} ${css.kerangkaJudul}`} />
      <div className={`${css.kerangka} ${css.kerangkaBaris}`} />
      <div className={`${css.kerangka} ${css.kerangkaBlok}`} />
    </div>
  );
}
