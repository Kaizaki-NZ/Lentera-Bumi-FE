"use client";

import "leaflet/dist/leaflet.css";
import type { CircleMarker, Map as PetaLeaflet } from "leaflet";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { GunungApiRingkas } from "@/kontrak";
import css from "./daftar.module.css";

/** Seluruh Indonesia, sama dengan batas Cek Lokasi. */
const INDONESIA: [[number, number], [number, number]] = [
  [-11, 94.5],
  [6.5, 141.5],
];

const ROMAWI = ["", "I", "II", "III", "IV"];

function token(nama: string) {
  return getComputedStyle(document.documentElement)
    .getPropertyValue(nama)
    .trim();
}

/**
 * Peta gunung api di atas OpenStreetMap (Leaflet), dengan penanda dari koordinat MAGMA.
 * Warna dan ukuran penanda mengikuti level; level III–IV diberi halo. Ketuk penanda untuk detail gunungnya.
 */
export function PetaGunungLeaflet({ gunung }: { gunung: GunungApiRingkas[] }) {
  const wadah = useRef<HTMLDivElement>(null);
  const [peta, setPeta] = useState<PetaLeaflet | null>(null);
  const lapisan = useRef<CircleMarker[]>([]);
  const router = useRouter();

  useEffect(() => {
    let batal = false;
    let p: PetaLeaflet | null = null;
    let amati: ResizeObserver | null = null;
    void import("leaflet").then((L) => {
      const el = wadah.current;
      if (batal || !el) return;
      p = L.map(el, {
        zoomControl: false,
        scrollWheelZoom: false,
        zoomSnap: 0.25,
        minZoom: 3,
        maxZoom: 12,
        maxBounds: [
          [-20, 85],
          [15, 150],
        ],
      });
      const peta = p;
      peta.fitBounds(INDONESIA, { padding: [4, 4] });
      L.control
        .zoom({
          position: "topright",
          zoomInTitle: "Perbesar",
          zoomOutTitle: "Perkecil",
        })
        .addTo(peta);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(peta);
      peta.attributionControl.setPrefix(false);
      // Wadah memakai aspect-ratio, jadi ukurannya bisa berubah tanpa event resize jendela.
      amati = new ResizeObserver(() => {
        peta.invalidateSize();
        peta.fitBounds(INDONESIA, { padding: [4, 4], animate: false });
      });
      amati.observe(el);
      setPeta(peta);
    });
    return () => {
      batal = true;
      amati?.disconnect();
      p?.remove();
    };
  }, []);

  useEffect(() => {
    if (!peta) return;
    let batal = false;
    void import("leaflet").then((L) => {
      if (batal) return;
      lapisan.current.forEach((l) => l.remove());
      lapisan.current = [];
      const warna: Record<number, string> = {
        1: token("--status-normal"),
        2: token("--status-waspada"),
        3: token("--status-siaga"),
        4: token("--status-awas"),
      };
      const tepi = token("--surface-card");
      const urut = [...gunung].sort((a, b) => a.level.angka - b.level.angka);
      for (const g of urut) {
        const n = g.level.angka;
        const latlng: [number, number] = [g.titik.lat, g.titik.lng];
        if (n >= 3) {
          lapisan.current.push(
            L.circleMarker(latlng, {
              radius: n === 4 ? 22 : 19,
              stroke: false,
              fillColor: warna[n],
              fillOpacity: 0.18,
              interactive: false,
              className: css.haloPeta,
            }).addTo(peta),
          );
        }
        const m = L.circleMarker(latlng, {
          radius: 3.3 + (n - 1) * 1.65,
          color: tepi,
          weight: 1.6,
          fillColor: warna[n],
          fillOpacity: 1,
          interactive: Boolean(g.kode),
        }).addTo(peta);
        if (g.kode) {
          // Teks dari API dipasang sebagai textContent, bukan HTML.
          const isi = document.createElement("span");
          isi.textContent = `${g.nama} · Level ${ROMAWI[n]} ${g.level.label}`;
          m.bindTooltip(isi, { direction: "top", offset: [0, -6] });
          const kode = g.kode;
          m.on("click", () =>
            router.push(`/gunung-api/${encodeURIComponent(kode)}`),
          );
        }
        lapisan.current.push(m);
      }
    });
    return () => {
      batal = true;
    };
  }, [peta, gunung, router]);

  return (
    <div className={css.peta}>
      <div ref={wadah} className={css.petaLeaflet} />
    </div>
  );
}
