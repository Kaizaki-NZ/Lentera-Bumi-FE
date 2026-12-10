"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Activity, Check, CloudSun, ExternalLink, Eye, FileText, MapPin, Plane, Share2 } from "lucide-react";
import type { GunungApiDetail, Meta, Waktu } from "@/kontrak";
import { api, GalatApi } from "@/klien/api";
import { useData } from "@/klien/useData";
import { Atribusi } from "@/komponen/Atribusi";
import { HtmlAman } from "@/komponen/HtmlAman";
import { LabelLevel } from "@/komponen/LabelLevel";
import css from "./detail.module.css";

const KODE_SAH = /^[A-Z0-9]{2,6}$/;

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
        <h1 className={css.judulGagal}>{tidakAda ? "Gunung api tidak ditemukan" : "Data gunung api belum bisa dimuat"}</h1>
        <p>{data.galat.message}</p>
        <div className={css.aksi}>
          {!tidakAda && (
            <button type="button" className={css.tombolUtama} onClick={data.ulangi}>
              Coba lagi
            </button>
          )}
          <Link href="/" className={css.tombolKedua}>
            Lihat daftar gunung api
          </Link>
        </div>
      </div>
    );
  }
  return <Isi g={data.hasil.data} meta={data.hasil.meta} />;
}

/* ───────────── Isi ───────────── */

const tanggalPanjang = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "2026-11-04" → "4 November 2026". Tanggal tanpa jam dibaca apa adanya (tanpa geser zona waktu). */
function tanggal(t: string) {
  const d = new Date(`${t.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? t : tanggalPanjang.format(d);
}

/** Jam dari sumber, persis dengan zona waktunya: "9 Desember 2026, 21:14 WITA". */
function waktu(w: Waktu) {
  return `${tanggal(w.lokal)}, ${w.lokal.slice(11, 16)} ${w.zona}`;
}

const koordinat = (lat: number, lng: number) =>
  `${Math.abs(lat).toLocaleString("id-ID", { maximumFractionDigits: 2 })}° ${lat < 0 ? "LS" : "LU"} ${Math.abs(lng).toLocaleString("id-ID", { maximumFractionDigits: 2 })}° BT`;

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

/** Pecah <ol><li> rekomendasi jadi butir teks tanpa mengubah isinya. */
function butirRekomendasi(html: string): string[] | null {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const butir = [...doc.querySelectorAll("li")].map((li) => li.textContent?.trim() ?? "").filter(Boolean);
  return butir.length > 1 ? butir : null;
}

function Isi({ g, meta }: { g: GunungApiDetail; meta: Meta }) {
  const judul = useRef<HTMLHeadingElement>(null);
  const laporan = g.laporanTerakhir;
  // Aman memakai DOMParser saat render: Isi baru tampil di browser setelah data dimuat.
  const butir = useMemo(() => butirRekomendasi(laporan.rekomendasiHtml), [laporan.rekomendasiHtml]);

  useEffect(() => {
    document.title = `${g.nama} · Lentera Bumi`;
    judul.current?.focus({ preventScroll: true });
  }, [g.nama]);

  const khusus = g.laporanKhusus.filter((l) => urlAman(l.tautan));
  const foto = urlAman(laporan.foto);
  const helicorder = urlAman(g.helicorder);

  return (
    <article className={css.halaman}>
      <nav aria-label="Lokasi halaman" className={css.remah}>
        <Link href="/">Beranda</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{g.nama}</span>
      </nav>

      {/* ───── Kepala ───── */}
      <header className={css.kepala}>
        <LabelLevel level={g.level} />
        <h1 ref={judul} tabIndex={-1} className={css.nama}>
          {g.nama}
        </h1>
        <p className={css.identitas}>
          {g.kabupaten}, {g.provinsi} · {g.elevasi.toLocaleString("id-ID")} mdpl · {koordinat(g.titik.lat, g.titik.lng)}
        </p>
        <p className={css.lead}>
          {g.berlakuSejak ? (
            <>
              Berstatus {g.level.teks} sejak {tanggal(g.berlakuSejak)}.
            </>
          ) : (
            <>Status saat ini {g.level.teks}.</>
          )}{" "}
          {g.level.angka >= 2 && "Ikuti rekomendasi PVMBG di bawah dan arahan BPBD setempat."}
        </p>
        <dl className={css.fakta}>
          <div>
            <dt>Laporan terakhir</dt>
            <dd>{tanggal(laporan.tanggal)}</dd>
          </div>
          <div>
            <dt>Periode pengamatan</dt>
            <dd>{laporan.periode}</dd>
          </div>
          <div>
            <dt>Nomor laporan</dt>
            <dd className={css.mono}>{laporan.nomor}</dd>
          </div>
        </dl>
        <div className={css.aksi}>
          <Link href="/cek-lokasi" className={css.tombolUtama}>
            <MapPin size={18} aria-hidden="true" />
            Cek zona di lokasi saya
          </Link>
          <TombolBagikan nama={g.nama} />
        </div>
      </header>

      {/* ───── Rekomendasi ───── */}
      <section aria-labelledby="judul-rekomendasi" className={css.pita}>
        <div className={css.pitaKepala}>
          <h2 id="judul-rekomendasi" className={css.judulBagian}>
            Rekomendasi PVMBG
          </h2>
          <p className={css.ket}>Disalin dari laporan resmi PVMBG tanpa diubah.</p>
        </div>
        {butir ? (
          <ol className={css.rekomendasi} style={{ "--kolom": Math.min(butir.length, 4) } as CSSProperties}>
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
          <div className={css.kartu}>
            <HtmlAman html={laporan.rekomendasiHtml} className={css.html} />
          </div>
        )}
      </section>

      {/* ───── Laporan pengamatan ───── */}
      <section aria-labelledby="judul-laporan" className={css.bagian}>
        <h2 id="judul-laporan" className={css.judulBagian}>
          Laporan pengamatan, <span className={css.periode}>{laporan.periode}</span>
        </h2>
        <div className={css.grid3}>
          <Kartu ikon={<Eye />} label="Visual">
            <p>{laporan.visual}</p>
          </Kartu>
          <Kartu ikon={<CloudSun />} label="Klimatologi">
            <p>{laporan.klimatologi}</p>
          </Kartu>
          <Kartu ikon={<Activity />} label="Kegempaan">
            {laporan.gempa.length > 0 ? (
              <ul className={css.daftarGempa}>
                {laporan.gempa.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            ) : (
              <p>Tidak ada gempa tercatat pada periode ini.</p>
            )}
          </Kartu>
        </div>
        {(foto || helicorder) && (
          <p className={css.tautanBaris}>
            {foto && <TautanLuar href={foto}>Foto pengamatan</TautanLuar>}
            {helicorder && <TautanLuar href={helicorder}>Rekaman seismograf (helicorder)</TautanLuar>}
          </p>
        )}
      </section>

      {/* ───── Letusan, VONA, laporan khusus ───── */}
      {(g.letusanTerakhir || g.vonaTerakhir || khusus.length > 0) && (
        <section aria-label="Kejadian dan laporan lain" className={css.grid2}>
          {g.letusanTerakhir && (
            <Kartu ikon={<Activity />} label="Letusan terakhir" lebar={!g.vonaTerakhir}>
              <p className={css.waktu}>{waktu(g.letusanTerakhir.waktu)}</p>
              <dl className={css.rincian}>
                <dt>Visual</dt>
                <dd>{g.letusanTerakhir.visual}</dd>
                <dt>Instrumental</dt>
                <dd>{g.letusanTerakhir.instrumental}</dd>
                <dt>Rekomendasi</dt>
                <dd>{g.letusanTerakhir.rekomendasi}</dd>
              </dl>
            </Kartu>
          )}
          {g.vonaTerakhir && (
            <Kartu ikon={<Plane />} label="Peringatan penerbangan (VONA)" lebar={!g.letusanTerakhir}>
              <p className={css.waktu}>
                {waktu(g.vonaTerakhir.terbit)} · <span className={css.mono}>{g.vonaTerakhir.nomor}</span>
              </p>
              <p>
                <span className={css.warnaPenerbangan} data-warna={g.vonaTerakhir.kodeWarnaPenerbangan}>
                  Kode warna {g.vonaTerakhir.kodeWarnaPenerbangan}
                </span>
              </p>
              <p>{g.vonaTerakhir.ringkasan}</p>
              <p className={css.catatan}>
                Kode warna ini untuk penerbangan, bukan level gunung api. Level gunung api tetap {g.level.teks}.
              </p>
            </Kartu>
          )}
          {khusus.length > 0 && (
            <Kartu ikon={<FileText />} label="Laporan khusus" lebar>
              <ul className={css.daftarKhusus}>
                {khusus.map((l) => (
                  <li key={l.tautan + l.judul}>
                    <TautanLuar href={l.tautan}>{l.judul}</TautanLuar>
                    <span className={css.ket}>{tanggal(l.tanggal)}</span>
                  </li>
                ))}
              </ul>
            </Kartu>
          )}
        </section>
      )}

      <Atribusi meta={meta} />
    </article>
  );
}

function Kartu({ ikon, label, lebar, children }: { ikon: ReactNode; label: string; lebar?: boolean; children: ReactNode }) {
  return (
    <div className={`${css.kartu} ${lebar ? css.kartuLebar : ""}`}>
      <h3 className={css.labelKartu}>
        <span className={css.ikon} aria-hidden="true">
          {ikon}
        </span>
        {label}
      </h3>
      <div className={css.isiKartu}>{children}</div>
    </div>
  );
}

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
    <button type="button" className={css.tombolKedua} onClick={bagikan}>
      {tersalin ? <Check size={18} aria-hidden="true" /> : <Share2 size={18} aria-hidden="true" />}
      <span aria-live="polite">{tersalin ? "Tautan disalin" : "Bagikan"}</span>
    </button>
  );
}

function Kerangka() {
  return (
    <div className={css.halaman} aria-busy="true" aria-label="Memuat data gunung api">
      <div className={css.kepala}>
        <div className={`${css.kerangka} ${css.kerangkaLabel}`} />
        <div className={`${css.kerangka} ${css.kerangkaJudul}`} />
        <div className={`${css.kerangka} ${css.kerangkaBaris}`} />
      </div>
      <div className={`${css.kerangka} ${css.kerangkaBlok}`} />
    </div>
  );
}
