"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Compass } from "lucide-react";
import { jarak } from "@/klien/format";
import { derajatTitikKumpul, type TitikKumpul } from "@/klien/rumah";
import css from "./rumah.module.css";

type EventOrientasiIos = DeviceOrientationEvent & {
  webkitCompassHeading?: number;
};

type KonstruktorOrientasiIos = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

const diam = () => () => {};
const cekPerluIzinIos = () =>
  typeof window !== "undefined" &&
  typeof DeviceOrientationEvent !== "undefined" &&
  typeof (DeviceOrientationEvent as KonstruktorOrientasiIos).requestPermission === "function";

function bacaHadap(e: DeviceOrientationEvent): number | null {
  const ios = (e as EventOrientasiIos).webkitCompassHeading;
  if (typeof ios === "number" && Number.isFinite(ios) && ios >= 0) {
    return ((ios % 360) + 360) % 360;
  }
  if (typeof e.alpha === "number" && Number.isFinite(e.alpha)) {
    // Di Android, alpha berputar berlawanan jarum jam; 360 - alpha memberi arah hadap searah kompas.
    return ((360 - e.alpha) % 360 + 360) % 360;
  }
  return null;
}

function hurufAwalBesar(teks: string) {
  return teks ? teks[0].toUpperCase() + teks.slice(1) : teks;
}

/**
 * Selisih sudut terpendek dalam rentang (-180, 180]. `dari` bisa kumulatif (mis. 900°), jadi modulo dibuat
 * selalu positif: `%` di JS ikut tanda pembilang dan bisa memberi -350°, membuat jarum berputar penuh.
 */
function selisihSudut(dari: number, ke: number) {
  const d = (((ke - dari) % 360) + 360) % 360;
  return d > 180 ? d - 360 : d;
}

/**
 * Kompas arah titik kumpul untuk layar Darurat.
 * Memakai DeviceOrientationEvent (tanpa koordinat GPS dan tanpa peta) agar tetap berguna saat
 * sinyal lemah. Otomatis jatuh ke penunjuk arah statis terhadap Utara bila sensor tidak tersedia.
 */
export function KompasKumpul({ titikKumpul }: { titikKumpul: TitikKumpul }) {
  const target = derajatTitikKumpul(titikKumpul);
  const perluIzinIos = useSyncExternalStore(diam, cekPerluIzinIos, () => false);
  const [izin, setIzin] = useState<"otomatis" | "diizinkan" | "ditolak">("otomatis");
  const [hadap, setHadap] = useState<number | null>(null);
  // Sudut kontinu agar jarum tidak melompat 359° saat melewati Utara.
  const sudutRef = useRef<number>(target);
  const [sudutJarum, setSudutJarum] = useState<number>(target);

  const bolehDengar = !perluIzinIos || izin === "diizinkan";

  useEffect(() => {
    if (!bolehDengar || typeof window === "undefined" || typeof DeviceOrientationEvent === "undefined") return;

    let pakaiAbsolut = false;
    const tangani = (e: DeviceOrientationEvent, absolut: boolean) => {
      if (absolut) pakaiAbsolut = true;
      else if (pakaiAbsolut) return;
      // Hanya arah terhadap Utara sejati yang dipakai: event absolut, `e.absolute === true`, atau kompas iOS.
      // Alpha relatif (titik nol = posisi HP saat halaman dibuka) akan menunjuk arah yang salah;
      // tanpa sumber yang sah, kartu tetap memakai penunjuk statis terhadap Utara.
      const utaraSejati =
        absolut || e.absolute === true || typeof (e as EventOrientasiIos).webkitCompassHeading === "number";
      if (!utaraSejati) return;

      const h = bacaHadap(e);
      if (h === null) return;
      setHadap(h);
      const relatif = ((target - h) % 360 + 360) % 360;
      const berikut = sudutRef.current + selisihSudut(sudutRef.current, relatif);
      sudutRef.current = berikut;
      setSudutJarum(berikut);
    };

    const padaAbsolut = (e: Event) => tangani(e as DeviceOrientationEvent, true);
    const padaBiasa = (e: Event) => tangani(e as DeviceOrientationEvent, false);

    window.addEventListener("deviceorientationabsolute", padaAbsolut);
    window.addEventListener("deviceorientation", padaBiasa);
    return () => {
      window.removeEventListener("deviceorientationabsolute", padaAbsolut);
      window.removeEventListener("deviceorientation", padaBiasa);
    };
  }, [bolehDengar, target]);

  const mintaIzinIos = async () => {
    const ctor = DeviceOrientationEvent as KonstruktorOrientasiIos;
    if (typeof ctor.requestPermission !== "function") return;
    try {
      const hasil = await ctor.requestPermission();
      setIzin(hasil === "granted" ? "diizinkan" : "ditolak");
    } catch {
      setIzin("ditolak");
    }
  };

  const aktifLive = hadap !== null;
  const sudutTampil = aktifLive ? sudutJarum : target;
  const selisihKeDepan = aktifLive ? Math.abs(selisihSudut(hadap, target)) : null;
  const lurusKeTujuan = selisihKeDepan !== null && selisihKeDepan <= 20;

  return (
    <div className={css.kompasKartu} role="region" aria-label={`Kompas arah ke ${titikKumpul.nama}`}>
      <div className={css.kompasDial} data-lurus={lurusKeTujuan || undefined} aria-hidden="true">
        <span className={css.kompasUtara}>{aktifLive ? "↑" : "U"}</span>
        <svg
          className={css.kompasJarum}
          style={{ transform: `rotate(${sudutTampil}deg)` }}
          viewBox="0 0 40 40"
          width="40"
          height="40"
        >
          <path d="M20 5 L28 31 L20 25 L12 31 Z" fill="currentColor" />
        </svg>
      </div>
      <div className={css.kompasIsi}>
        <p className={css.kompasAlis}>
          <Compass size={14} aria-hidden="true" />
          {aktifLive ? "Kompas HP aktif" : "Arah kompas titik kumpul"}
        </p>
        <p className={css.kompasJudul}>
          {lurusKeTujuan
            ? `Lurus ke arah ${titikKumpul.nama}`
            : `Ke arah ${hurufAwalBesar(titikKumpul.arah)} (${target}°)`}
        </p>
        <p className={css.kompasKet}>
          {aktifLive
            ? `Putar HP sampai panah menghadap ke atas. ${jarak(titikKumpul.jarakKm)} garis lurus ke ${titikKumpul.nama}.`
            : `${jarak(titikKumpul.jarakKm)} garis lurus ke ${titikKumpul.nama}. Penunjuk statis terhadap Utara (U).`}
        </p>
        {perluIzinIos && izin === "otomatis" && (
          <button type="button" className={css.kompasTombol} onClick={mintaIzinIos}>
            Aktifkan kompas HP
          </button>
        )}
        {izin === "ditolak" && (
          <p className={css.kompasCatatan}>Izin sensor arah ditolak; menampilkan arah statis terhadap Utara.</p>
        )}
        <p className={css.kompasCatatan}>Alat bantu arah saat peta sulit dimuat. Ikuti arahan petugas dan BPBD.</p>
      </div>
    </div>
  );
}
