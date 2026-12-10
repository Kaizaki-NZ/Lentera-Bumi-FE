"use client";

import "leaflet/dist/leaflet.css";
import type { Map as PetaLeaflet } from "leaflet";
import { Crosshair, MapPin } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { Titik } from "@/kontrak";
import css from "./cek-lokasi.module.css";

/** Perbesaran minimum agar titik yang dipilih cukup tepat (jalan dan permukiman sudah terlihat). */
const ZOOM_CUKUP = 14;

type Props = { onTitik: (t: Titik) => void };

/**
 * Pilih titik di peta (PRD R19): warga menggeser peta sampai penanda di tengah tepat di rumahnya.
 * Penanda tetap di tengah, jadi peta bisa digeser dengan jari, mouse, atau tombol panah keyboard.
 * Ketukan di peta memindahkan titik itu ke tengah. Titik hanya disimpan di memori, sama seperti GPS.
 */
export function PilihTitikPeta({ onTitik }: Props) {
  const wadah = useRef<HTMLDivElement>(null);
  const peta = useRef<PetaLeaflet | null>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  const idPetunjuk = useId();

  useEffect(() => {
    let batal = false;
    void import("leaflet").then((L) => {
      if (batal || !wadah.current) return;
      const p = L.map(wadah.current, { zoomControl: false, minZoom: 4, maxBounds: [[-20, 85], [15, 150]] });
      p.fitBounds([
        [-11, 94.5],
        [6.5, 141.5],
      ]);
      L.control.zoom({ position: "topright", zoomInTitle: "Perbesar", zoomOutTitle: "Perkecil" }).addTo(p);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(p);
      p.attributionControl.setPrefix(false);
      // Ketuk untuk memusatkan; zoom satu tingkat bila masih jauh, supaya langkah berikutnya lebih mudah.
      p.on("click", (e) => p.setView(e.latlng, p.getZoom() < ZOOM_CUKUP ? p.getZoom() + 2 : p.getZoom()));
      p.on("zoomend", () => setZoom(p.getZoom()));
      p.getContainer().setAttribute("aria-describedby", idPetunjuk);
      peta.current = p;
      setZoom(p.getZoom());
    });
    return () => {
      batal = true;
      peta.current?.remove();
      peta.current = null;
    };
  }, [idPetunjuk]);

  const cukupDekat = zoom !== null && zoom >= ZOOM_CUKUP;

  function cek() {
    const p = peta.current;
    if (!p || !cukupDekat) return;
    const { lat, lng } = p.getCenter().wrap();
    onTitik({ lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) });
  }

  return (
    <div className={css.pilihPeta}>
      <div className={css.wadahPeta}>
        <div
          ref={wadah}
          className={css.petaTitik}
          role="application"
          aria-label="Peta untuk memilih titik. Geser dengan tombol panah, perbesar dengan tanda tambah."
        />
        <span className={css.penandaTengah} aria-hidden="true">
          <MapPin size={36} strokeWidth={2.25} />
        </span>
      </div>
      <p id={idPetunjuk} className={css.panelKet} aria-live="polite">
        {cukupDekat
          ? "Pastikan penanda di tengah tepat di atas rumah, lalu cek titik ini."
          : "Ketuk wilayah Anda atau perbesar peta sampai jalan dan rumah terlihat, lalu geser hingga penanda di tengah tepat di atas rumah."}
      </p>
      <button type="button" className={css.tombolUtama} onClick={cek} disabled={!cukupDekat}>
        <Crosshair size={20} aria-hidden="true" />
        {cukupDekat ? "Cek titik ini" : "Perbesar peta dulu"}
      </button>
    </div>
  );
}
