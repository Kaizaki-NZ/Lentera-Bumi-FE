"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, Clock, Waves } from "lucide-react";
import type { Gempa } from "@/kontrak";
import { hari, jam, kedalaman, koordinat, magnitudo, rapikanLokasi, rentangMmi, urlAman } from "./format-gempa";
import css from "./gempa.module.css";

const SKALA = ["I", "II", "III", "IV", "V", "VI+"];

/** Kartu gelap untuk satu kajian gempa: magnitudo, lokasi, kedalaman, pusat, tsunami, dan intensitas. */
export function KartuGempaUtama({ g, judul: Judul = "h2", label }: { g: Gempa; judul?: "h1" | "h2"; label: string }) {
  return (
    <div className={css.utama}>
      <p className={css.utamaWaktu}>
        <Clock size={14} aria-hidden="true" />
        {label} · {hari(g.waktuKejadian)} {jam(g.waktuKejadian, true)}
      </p>
      <p className={css.utamaMagnitudo}>
        <span className={css.angkaBesar}>{magnitudo(g.magnitudo)}</span>
        <span className={css.satuan}>magnitudo</span>
      </p>
      <Judul className={css.utamaLokasi} tabIndex={Judul === "h1" ? -1 : undefined}>
        {rapikanLokasi(g.kotaTerdekat)}
      </Judul>
      <dl className={css.utamaFakta}>
        <div>
          <dt>Kedalaman</dt>
          <dd>{kedalaman(g.kedalamanKm)}</dd>
        </div>
        <div>
          <dt>Pusat gempa</dt>
          <dd>{koordinat(g.titik.lat, g.titik.lng)}</dd>
        </div>
      </dl>
      <LabelTsunami berpotensi={g.berpotensiTsunami} gelap />
      <SkalaMmi teks={g.intensitasMmi} />
    </div>
  );
}

export function LabelTsunami({ berpotensi, gelap }: { berpotensi: boolean; gelap?: boolean }) {
  return berpotensi ? (
    <span className={`${css.tsunami} ${css.tsunamiYa}`}>
      <AlertTriangle size={15} aria-hidden="true" />
      Berpotensi tsunami
    </span>
  ) : (
    <span className={`${css.tsunami} ${gelap ? css.tsunamiGelap : ""}`}>
      <Waves size={15} aria-hidden="true" />
      Tidak berpotensi tsunami
    </span>
  );
}

function SkalaMmi({ teks }: { teks: string | null }) {
  const rentang = rentangMmi(teks);
  if (!teks) {
    return (
      <p className={css.mmiKosong}>Kajian ini tidak mencantumkan seberapa terasa guncangannya (skala MMI).</p>
    );
  }
  return (
    <div className={css.mmi}>
      <p className={css.mmiJudul}>Seberapa terasa (skala MMI)</p>
      {rentang && (
        <div
          className={css.mmiSkala}
          role="img"
          aria-label={`Skala MMI ${SKALA[Math.min(rentang[0], 6) - 1]}${rentang[1] !== rentang[0] ? ` sampai ${SKALA[Math.min(rentang[1], 6) - 1]}` : ""}`}
        >
          {SKALA.map((s, i) => {
            const nilai = i + 1;
            const aktif = nilai >= Math.min(rentang[0], 6) && nilai <= Math.min(rentang[1], 6);
            return (
              <span key={s} className={css.mmiRuas} data-aktif={aktif || undefined}>
                <span className={css.mmiBatang} />
                <span className={css.mmiAngka}>{s}</span>
              </span>
            );
          })}
        </div>
      )}
      <p className={css.mmiTeks}>{teks}</p>
    </div>
  );
}

/** Satu baris kajian gempa yang menautkan ke halaman detailnya. */
export function BarisGempa({ g }: { g: Gempa }) {
  return (
    <Link href={`/gempa/${encodeURIComponent(g.id)}`} className={css.baris}>
      <span className={css.ubin} aria-hidden="true">
        <span className={css.ubinAngka}>{magnitudo(g.magnitudo)}</span>
        <span className={css.ubinSatuan}>M</span>
      </span>
      <span className={css.barisIsi}>
        <span className={css.barisJudul}>
          <span className="sr-only">Magnitudo {magnitudo(g.magnitudo)}, </span>
          {rapikanLokasi(g.kotaTerdekat)}
        </span>
        <span className={css.barisKet}>
          Kedalaman {kedalaman(g.kedalamanKm)} · {g.intensitasMmi ? `dirasakan ${g.intensitasMmi}` : "intensitas tidak dilaporkan"}
        </span>
      </span>
      <span className={css.barisSisi}>
        <span className={css.barisWaktu}>
          {hari(g.waktuKejadian)} · {jam(g.waktuKejadian)}
        </span>
        <LabelTsunami berpotensi={g.berpotensiTsunami} />
      </span>
    </Link>
  );
}

/* ───── Peta atau posisi ───── */

// Bingkai wilayah Indonesia, sama dengan batas validasi Cek Lokasi.
const BARAT = 94.5;
const TIMUR = 141.5;
const UTARA = 6.5;
const SELATAN = -11.5;
const SKALA_SVG = 10;
/** Ruang di bawah bingkai untuk label bujur, supaya tidak menimpa garis. */
const RUANG_LABEL = 30;

/**
 * Peta kajian resmi dari PVMBG bila ada. Bila tidak ada (atau gagal dimuat), tampilkan posisi pusat gempa
 * di bingkai koordinat Indonesia tanpa peta dasar dan tanpa lingkar jangkauan, supaya tidak terbaca sebagai zona dampak.
 */
export function PanelPosisi({ g }: { g: Gempa }) {
  const peta = urlAman(g.peta);
  const [petaGagal, setPetaGagal] = useState(false);

  if (peta && !petaGagal) {
    return (
      <figure className={css.panel}>
        {/* Gambar dari proxy /api/gambar; ukurannya tidak diketahui, jadi tidak memakai next/image. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={peta}
          alt={`Peta kajian gempa magnitudo ${magnitudo(g.magnitudo)} dari PVMBG`}
          className={css.petaGambar}
          loading="lazy"
          onError={() => setPetaGagal(true)}
        />
        <figcaption className={css.panelKet}>Peta dari kajian PVMBG</figcaption>
      </figure>
    );
  }

  const lebar = (TIMUR - BARAT) * SKALA_SVG;
  const tinggi = (UTARA - SELATAN) * SKALA_SVG;
  const x = (Math.min(Math.max(g.titik.lng, BARAT), TIMUR) - BARAT) * SKALA_SVG;
  const y = (UTARA - Math.min(Math.max(g.titik.lat, SELATAN), UTARA)) * SKALA_SVG;
  const bujur = [95, 100, 105, 110, 115, 120, 125, 130, 135, 140];
  const lintang = [5, 0, -5, -10];

  return (
    <figure className={css.panel}>
      <svg
        viewBox={`0 0 ${lebar} ${tinggi + RUANG_LABEL}`}
        className={css.bingkai}
        role="img"
        aria-label={`Pusat gempa di ${koordinat(g.titik.lat, g.titik.lng)}, ditandai pada bingkai koordinat Indonesia`}
      >
        <rect x={0.5} y={0.5} width={lebar - 1} height={tinggi - 1} rx={6} className={css.garisTepi} />
        {bujur.map((b) => (
          <line key={`b${b}`} x1={(b - BARAT) * SKALA_SVG} x2={(b - BARAT) * SKALA_SVG} y1={0} y2={tinggi} className={css.garisGrid} />
        ))}
        {lintang.map((l) => (
          <line
            key={`l${l}`}
            x1={0}
            x2={lebar}
            y1={(UTARA - l) * SKALA_SVG}
            y2={(UTARA - l) * SKALA_SVG}
            className={l === 0 ? css.garisEkuator : css.garisGrid}
          />
        ))}
        {[100, 120, 140].map((b) => (
          <text
            key={`tb${b}`}
            x={(b - BARAT) * SKALA_SVG}
            y={tinggi + 22}
            textAnchor={b === 140 ? "end" : "middle"}
            className={css.labelGrid}
          >
            {b}° BT
          </text>
        ))}
        {[5, 0, -5].map((l) => (
          <text key={`tl${l}`} x={10} y={(UTARA - l) * SKALA_SVG + 20} className={css.labelGrid}>
            {l === 0 ? "0°" : `${Math.abs(l)}° ${l < 0 ? "LS" : "LU"}`}
          </text>
        ))}
        <line x1={x} x2={x} y1={0} y2={tinggi} className={css.garisPusat} />
        <line x1={0} x2={lebar} y1={y} y2={y} className={css.garisPusat} />
        <circle cx={x} cy={y} r={16} className={css.cincinPusat} />
        <circle cx={x} cy={y} r={7} className={css.titikPusat} />
        <text
          x={x > lebar - 140 ? x - 24 : x + 24}
          y={y < 30 ? y + 22 : y - 12}
          textAnchor={x > lebar - 140 ? "end" : "start"}
          className={css.labelPusat}
        >
          PUSAT GEMPA
        </text>
      </svg>
      <figcaption className={css.panelKet}>
        Pusat gempa {koordinat(g.titik.lat, g.titik.lng)} · bingkai koordinat Indonesia, tanpa peta dasar
      </figcaption>
    </figure>
  );
}

/* ───── Peta episenter (panel kanan di daftar gempa) ───── */

/** Rentang gambar daratan-terang.svg, sama dengan posisi() di beranda. */
const PETA_BARAT = 94.6;
const PETA_LEBAR = 45.16;
const PETA_UTARA = 6.38;
const PETA_TINGGI = 15.69;

/**
 * Peta/Indonesia yang diperbesar di sekitar pusat gempa (seperti desain). Lingkaran di sekitar titik
 * hanya penanda posisi, bukan jangkauan guncangan: MAGMA tidak memberi data jangkauan per wilayah.
 */
export function PetaEpisenter({ g }: { g: Gempa }) {
  const x = ((g.titik.lng - PETA_BARAT) / PETA_LEBAR) * 100;
  const y = ((PETA_UTARA - g.titik.lat) / PETA_TINGGI) * 100;
  return (
    <figure className={css.episenter}>
      <div className={css.episenterPeta} style={{ transform: `translate(-${x}%, -${y}%)` }} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG statis dari desain */}
        <img src="/gambar/daratan-terang.svg" width={715.844} height={248.416} alt="" />
      </div>
      <span className={css.episenterCincin} data-ukuran="besar" aria-hidden="true" />
      <span className={css.episenterCincin} data-ukuran="sedang" aria-hidden="true" />
      <span className={css.episenterCincin} data-ukuran="kecil" aria-hidden="true" />
      <span className={css.episenterTitik} aria-hidden="true" />
      <span className={css.episenterLabel} aria-hidden="true">
        Pusat gempa
      </span>
      <figcaption className={css.episenterKet}>
        Lingkaran hanya penanda posisi, bukan jangkauan guncangan
      </figcaption>
    </figure>
  );
}
