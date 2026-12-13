"use client";

import "leaflet/dist/leaflet.css";
import type { LatLngTuple, Map as PetaLeaflet } from "leaflet";
import { useEffect, useRef } from "react";
import { WMS_PVMBG, type Titik } from "@/kontrak";
import type { Sektor } from "@/klien/artinya";
import { opsiWmsSopan, token } from "@/klien/peta-leaflet";
import css from "./detail.module.css";

/** Lapisan KRB gunung api resmi PVMBG (sama dengan Peta Risiko, kontrak v0.4). */
const LAPISAN_KRB = "pmbgi:KRB_GA_2023_KSP";
const WARNA_LEVEL: Record<number, string> = {
  1: "--status-normal",
  2: "--status-waspada",
  3: "--status-siaga",
  4: "--status-awas",
};

/** Titik sejauh `km` dari `pusat` ke arah `derajat` (0 = utara, searah jarum jam), bola bumi. */
function geser(pusat: Titik, derajat: number, km: number): LatLngTuple {
  const R = 6371;
  const d = km / R;
  const b = (derajat * Math.PI) / 180;
  const la1 = (pusat.lat * Math.PI) / 180;
  const lo1 = (pusat.lng * Math.PI) / 180;
  const la2 = Math.asin(Math.sin(la1) * Math.cos(d) + Math.cos(la1) * Math.sin(d) * Math.cos(b));
  const lo2 = lo1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(la1), Math.cos(d) - Math.sin(la1) * Math.sin(la2));
  return [(la2 * 180) / Math.PI, (lo2 * 180) / Math.PI];
}

/**
 * Peta kecil bahaya gunung api: peta dasar OpenStreetMap, zona KRB resmi PVMBG (WMS GeoServer publik),
 * puncak, serta cincin jarak dan sektor yang DIBACA dari teks rekomendasi. Cincin dan sektor bukan batas
 * resmi; batas resmi adalah zona KRB dan arahan petugas. Leaflet dimuat di dalam efek (hanya browser).
 */
export function PetaBahaya({
  puncak,
  nama,
  jarak,
  sektor,
  level,
}: {
  puncak: Titik;
  nama: string;
  jarak: number[];
  sektor: Sektor[];
  level: number;
}) {
  const wadah = useRef<HTMLDivElement>(null);
  const peta = useRef<PetaLeaflet | null>(null);
  const kunci = `${puncak.lat},${puncak.lng}|${jarak.join(",")}|${sektor.map((s) => `${s.dari}-${s.ke}-${s.km}`).join(",")}|${level}`;

  useEffect(() => {
    let batal = false;
    void import("leaflet").then((L) => {
      if (batal || !wadah.current) return;
      peta.current?.remove();
      const p = L.map(wadah.current, { zoomControl: true, scrollWheelZoom: false, attributionControl: true });
      peta.current = p;
      p.attributionControl.setPrefix(false);

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(p);
      p.createPane("zona").style.zIndex = "250";
      L.tileLayer.wms(WMS_PVMBG, { ...opsiWmsSopan, layers: LAPISAN_KRB, pane: "zona" }).addTo(p);

      const warna = token(WARNA_LEVEL[level] ?? "--status-normal") || "#d9702b";
      const garis = token("--text-primary") || "#2a211c";
      const pusat: LatLngTuple = [puncak.lat, puncak.lng];

      for (const s of sektor) {
        const lebar = (((s.ke - s.dari) % 360) + 360) % 360 || 360;
        const titik: LatLngTuple[] = [pusat];
        for (let i = 0; i <= 24; i += 1) titik.push(geser(puncak, s.dari + (lebar * i) / 24, s.km));
        L.polygon(titik, { color: warna, weight: 1, fillColor: warna, fillOpacity: 0.3, interactive: false }).addTo(p);
      }
      for (const km of jarak) {
        // Halo putih di bawah garis putus-putus agar cincin tetap terbaca di atas warna zona KRB.
        L.circle(pusat, { radius: km * 1000, color: "#ffffff", weight: 4, opacity: 0.85, fill: false, interactive: false }).addTo(p);
        L.circle(pusat, {
          radius: km * 1000,
          color: garis,
          weight: 2,
          dashArray: "6 5",
          fill: false,
          interactive: false,
        }).addTo(p);
        L.marker(geser(puncak, 45, km), {
          interactive: false,
          keyboard: false,
          icon: L.divIcon({ className: css.labelCincinPeta, html: `${km.toLocaleString("id-ID")} km`, iconSize: [56, 18] }),
        }).addTo(p);
      }
      L.marker(pusat, {
        keyboard: false,
        title: `Puncak ${nama}`,
        icon: L.divIcon({ className: css.puncakPeta, html: "", iconSize: [18, 16] }),
      }).addTo(p);

      const terjauh = Math.max(0, ...jarak, ...sektor.map((s) => s.km));
      if (terjauh > 0) {
        p.fitBounds(L.latLng(pusat).toBounds(terjauh * 2 * 1000 * 1.25), { padding: [8, 8] });
      } else {
        p.setView(pusat, 11);
      }
    });
    return () => {
      batal = true;
      peta.current?.remove();
      peta.current = null;
    };
    // `kunci` mewakili semua masukan; objek props berganti tiap render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunci]);

  return (
    <div
      ref={wadah}
      className={css.petaBahaya}
      role="img"
      aria-label={`Peta sekitar puncak ${nama} dengan zona KRB resmi PVMBG${
        jarak.length ? ` dan cincin jarak ${jarak.map((k) => `${k.toLocaleString("id-ID")} km`).join(", ")} dari rekomendasi` : ""
      }.`}
    />
  );
}
