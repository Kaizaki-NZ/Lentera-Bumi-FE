"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { Titik } from "@/kontrak";
import css from "./gempa.module.css";

/** Cukup dekat untuk melihat pulau dan kota di sekitar pusat gempa. */
const ZOOM_AWAL = 6;

function token(nama: string) {
  return getComputedStyle(document.documentElement)
    .getPropertyValue(nama)
    .trim();
}

/**
 * Peta OpenStreetMap (Leaflet) yang berpusat di pusat gempa (PRD R14).
 * Cincin di sekitar titik berukuran tetap dalam piksel: hanya penanda posisi, bukan jangkauan guncangan,
 * karena MAGMA tidak memberi data jangkauan per wilayah.
 */
export function PetaEpisenterLeaflet({ titik }: { titik: Titik }) {
  const wadah = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let batal = false;
    let hapus: (() => void) | undefined;
    void import("leaflet").then((L) => {
      if (batal || !wadah.current) return;
      const p = L.map(wadah.current, {
        zoomControl: false,
        scrollWheelZoom: false,
        minZoom: 4,
        maxZoom: 12,
      }).setView([titik.lat, titik.lng], ZOOM_AWAL);
      L.control
        .zoom({
          position: "topright",
          zoomInTitle: "Perbesar",
          zoomOutTitle: "Perkecil",
        })
        .addTo(p);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(p);
      p.attributionControl.setPrefix(false);

      const aksen = token("--text-accent");
      for (const [radius, opacity] of [
        [120, 0.3],
        [80, 0.5],
        [44, 0.85],
      ] as const) {
        L.circleMarker([titik.lat, titik.lng], {
          radius,
          color: aksen,
          weight: 1.5,
          opacity,
          fill: false,
          interactive: false,
        }).addTo(p);
      }
      L.circleMarker([titik.lat, titik.lng], {
        radius: 8,
        color: token("--surface-main"),
        weight: 2,
        fillColor: token("--status-siaga"),
        fillOpacity: 1,
        interactive: false,
      })
        .bindTooltip("Pusat gempa", {
          permanent: true,
          direction: "right",
          offset: [10, 0],
          className: css.episenterTooltip,
        })
        .addTo(p);
      hapus = () => p.remove();
    });
    return () => {
      batal = true;
      hapus?.();
    };
  }, [titik.lat, titik.lng]);

  return <div ref={wadah} className={css.episenterLeaflet} />;
}
