"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, Clock, Waves } from "lucide-react";
import type { Gempa } from "@/kontrak";
import {
  hari,
  jam,
  kedalaman,
  koordinat,
  magnitudo,
  rapikanLokasi,
  rentangMmi,
  urlAman,
} from "./format-gempa";
import css from "./gempa.module.css";
import { PetaEpisenterLeaflet } from "./PetaEpisenterLeaflet";

const SKALA = ["I", "II", "III", "IV", "V", "VI+"];

/** Kartu gelap untuk satu kajian gempa: magnitudo, lokasi, kedalaman, pusat, tsunami, dan intensitas. */
export function KartuGempaUtama({
  g,
  judul: Judul = "h2",
  label,
}: {
  g: Gempa;
  judul?: "h1" | "h2";
  label: string;
}) {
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
      <Judul
        className={css.utamaLokasi}
        tabIndex={Judul === "h1" ? -1 : undefined}
      >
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

export function LabelTsunami({
  berpotensi,
  gelap,
}: {
  berpotensi: boolean;
  gelap?: boolean;
}) {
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
      <p className={css.mmiKosong}>
        Kajian ini tidak mencantumkan seberapa terasa guncangannya (skala MMI).
      </p>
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
            const aktif =
              nilai >= Math.min(rentang[0], 6) &&
              nilai <= Math.min(rentang[1], 6);
            return (
              <span
                key={s}
                className={css.mmiRuas}
                data-aktif={aktif || undefined}
              >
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
          Kedalaman {kedalaman(g.kedalamanKm)} ·{" "}
          {g.intensitasMmi
            ? `dirasakan ${g.intensitasMmi}`
            : "intensitas tidak dilaporkan"}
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

/**
 * Peta kajian resmi dari PVMBG bila ada. Bila tidak ada (atau gagal dimuat), tampilkan pusat gempa
 * di peta OpenStreetMap, dengan penanda posisi yang bukan jangkauan guncangan.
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
          // Gambar utama di atas layar halaman detail (elemen LCP), jadi tidak ditunda.
          fetchPriority="high"
          onError={() => setPetaGagal(true)}
        />
        <figcaption className={css.panelKet}>Peta dari kajian PVMBG</figcaption>
      </figure>
    );
  }

  return <PetaEpisenter g={g} />;
}

/* ───── Peta episenter (panel kanan di daftar gempa) ───── */

/**
 * Peta OpenStreetMap di sekitar pusat gempa. Lingkaran di sekitar titik hanya penanda posisi,
 * bukan jangkauan guncangan: MAGMA tidak memberi data jangkauan per wilayah.
 */
export function PetaEpisenter({ g }: { g: Gempa }) {
  return (
    <figure className={css.episenter}>
      <PetaEpisenterLeaflet titik={g.titik} />
      <figcaption className={css.episenterKet}>
        Pusat gempa {koordinat(g.titik.lat, g.titik.lng)} · lingkaran hanya
        penanda posisi, bukan jangkauan guncangan
      </figcaption>
    </figure>
  );
}
