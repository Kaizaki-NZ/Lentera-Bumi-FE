"use client";

import "leaflet/dist/leaflet.css";
import type { Layer, Map as PetaLeaflet } from "leaflet";
import { useEffect, useRef } from "react";
import type { HasilTitikAman, InfoLayerWms, Titik } from "@/kontrak";
import { daftarLayerCadangan } from "@/klien/lapisan-wms";
import { opsiWmsSopan, token } from "@/klien/peta-leaflet";
import css from "./PetaRute.module.css";

/** Lapisan KRB gunung api resmi di bawah rute, agar warga melihat garisnya keluar dari zona. */
const KRB: InfoLayerWms = daftarLayerCadangan().layer[0];

/**
 * Peta kecil untuk hasil "Jalur ke titik aman": titik asal, tujuan, titik lain, dan garis rute.
 * Titik asal hanya di memori; peta ini tidak menulis apa pun ke URL atau penyimpanan.
 */
export function PetaRute({ asal, hasil }: { asal: Titik; hasil: HasilTitikAman }) {
  const wadah = useRef<HTMLDivElement>(null);
  const peta = useRef<PetaLeaflet | null>(null);
  const lapisan = useRef<Layer[]>([]);

  useEffect(() => {
    let batal = false;
    let amati: ResizeObserver | null = null;
    void import("leaflet").then((L) => {
      if (batal || !wadah.current) return;
      const p = L.map(wadah.current, { scrollWheelZoom: false, zoomSnap: 0.25 });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(p);
      L.tileLayer.wms(KRB.wmsUrlPublik, { ...opsiWmsSopan, layers: KRB.namaLayer }).addTo(p);
      p.attributionControl.setPrefix(false);
      peta.current = p;
      // Tinggi peta mengikuti panel di sebelahnya (desktop); ubin digambar ulang saat ukurannya berubah,
      // mis. saat "Rincian arah" dibuka.
      amati = new ResizeObserver(() => p.invalidateSize());
      amati.observe(wadah.current);
      wadah.current.dispatchEvent(new Event("peta-siap"));
    });
    return () => {
      batal = true;
      amati?.disconnect();
      peta.current?.remove();
      peta.current = null;
    };
  }, []);

  useEffect(() => {
    const el = wadah.current;
    if (!el) return;
    let batal = false;
    const gambar = () =>
      void import("leaflet").then((L) => {
        const p = peta.current;
        if (batal || !p) return;
        lapisan.current.forEach((l) => l.remove());
        const brand = token("--brand-primary");
        const tinta = token("--surface-ink");
        const kartu = token("--surface-card");
        const garis = hasil.ruteUtama.geometri.map(([lng, lat]) => L.latLng(lat, lng));
        const lurus = hasil.ruteUtama.sumberRouting === "garis-kompas";
        const tujuan = hasil.tujuanUtama.titik;
        const rute = L.polyline(garis.length > 1 ? garis : [L.latLng(asal.lat, asal.lng), L.latLng(tujuan.lat, tujuan.lng)], {
          color: brand,
          weight: 5,
          opacity: 0.9,
          dashArray: lurus ? "8 8" : undefined,
        });
        const titikAsal = L.circleMarker([asal.lat, asal.lng], {
          radius: 8,
          color: kartu,
          weight: 3,
          fillColor: tinta,
          fillOpacity: 1,
        }).bindTooltip("Titik asal");
        const titikTujuan = L.circleMarker([tujuan.lat, tujuan.lng], {
          radius: 10,
          color: kartu,
          weight: 3,
          fillColor: brand,
          fillOpacity: 1,
        });
        // Nama dari API dipasang sebagai textContent, bukan HTML.
        const label = document.createElement("span");
        label.textContent = hasil.tujuanUtama.nama;
        titikTujuan.bindTooltip(label, { permanent: true, direction: "top", offset: [0, -10] });
        const lain = hasil.alternatif.map((k) => {
          const isi = document.createElement("span");
          isi.textContent = k.nama;
          return L.circleMarker([k.titik.lat, k.titik.lng], {
            radius: 6,
            color: brand,
            weight: 2,
            fillColor: kartu,
            fillOpacity: 1,
          }).bindTooltip(isi);
        });
        lapisan.current = [rute, titikAsal, titikTujuan, ...lain];
        lapisan.current.forEach((l) => l.addTo(p));
        p.fitBounds(L.featureGroup([rute, titikAsal, titikTujuan, ...lain]).getBounds(), { padding: [36, 36], maxZoom: 15 });
      });
    gambar();
    el.addEventListener("peta-siap", gambar);
    return () => {
      batal = true;
      el.removeEventListener("peta-siap", gambar);
    };
  }, [asal, hasil]);

  return (
    <div className={css.bingkai}>
      <div
        ref={wadah}
        className={css.peta}
        role="region"
        aria-label={`Peta rute ke ${hasil.tujuanUtama.nama}, ${hasil.tujuanUtama.arahKompas}. Rincian yang sama ada dalam teks.`}
      />
      <p className={css.keterangan}>
        Arsiran: KRB gunung api resmi PVMBG. Garis {hasil.ruteUtama.sumberRouting === "garis-kompas" ? "putus-putus: arah lurus" : "penuh: rute jalan"}.
      </p>
    </div>
  );
}
