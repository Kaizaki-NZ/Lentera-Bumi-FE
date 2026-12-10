"use client";

import "leaflet/dist/leaflet.css";
import type { CircleMarker, LatLngBoundsExpression, Layer, Map as PetaLeaflet, Marker } from "leaflet";
import { type RefObject, useEffect, useRef } from "react";
import type { Titik } from "@/kontrak";
import type { TitikPeta } from "./titik-peta";
import css from "./peta-risiko.module.css";

/** Batas gambar daratan (equirectangular), sama dengan peta di beranda dan Figma. */
const DARATAN: LatLngBoundsExpression = [
  [-9.31, 94.6],
  [6.38, 139.76],
];

export type Batas = { selatan: number; barat: number; utara: number; timur: number };

type Props = {
  titik: TitikPeta[];
  terpilih: string | null;
  titikSaya: Titik | null;
  onPilih: (id: string | null) => void;
  onBatas: (batas: Batas) => void;
  /** Posisi piksel penanda terpilih di dalam wadah peta, untuk menempelkan kartu. */
  onPosisi: (posisi: { x: number; y: number } | null) => void;
  /** Diisi objek peta Leaflet, agar tombol perbesar/perkecil di luar komponen bisa memakainya. */
  kendali: RefObject<PetaLeaflet | null>;
};

/** Warna diambil dari token CSS agar sama dengan label level di seluruh situs. */
function token(nama: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(nama).trim();
}

/**
 * Peta Leaflet dengan basemap OpenStreetMap (PRD R14).
 * Leaflet menyentuh `window` saat dimuat, jadi diimpor di dalam efek, hanya di browser.
 * Penanda tidak bisa difokus keyboard; daftar di samping adalah padanannya.
 */
export function Peta({ titik, terpilih, titikSaya, onPilih, onBatas, onPosisi, kendali }: Props) {
  const wadah = useRef<HTMLDivElement>(null);
  const peta = useRef<PetaLeaflet | null>(null);
  const lapisan = useRef<Layer[]>([]);
  const penanda = useRef(new Map<string, CircleMarker | Marker>());
  const lapisanSaya = useRef<Layer | null>(null);
  // Peta dibuat sekali; callback terbaru dibaca lewat ref.
  const onPilihTerbaru = useRef(onPilih);
  const onBatasTerbaru = useRef(onBatas);
  const onPosisiTerbaru = useRef(onPosisi);
  const terpilihTerbaru = useRef(terpilih);

  useEffect(() => {
    onPilihTerbaru.current = onPilih;
    onBatasTerbaru.current = onBatas;
    onPosisiTerbaru.current = onPosisi;
    terpilihTerbaru.current = terpilih;
  });

  /** Laporkan posisi piksel penanda terpilih; dipanggil saat pilihan berubah dan saat peta bergeser. */
  const laporPosisi = useRef(() => {
    const p = peta.current;
    const id = terpilihTerbaru.current;
    const m = id ? penanda.current.get(id) : undefined;
    if (!p || !m) return onPosisiTerbaru.current(null);
    const pt = p.latLngToContainerPoint(m.getLatLng());
    onPosisiTerbaru.current({ x: pt.x, y: pt.y });
  });

  // Buat peta sekali.
  useEffect(() => {
    let batal = false;
    void import("leaflet").then((L) => {
      if (batal || !wadah.current) return;
      const p = L.map(wadah.current, {
        zoomControl: false,
        zoomSnap: 0.25,
        minZoom: 3,
        maxBounds: [[-20, 85], [15, 150]],
      });
      p.fitBounds(DARATAN, { padding: [32, 32] });
      // Tampilan nasional memakai daratan statis seperti desain. Ubin OSM baru muncul saat diperbesar,
      // untuk membantu warga mengenali jalan dan desa di sekitar penanda.
      L.imageOverlay("/gambar/daratan-terang.svg", DARATAN, { interactive: false }).addTo(p);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        minZoom: 7,
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(p);
      p.attributionControl.setPrefix(false);
      p.on("move zoom", () => laporPosisi.current());
      kendali.current = p;

      const laporBatas = () => {
        const b = p.getBounds();
        onBatasTerbaru.current({ selatan: b.getSouth(), barat: b.getWest(), utara: b.getNorth(), timur: b.getEast() });
      };
      p.on("moveend", laporBatas);
      p.on("click", () => onPilihTerbaru.current(null));
      peta.current = p;
      laporBatas();
      // Pemicu efek penanda setelah peta siap.
      wadah.current.dispatchEvent(new Event("peta-siap"));
    });
    return () => {
      batal = true;
      peta.current?.remove();
      peta.current = null;
      kendali.current = null;
    };
  }, [kendali]);

  // Gambar ulang penanda saat data atau lapisan berubah.
  useEffect(() => {
    const el = wadah.current;
    if (!el) return;
    let batal = false;

    const gambar = () =>
      void import("leaflet").then((L) => {
        const p = peta.current;
        if (batal || !p) return;
        lapisan.current.forEach((l) => l.remove());
        lapisan.current = [];
        penanda.current.clear();

        const warnaLevel: Record<number, string> = {
          1: token("--status-normal"),
          2: token("--status-waspada"),
          3: token("--status-siaga"),
          4: token("--status-awas"),
        };
        const tinta = token("--surface-ink");
        const kartu = token("--surface-card");

        // Gempa dan gerakan tanah di bawah, gunung api paling atas.
        const urutan = [...titik].sort((a, b) => (a.lapisan === "gunung" ? 1 : 0) - (b.lapisan === "gunung" ? 1 : 0));
        for (const t of urutan) {
          let m: CircleMarker | Marker;
          if (t.lapisan === "gunung" && t.level && t.level.angka >= 3) {
            // Level III–IV diberi halo, seperti Map/Penanda di desain.
            const halo = L.circleMarker([t.titik.lat, t.titik.lng], {
              radius: 14 + t.level.angka * 2,
              stroke: false,
              fillColor: warnaLevel[t.level.angka],
              fillOpacity: 0.22,
              interactive: false,
            }).addTo(p);
            lapisan.current.push(halo);
          }
          if (t.lapisan === "gunung" && t.level) {
            m = L.circleMarker([t.titik.lat, t.titik.lng], {
              radius: 6 + t.level.angka * 1.5,
              color: kartu,
              weight: 2,
              fillColor: warnaLevel[t.level.angka],
              fillOpacity: 1,
            });
          } else if (t.lapisan === "gempa") {
            m = L.circleMarker([t.titik.lat, t.titik.lng], {
              // Ukuran mengikuti magnitudo, seperti di legenda.
              radius: 4 + (t.magnitudo ?? 3) * 2.5,
              color: tinta,
              weight: 1.5,
              fillColor: kartu,
              fillOpacity: 0.35,
            });
          } else {
            m = L.marker([t.titik.lat, t.titik.lng], {
              icon: L.divIcon({
                className: css.ikonLongsor,
                html: '<svg viewBox="0 0 16 14" width="16" height="14" aria-hidden="true"><path d="M8 1 15 13H1z"/></svg>',
                iconSize: [16, 14],
              }),
              keyboard: false,
            });
          }
          // Leaflet menulis tooltip berupa string lewat innerHTML. Teks dari API dipasang
          // sebagai textContent supaya tidak pernah dibaca sebagai HTML.
          const isiTooltip = document.createElement("span");
          isiTooltip.textContent = t.tooltip;
          m.bindTooltip(isiTooltip, { direction: "top", offset: [0, -6] });
          m.on("click", (e) => {
            e.originalEvent?.stopPropagation();
            onPilihTerbaru.current(t.id);
          });
          m.addTo(p);
          lapisan.current.push(m);
          penanda.current.set(t.id, m);
        }
        laporPosisi.current();
      });

    gambar();
    el.addEventListener("peta-siap", gambar);
    return () => {
      batal = true;
      el.removeEventListener("peta-siap", gambar);
    };
  }, [titik]);

  // Arahkan peta ke titik yang dipilih dari daftar.
  useEffect(() => {
    const p = peta.current;
    if (!p || !terpilih) return;
    const m = penanda.current.get(terpilih);
    if (!m) return;
    const tujuan = m.getLatLng();
    if (!p.getBounds().pad(-0.2).contains(tujuan)) p.flyTo(tujuan, Math.max(p.getZoom(), 7), { duration: 0.6 });
  }, [terpilih]);

  useEffect(() => {
    laporPosisi.current();
  }, [terpilih]);

  // Titik GPS warga: hanya di memori, hanya untuk memusatkan peta.
  useEffect(() => {
    let batal = false;
    void import("leaflet").then((L) => {
      const p = peta.current;
      if (batal || !p) return;
      lapisanSaya.current?.remove();
      lapisanSaya.current = null;
      if (!titikSaya) return;
      lapisanSaya.current = L.circleMarker([titikSaya.lat, titikSaya.lng], {
        radius: 8,
        color: token("--surface-card"),
        weight: 3,
        fillColor: token("--brand-primary"),
        fillOpacity: 1,
      })
        .bindTooltip("Lokasi Anda", { permanent: false })
        .addTo(p);
      p.flyTo([titikSaya.lat, titikSaya.lng], 10, { duration: 0.8 });
    });
    return () => {
      batal = true;
    };
  }, [titikSaya]);

  return (
    <div
      ref={wadah}
      className={css.peta}
      role="region"
      aria-label="Peta Indonesia dengan penanda gunung api, gempa, dan gerakan tanah. Daftar yang sama ada di samping."
    />
  );
}
