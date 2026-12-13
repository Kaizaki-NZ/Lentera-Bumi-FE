"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { ChevronRight, Square, Volume2 } from "lucide-react";
import css from "./rumah.module.css";

const diam = () => () => {};
const cekSuara = () =>
  typeof window !== "undefined" &&
  "speechSynthesis" in window &&
  typeof SpeechSynthesisUtterance !== "undefined";

/**
 * "Bacakan arahan": membacakan status resmi, arah titik kumpul, dan nomor darurat lewat
 * Web Speech API bawaan browser (lang: id-ID). Otomatis sembunyi bila browser tidak mendukung,
 * dan berhenti otomatis saat ditekan lagi atau saat halaman ditinggalkan.
 */
export function TombolBacakan({
  teks,
  className,
  darurat,
}: {
  teks: string;
  className: string;
  darurat?: boolean;
}) {
  const didukung = useSyncExternalStore(diam, cekSuara, () => false);
  const [sedangBaca, setSedangBaca] = useState(false);

  useEffect(() => {
    return () => {
      if (cekSuara()) window.speechSynthesis.cancel();
    };
  }, []);

  if (!didukung) return null;

  const tekan = () => {
    const synth = window.speechSynthesis;
    if (sedangBaca) {
      synth.cancel();
      setSedangBaca(false);
      return;
    }
    synth.cancel();
    const ucapan = new SpeechSynthesisUtterance(teks);
    ucapan.lang = "id-ID";
    ucapan.rate = 0.95;
    const suaraId = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith("id"));
    if (suaraId) ucapan.voice = suaraId;
    ucapan.onend = () => setSedangBaca(false);
    ucapan.onerror = () => setSedangBaca(false);
    setSedangBaca(true);
    synth.speak(ucapan);
  };

  if (darurat) {
    return (
      <button type="button" className={className} aria-pressed={sedangBaca} onClick={tekan}>
        <span className={css.tombolDaruratIkon}>
          {sedangBaca ? <Square size={22} aria-hidden="true" /> : <Volume2 size={24} aria-hidden="true" />}
        </span>
        <span className={css.tombolDaruratTeks}>
          <span className={css.tombolDaruratJudul}>{sedangBaca ? "Hentikan bacaan" : "Bacakan arahan"}</span>
          <span>
            {sedangBaca
              ? "Sedang membacakan status resmi dan arah titik kumpul"
              : "Suara tenang: status PVMBG, titik kumpul, dan nomor darurat"}
          </span>
        </span>
        <ChevronRight size={20} aria-hidden="true" />
      </button>
    );
  }

  return (
    <button type="button" className={className} aria-pressed={sedangBaca} onClick={tekan}>
      {sedangBaca ? <Square size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
      {sedangBaca ? "Hentikan bacaan" : "Bacakan arahan"}
    </button>
  );
}
