"use client";

import "leaflet/dist/leaflet.css";
import type { CircleMarker, LatLngBoundsExpression, Layer, Map as PetaLeaflet, Marker, TileLayer } from "leaflet";
import { type RefObject, useEffect, useRef } from "react";
import { type HasilTitikAman, type InfoLayerWms, type PetaPeringatanCuaca, type Titik, TitikSchema } from "@/kontrak";
import { buatLapisanDasar, type GayaPetaDasar, opsiWmsSopan, token } from "@/klien/peta-leaflet";
import type { TitikPeta } from "./titik-peta";
import css from "./peta-risiko.module.css";

/** Batas daratan Indonesia untuk tampilan awal, sama dengan peta di beranda dan Figma. */
const DARATAN: LatLngBoundsExpression = [
  [-9.31, 94.6],
  [6.38, 139.76],
];

export type Batas = { selatan: number; barat: number; utara: number; timur: number; zoom: number };

/** Ubin gagal sebanyak ini berturut-turut dianggap lapisan belum terbit (mis. prakiraan bulan berjalan). */
const AMBANG_GAGAL_UBIN = 4;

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
  /** Lapisan zona WMS PVMBG yang sedang dinyalakan. */
  zona: InfoLayerWms[];
  /** Lapisan zona yang ubinnya terus gagal dimuat. */
  onZonaGagal: (namaLayer: string) => void;
  /** Klik di area kosong peta. Titik hanya dilaporkan bila di dalam wilayah Indonesia. */
  onKlikPeta: (titik: Titik | null) => void;
  /** Titik yang sedang diperiksa zonanya, hanya di memori. */
  inspeksi: Titik | null;
  /** Rute ke titik aman dari titik inspeksi. */
  rute: HasilTitikAman | null;
  /** Poligon peringatan cuaca BMKG; null bila sakelar mati. Sumber BMKG, terpisah dari zona PVMBG. */
  hujan?: PetaPeringatanCuaca | null;
  /** Gaya peta dasar open data: Jalan (OSM), Topografi (OpenTopoMap), atau Satelit (Sentinel-2). */
  gaya?: GayaPetaDasar;
};

/**
 * Peta Leaflet dengan basemap OpenStreetMap (PRD R14).
 * Leaflet menyentuh `window` saat dimuat, jadi diimpor di dalam efek, hanya di browser.
 * Penanda tidak bisa difokus keyboard; daftar di samping adalah padanannya.
 */
export function Peta({
  titik,
  terpilih,
  titikSaya,
  onPilih,
  onBatas,
  onPosisi,
  kendali,
  zona,
  onZonaGagal,
  onKlikPeta,
  inspeksi,
  rute,
  hujan = null,
  gaya = "jalan",
}: Props) {
  const wadah = useRef<HTMLDivElement>(null);
  const peta = useRef<PetaLeaflet | null>(null);
  const lapisanDasar = useRef<TileLayer[]>([]);
  const lapisan = useRef<Layer[]>([]);
  const penanda = useRef(new Map<string, CircleMarker | Marker>());
  const lapisanSaya = useRef<Layer | null>(null);
  // Peta dibuat sekali; callback terbaru dibaca lewat ref.
  const onPilihTerbaru = useRef(onPilih);
  const onBatasTerbaru = useRef(onBatas);
  const onPosisiTerbaru = useRef(onPosisi);
  const onKlikTerbaru = useRef(onKlikPeta);
  const onZonaGagalTerbaru = useRef(onZonaGagal);
  const terpilihTerbaru = useRef(terpilih);
  const lapisanZona = useRef(new Map<string, TileLayer.WMS>());
  const lapisanInspeksi = useRef<Layer[]>([]);
  const lapisanHujan = useRef<Layer | null>(null);

  useEffect(() => {
    onPilihTerbaru.current = onPilih;
    onBatasTerbaru.current = onBatas;
    onPosisiTerbaru.current = onPosisi;
    onKlikTerbaru.current = onKlikPeta;
    onZonaGagalTerbaru.current = onZonaGagal;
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
        minZoom: 4,
        maxBounds: [[-20, 85], [15, 150]],
      });
      p.fitBounds(DARATAN, { padding: [32, 32] });
      // Panel sendiri untuk zona PVMBG: di atas ubin dasar (tilePane z-index 200), di bawah penanda,
      // dan tidak ikut filter warna ubin dasar, supaya warna legenda resmi tetap sama dengan gambar legendanya.
      p.createPane("zona").style.zIndex = "250";
      // Poligon hujan BMKG di atas zona PVMBG dan di bawah penanda.
      p.createPane("hujan").style.zIndex = "300";
      p.attributionControl.setPrefix(false);
      p.on("move zoom", () => laporPosisi.current());
      kendali.current = p;

      const laporBatas = () => {
        const b = p.getBounds();
        onBatasTerbaru.current({
          selatan: b.getSouth(),
          barat: b.getWest(),
          utara: b.getNorth(),
          timur: b.getEast(),
          zoom: p.getZoom(),
        });
      };
      p.on("moveend", laporBatas);
      p.on("click", (e) => {
        onPilihTerbaru.current(null);
        const t = TitikSchema.safeParse({ lat: e.latlng.lat, lng: e.latlng.lng });
        onKlikTerbaru.current(t.success ? t.data : null);
      });
      peta.current = p;
      laporBatas();
      // Pemicu efek penanda setelah peta siap.
      wadah.current.dispatchEvent(new Event("peta-siap"));
    });
    return () => {
      batal = true;
      lapisanDasar.current = [];
      peta.current?.remove();
      peta.current = null;
      kendali.current = null;
    };
  }, [kendali]);

  // Tukar lapisan ubin peta dasar (Jalan / Topografi / Satelit) di tilePane (z-index 200) tanpa mereset posisi atau zona.
  useEffect(() => {
    const el = wadah.current;
    if (!el) return;
    let batal = false;
    const pasang = () =>
      void import("leaflet").then((L) => {
        const p = peta.current;
        if (batal || !p) return;
        lapisanDasar.current.forEach((l) => l.remove());
        lapisanDasar.current = buatLapisanDasar(L, gaya);
        lapisanDasar.current.forEach((l) => l.addTo(p));
      });
    pasang();
    el.addEventListener("peta-siap", pasang);
    return () => {
      batal = true;
      el.removeEventListener("peta-siap", pasang);
    };
  }, [gaya]);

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
              // Ukuran mengikuti magnitudo, seperti di legenda. Di citra satelit garis putih agar tetap kontras.
              radius: 4 + (t.magnitudo ?? 3) * 2.5,
              color: gaya === "satelit" ? kartu : tinta,
              weight: gaya === "satelit" ? 2 : 1.5,
              fillColor: kartu,
              fillOpacity: gaya === "satelit" ? 0.28 : 0.35,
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
  }, [titik, gaya]);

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

  // Lapisan zona WMS PVMBG: ubin diambil langsung dari GeoServer publik ESDM dengan opsi hemat permintaan.
  const kunciZona = zona.map((z) => z.namaLayer).join("|");
  useEffect(() => {
    const el = wadah.current;
    if (!el) return;
    let batal = false;
    const pasang = () =>
      void import("leaflet").then((L) => {
        const p = peta.current;
        if (batal || !p) return;
        const ingin = new Map(zona.map((z) => [z.namaLayer, z]));
        for (const [nama, l] of lapisanZona.current) {
          if (!ingin.has(nama)) {
            l.remove();
            lapisanZona.current.delete(nama);
          }
        }
        for (const [nama, z] of ingin) {
          if (lapisanZona.current.has(nama)) continue;
          let gagalBeruntun = 0;
          const l = L.tileLayer.wms(z.wmsUrlPublik, { ...opsiWmsSopan, layers: nama, pane: "zona" });
          l.on("tileload", () => {
            gagalBeruntun = 0;
          });
          l.on("tileerror", () => {
            gagalBeruntun += 1;
            if (gagalBeruntun === AMBANG_GAGAL_UBIN) onZonaGagalTerbaru.current(nama);
          });
          l.addTo(p);
          lapisanZona.current.set(nama, l);
        }
      });
    pasang();
    el.addEventListener("peta-siap", pasang);
    return () => {
      batal = true;
      el.removeEventListener("peta-siap", pasang);
    };
    // kunciZona mewakili isi `zona`; objeknya sendiri berganti tiap render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunciZona]);

  // Poligon peringatan cuaca BMKG (biru, beda tegas dari warna KRB PVMBG). Popup dibangun dari node teks,
  // bukan HTML, karena isinya teks dari luar; tautan hanya ke *.bmkg.go.id.
  useEffect(() => {
    const el = wadah.current;
    if (!el) return;
    let batal = false;
    const pasang = () =>
      void import("leaflet").then((L) => {
        const p = peta.current;
        if (batal || !p) return;
        lapisanHujan.current?.remove();
        lapisanHujan.current = null;
        if (!hujan || hujan.peringatan.length === 0) return;
        const grup = L.featureGroup();
        for (const w of hujan.peringatan) {
          const isi = buatPopupHujan(w);
          for (const poli of w.poligon) {
            L.geoJSON(poli, {
              pane: "hujan",
              style: { color: "#1f6f9f", weight: 1.5, fillColor: "#38a3d1", fillOpacity: 0.25 },
            })
              .bindPopup(isi)
              .addTo(grup);
          }
        }
        grup.addTo(p);
        lapisanHujan.current = grup;
      });
    pasang();
    el.addEventListener("peta-siap", pasang);
    return () => {
      batal = true;
      el.removeEventListener("peta-siap", pasang);
    };
  }, [hujan]);

  useEffect(
    () => () => {
      lapisanHujan.current?.remove();
    },
    [],
  );

  // Titik inspeksi dan rute ke titik aman.
  useEffect(() => {
    const el = wadah.current;
    if (!el) return;
    let batal = false;
    const gambar = () =>
      void import("leaflet").then((L) => {
        const p = peta.current;
        if (batal || !p) return;
        lapisanInspeksi.current.forEach((l) => l.remove());
        lapisanInspeksi.current = [];
        if (!inspeksi) return;
        const brand = token("--brand-primary");
        const tinta = token("--surface-ink");
        const kartu = token("--surface-card");
        const baru: Layer[] = [
          L.circleMarker([inspeksi.lat, inspeksi.lng], {
            radius: 8,
            color: kartu,
            weight: 3,
            fillColor: tinta,
            fillOpacity: 1,
            interactive: false,
          }),
        ];
        if (rute) {
          const garis = rute.ruteUtama.geometri.map(([lng, lat]) => L.latLng(lat, lng));
          const tujuan = rute.tujuanUtama.titik;
          const lurus = rute.ruteUtama.sumberRouting === "garis-kompas";
          const polyline = L.polyline(
            garis.length > 1 ? garis : [L.latLng(inspeksi.lat, inspeksi.lng), L.latLng(tujuan.lat, tujuan.lng)],
            { color: brand, weight: 5, opacity: 0.9, dashArray: lurus ? "8 8" : undefined, interactive: false },
          );
          const label = document.createElement("span");
          label.textContent = rute.tujuanUtama.nama;
          const titikTujuan = L.circleMarker([tujuan.lat, tujuan.lng], {
            radius: 10,
            color: kartu,
            weight: 3,
            fillColor: brand,
            fillOpacity: 1,
          }).bindTooltip(label, { permanent: true, direction: "top", offset: [0, -10] });
          baru.push(polyline, titikTujuan);
          p.flyToBounds(polyline.getBounds().pad(0.4), { duration: 0.6, maxZoom: 14 });
        }
        baru.forEach((l) => l.addTo(p));
        lapisanInspeksi.current = baru;
      });
    gambar();
    el.addEventListener("peta-siap", gambar);
    return () => {
      batal = true;
      el.removeEventListener("peta-siap", gambar);
    };
  }, [inspeksi, rute]);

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
      data-gaya={gaya}
      role="region"
      aria-label="Peta Indonesia dengan penanda gunung api, gempa, gerakan tanah, dan lapisan zona resmi PVMBG. Daftar yang sama ada di samping."
    />
  );
}

const formatBerlaku = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZoneName: "short",
});

/** Isi popup poligon BMKG: judul, masa berlaku, tautan resmi, dan atribusi "Sumber: BMKG" yang terpisah. */
function buatPopupHujan(w: PetaPeringatanCuaca["peringatan"][number]): HTMLElement {
  const akar = document.createElement("div");
  const judul = document.createElement("strong");
  judul.textContent = w.judul;
  akar.append(judul);
  if (w.berlakuSampai) {
    const t = new Date(w.berlakuSampai);
    if (!Number.isNaN(t.getTime())) {
      const p = document.createElement("p");
      p.textContent = `Berlaku sampai ${formatBerlaku.format(t)}`;
      akar.append(p);
    }
  }
  if (w.tautan) {
    try {
      const u = new URL(w.tautan);
      if (u.protocol === "https:" && (u.hostname === "bmkg.go.id" || u.hostname.endsWith(".bmkg.go.id"))) {
        const a = document.createElement("a");
        a.href = u.href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = "Lihat di BMKG";
        akar.append(a);
      }
    } catch {
      // tautan tidak sah: abaikan
    }
  }
  const sumber = document.createElement("p");
  sumber.textContent = "Sumber: BMKG (Badan Meteorologi, Klimatologi, dan Geofisika). Bukan kanal peringatan resmi.";
  akar.append(sumber);
  return akar;
}
