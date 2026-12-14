"use client";

import { Activity, ArrowRight, ChevronUp, CloudRain, Database, Layers, LocateFixed, Minus, Mountain, Plus, Search, X, ZoomIn } from "lucide-react";
import { TautanMagma, LABEL_ARSIP } from "@/komponen/Atribusi";
import type { Map as PetaLeaflet } from "leaflet";
import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import type { HasilTitikAman, IdLayerWms, InfoLayerWms, Meta, Titik } from "@/kontrak";
import { api } from "@/klien/api";
import { daftarLayerCadangan, prakiraanBulanLalu } from "@/klien/lapisan-wms";
import { DAFTAR_GAYA_PETA, type GayaPetaDasar, ZOOM_MIN_WMS } from "@/klien/peta-leaflet";
import { ROMAWI } from "@/klien/format";
import { useData } from "@/klien/useData";
import { useGps } from "@/klien/useGps";
import { IkonLongsor } from "@/komponen/IkonLongsor";
import { LabelLevel } from "@/komponen/LabelLevel";
import { jamDiperbarui, waktuLengkap } from "../beranda/data";
import { MeterKerentanan } from "../gerakan-tanah/BagianGerakanTanah";
import { KartuZona } from "./KartuZona";
import { type Batas, Peta } from "./Peta";
import { cocokCari, dariGempa, dariGerakanTanah, dariGunung, type Lapisan, type TitikPeta } from "./titik-peta";
import css from "./peta-risiko.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";

type Muatan = {
  titik: TitikPeta[];
  meta: Meta | null;
  gagal: Lapisan[];
  jumlah: Record<Lapisan, number>;
  gunungNaik: number;
};

/** Tiga sumber dimuat bersamaan; satu gagal tidak menghapus dua lainnya. */
async function muat(): Promise<Muatan> {
  const [gunung, gempa, longsor] = await Promise.allSettled([
    api.gunungApi.daftar(),
    api.gempa.daftar(1),
    api.gerakanTanah.daftar(),
  ]);
  if (gunung.status === "rejected" && gempa.status === "rejected" && longsor.status === "rejected") {
    throw gunung.reason;
  }
  const g = gunung.status === "fulfilled" ? gunung.value : null;
  const e = gempa.status === "fulfilled" ? gempa.value : null;
  const l = longsor.status === "fulfilled" ? longsor.value : null;

  const metaSemua = [g?.meta, e?.meta, l?.meta].filter((m): m is Meta => Boolean(m));
  const meta = metaSemua[0] ? { ...metaSemua[0], basi: metaSemua.some((m) => m.basi) } : null;

  return {
    titik: [
      ...(g?.data.map(dariGunung) ?? []),
      ...(e?.data.item.map(dariGempa) ?? []),
      ...(l?.data.item.map(dariGerakanTanah) ?? []),
    ],
    meta,
    gagal: [!g && "gunung", !e && "gempa", !l && "longsor"].filter((x): x is Lapisan => Boolean(x)),
    jumlah: { gunung: g?.data.length ?? 0, gempa: e?.data.item.length ?? 0, longsor: l?.data.item.length ?? 0 },
    gunungNaik: g?.data.filter((x) => x.level.angka > 1).length ?? 0,
  };
}

/**
 * Daftar lapisan zona dari backend (kontrak v0.4). Bila endpoint belum tersedia, pakai daftar tujuh
 * lapisan yang sama yang diumumkan panitia, supaya peta zona tetap bisa dipakai.
 */
async function muatZona(): Promise<{ layer: InfoLayerWms[]; meta: Meta | null }> {
  try {
    const { data, meta } = await api.peta.layer();
    return { layer: data.layer, meta };
  } catch {
    return { layer: daftarLayerCadangan().layer, meta: null };
  }
}

const LAYER_AWAL = daftarLayerCadangan().layer;

const LAPISAN: { kunci: Lapisan; label: string; Ikon: typeof Mountain | typeof IkonLongsor }[] = [
  { kunci: "gunung", label: "Gunung api", Ikon: Mountain },
  { kunci: "gempa", label: "Gempa bumi", Ikon: Activity },
  { kunci: "longsor", label: "Gerakan tanah", Ikon: IkonLongsor },
];

const NAMA_LEVEL = { 4: "Awas", 3: "Siaga", 2: "Waspada", 1: "Normal" } as const;

function dalamBatas(t: TitikPeta, b: Batas | null) {
  if (!b) return true;
  const { lat, lng } = t.titik;
  return lat >= b.selatan && lat <= b.utara && lng >= b.barat && lng <= b.timur;
}

export function PetaRisiko() {
  const data = useData(muat, "peta-risiko");
  const [aktif, setAktif] = useState<Record<Lapisan, boolean>>({ gunung: true, gempa: true, longsor: true });
  const [levelAktif, setLevelAktif] = useState<number[]>([1, 2, 3, 4]);
  const [cari, setCari] = useState("");
  const [terpilih, setTerpilih] = useState<string | null>(null);
  const [batas, setBatas] = useState<Batas | null>(null);
  const [tampilan, setTampilan] = useState<"peta" | "daftar">("peta");
  const [gayaPeta, setGayaPeta] = useState<GayaPetaDasar>("jalan");
  // Di HP (< 900px) panel Lapisan menjadi sidebar geser; di layar lebar selalu tampil.
  const [panelBuka, setPanelBuka] = useState(false);
  // Di layar lebar panel mengambang terbuka sejak awal; tombol tutupnya menyisakan kotak cari saja.
  const [panelLebarTutup, setPanelLebarTutup] = useState(false);
  const tutupPanel = useRef<HTMLButtonElement>(null);
  const tombolPanel = useRef<HTMLButtonElement>(null);
  const bukaPanel = () => {
    setPanelBuka(true);
    setPanelLebarTutup(false);
    requestAnimationFrame(() => tutupPanel.current?.focus());
  };
  const tutupPanelKembali = () => {
    setPanelBuka(false);
    setPanelLebarTutup(true);
    // Tunggu tombol Lapisan tampil (di desktop baru muncul setelah panel tertutup).
    requestAnimationFrame(() => tombolPanel.current?.focus());
  };
  const [titikSaya, setTitikSaya] = useState<Titik | null>(null);
  const gps = useGps(useCallback((t: Titik) => setTitikSaya(t), []));
  const [posisi, setPosisi] = useState<{ x: number; y: number } | null>(null);
  const kendali = useRef<PetaLeaflet | null>(null);
  const zona = useData(muatZona, "peta-risiko:zona");
  // Lapisan hujan BMKG: default mati, baru diambil saat sakelar dinyalakan (hemat permintaan, 180+ KB).
  const [hujanNyala, setHujanNyala] = useState(false);
  const hujan = useData(
    async () => (hujanNyala ? await api.bmkg.petaCuaca() : null),
    hujanNyala ? "peta-risiko:hujan" : "peta-risiko:hujan-mati",
  );
  const dataHujan = hujanNyala && hujan.status === "berhasil" ? hujan.hasil : null;
  const [zonaPilihan, setZonaPilihan] = useState<IdLayerWms[] | null>(null);
  /** Lapisan yang diganti karena ubinnya gagal, mis. prakiraan bulan ini belum terbit → bulan lalu. */
  const [gantiZona, setGantiZona] = useState<Record<string, InfoLayerWms>>({});
  const [inspeksi, setInspeksi] = useState<Titik | null>(null);
  const [rute, setRute] = useState<HasilTitikAman | null>(null);

  // Selama memuat, daftar cadangan (isi sama) sudah tampil di HTML awal agar samping tidak melompat (CLS).
  const daftarZona = useMemo(
    () =>
      (zona.status === "berhasil" ? zona.hasil.layer : LAYER_AWAL).map((l) => gantiZona[l.namaLayer] ?? l),
    [zona, gantiZona],
  );
  const zonaAktifId = zonaPilihan ?? daftarZona.filter((l) => l.defaultAktif).map((l) => l.id);
  const zonaAktif = daftarZona.filter((l) => zonaAktifId.includes(l.id));
  const zonaPengganti = Object.values(gantiZona)[0] ?? null;
  const zonaTerlaluJauh = zonaAktif.length > 0 && (batas?.zoom ?? 0) < ZOOM_MIN_WMS;

  function ubahZona(id: IdLayerWms) {
    setZonaPilihan(zonaAktifId.includes(id) ? zonaAktifId.filter((x) => x !== id) : [...zonaAktifId, id]);
  }

  const zonaGagal = useCallback(
    (namaLayer: string) => {
      const asli = daftarZona.find((l) => l.namaLayer === namaLayer);
      const pengganti = asli ? prakiraanBulanLalu(asli) : null;
      // Hanya mundur satu bulan, dan hanya untuk lapisan prakiraan.
      if (!asli || !pengganti || zonaPengganti) return;
      setGantiZona({ [namaLayer]: pengganti });
    },
    [daftarZona, zonaPengganti],
  );

  const klikPeta = useCallback(
    (t: Titik | null) => {
      setRute(null);
      // Klik peta memeriksa zona hanya bila ada lapisan zona menyala; selain itu klik sekadar menutup kartu.
      setInspeksi(t && zonaAktif.length > 0 ? t : null);
    },
    [zonaAktif.length],
  );

  function tutupInspeksi() {
    setInspeksi(null);
    setRute(null);
  }

  const semua = data.status === "berhasil" ? data.hasil.titik : null;

  const tampil = useMemo(
    () =>
      (semua ?? []).filter(
        (t) =>
          aktif[t.lapisan] &&
          (t.lapisan !== "gunung" || (t.level && levelAktif.includes(t.level.angka))) &&
          cocokCari(t, cari),
      ),
    [semua, aktif, levelAktif, cari],
  );

  const diTampilan = useMemo(
    () => tampil.filter((t) => dalamBatas(t, batas)).sort((a, b) => b.bobot - a.bobot || a.judul.localeCompare(b.judul)),
    [tampil, batas],
  );

  const dipilih = tampil.find((t) => t.id === terpilih) ?? null;

  function pilihDariDaftar(id: string) {
    setTerpilih(id);
    setTampilan("peta");
  }

  function ubahLevel(angka: number) {
    setLevelAktif((l) => (l.includes(angka) ? l.filter((x) => x !== angka) : [...l, angka]));
  }

  const muatan = data.status === "berhasil" ? data.hasil : null;
  const ketLapisan: Record<Lapisan, string> = {
    gunung: muatan ? `${muatan.gunungNaik} di atas normal` : "Memuat…",
    gempa: muatan ? `${muatan.jumlah.gempa} kajian terbaru` : "Memuat…",
    longsor: muatan ? `${muatan.jumlah.longsor} tanggapan terbaru` : "Memuat…",
  };

  const meta = muatan?.meta ?? null;
  const diperbarui = meta ? waktuLengkap(meta.diperbaruiSumber ?? meta.diambil) : null;

  const daftarBaris = (
    <ul className={css.daftar}>
      {diTampilan.map((t) => (
        <li key={t.id}>
          <button
            type="button"
            className={css.baris}
            aria-current={t.id === terpilih ? "true" : undefined}
            onClick={() => pilihDariDaftar(t.id)}
          >
            <span className={css.tanda} data-lapisan={t.lapisan} data-level={t.level?.angka} aria-hidden="true" />
            <span className={css.barisTeks}>
              <span className={css.barisJudul}>{t.judul}</span>
              <span className={css.barisSub}>{t.sub}</span>
            </span>
            <span className={css.barisRingkas}>{t.ringkas}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  const isiDaftar = (
    <>
      {data.status === "memuat" && <p className={css.ket}>Memuat data MAGMA…</p>}
      {data.status === "gagal" && (
        <div className={css.gagal} role="alert">
          <p>{data.galat.message}</p>
          <button type="button" className={css.tombolKedua} onClick={data.ulangi}>
            Coba lagi
          </button>
        </div>
      )}
      {semua && diTampilan.length === 0 && (
        <p className={css.ket}>Tidak ada penanda di bagian peta ini. Geser peta atau ubah lapisan dan pencarian.</p>
      )}
      {daftarBaris}
    </>
  );

  return (
    <div
      className={css.tata}
      data-tampilan={tampilan}
      data-panel={panelBuka ? "buka" : undefined}
      data-panel-lebar={panelLebarTutup ? "tutup" : "buka"}
      data-penuh
      data-tanpa-kaki
    >
      <button
        type="button"
        className={css.tirai}
        aria-hidden="true"
        tabIndex={-1}
        onClick={tutupPanelKembali}
      />
      <aside
        id="panel-lapisan"
        className={css.samping}
        aria-label="Lapisan dan daftar"
        onKeyDown={(e) => {
          if (e.key === "Escape" && panelBuka) tutupPanelKembali();
        }}
      >
        <button
          ref={tutupPanel}
          type="button"
          className={css.tutupSamping}
          onClick={tutupPanelKembali}
          aria-label="Tutup panel lapisan"
        >
          <X size={20} aria-hidden="true" />
        </button>
        <header className={css.kepala}>
          <JudulPerKata as="h1" saatMuat className={css.judul}>
            {"Peta Risiko"}
          </JudulPerKata>
          <p className={css.lead}>Semua bahaya geologi di Indonesia, dalam satu peta.</p>
        </header>

        <label className={css.cari}>
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Cari gunung, kota, atau provinsi</span>
          <input
            type="search"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari gunung, kota, atau provinsi"
            autoComplete="off"
          />
        </label>

        <section className={css.kelompok} aria-labelledby="judul-lapisan">
          <h2 id="judul-lapisan" className={css.alis}>
            Lapisan
          </h2>
          <ul className={css.lapisan}>
            {LAPISAN.map(({ kunci, label, Ikon }) => {
              const gagal = muatan?.gagal.includes(kunci);
              return (
                <li key={kunci}>
                  <Ikon size={20} aria-hidden="true" />
                  <span className={css.lapisanTeks}>
                    <span id={`lapisan-${kunci}`} className={css.lapisanNama}>
                      {label}
                    </span>
                    <span className={css.lapisanKet}>{gagal ? "Gagal dimuat" : ketLapisan[kunci]}</span>
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={aktif[kunci]}
                    aria-labelledby={`lapisan-${kunci}`}
                    className={css.sakelar}
                    onClick={() => setAktif((a) => ({ ...a, [kunci]: !a[kunci] }))}
                  >
                    <span aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={css.kelompok} aria-labelledby="judul-zona">
          <h2 id="judul-zona" className={css.alis}>
            Zona resmi PVMBG
          </h2>
          <p className={css.ketZona}>
            Peta zona resmi dari GeoServer PVMBG. Ketuk satu titik di peta untuk membaca zonanya.
          </p>
          <ul className={css.lapisan}>
            {daftarZona.map((l) => {
              const nyala = zonaAktifId.includes(l.id);
              return (
                <li key={l.id} className={css.barisZona}>
                  <Layers size={20} aria-hidden="true" />
                  <span className={css.lapisanTeks}>
                    <span id={`zona-${l.id}`} className={css.lapisanNama}>
                      {l.judul}
                    </span>
                    <span className={css.lapisanKet}>{l.ringkasan}</span>
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={nyala}
                    aria-labelledby={`zona-${l.id}`}
                    className={css.sakelar}
                    onClick={() => ubahZona(l.id)}
                  >
                    <span aria-hidden="true" />
                  </button>
                  {nyala && <Legenda key={l.namaLayer} l={l} />}
                </li>
              );
            })}
          </ul>
          {zonaPengganti && (
            <p className={css.ketZona}>
              Prakiraan bulan ini belum terbit di GeoServer PVMBG; yang tampil {zonaPengganti.judul}.
            </p>
          )}
        </section>

        <section className={css.kelompok} aria-labelledby="judul-hujan">
          <h2 id="judul-hujan" className={css.alis}>
            Cuaca BMKG
          </h2>
          <ul className={css.lapisan}>
            <li className={css.barisZona}>
              <CloudRain size={20} aria-hidden="true" />
              <span className={css.lapisanTeks}>
                <span id="lapisan-hujan" className={css.lapisanNama}>
                  Wilayah peringatan hujan lebat
                </span>
                <span className={css.lapisanKet}>
                  {!hujanNyala
                    ? "Poligon peringatan dini cuaca aktif dari BMKG. Tidak mengubah status gunung api."
                    : hujan.status === "memuat"
                      ? "Memuat peringatan BMKG…"
                      : hujan.status === "gagal"
                        ? "Gagal dimuat. Cek langsung di bmkg.go.id."
                        : `${dataHujan?.data.totalAktif ?? 0} peringatan aktif`}
                </span>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={hujanNyala}
                aria-labelledby="lapisan-hujan"
                className={css.sakelar}
                onClick={() => setHujanNyala((n) => !n)}
              >
                <span aria-hidden="true" />
              </button>
            </li>
          </ul>
        </section>

        <section className={css.kelompok} aria-labelledby="judul-level">
          <h2 id="judul-level" className={css.alis}>
            Level gunung api
          </h2>
          <div className={css.chipLevel}>
            {([4, 3, 2, 1] as const).map((angka) => (
              <button
                key={angka}
                type="button"
                className={css.chip}
                data-level={angka}
                aria-pressed={levelAktif.includes(angka)}
                onClick={() => ubahLevel(angka)}
              >
                <span className={css.romawi} aria-hidden="true">
                  {ROMAWI[angka]}
                </span>
                Level {ROMAWI[angka]} · {NAMA_LEVEL[angka]}
              </button>
            ))}
          </div>
        </section>

        <section className={css.kelompokDaftar} aria-labelledby="judul-daftar">
          <h2 id="judul-daftar" className={css.alisBaris}>
            <span>Di tampilan ini · {semua ? diTampilan.length : "…"}</span>
            <span>Urut: level</span>
          </h2>
          {isiDaftar}
        </section>

        <p className={css.catatanZona}>
          Ingin tahu zona di rumah Anda? Pakai <Link href="/cek-lokasi">Cek Lokasi</Link>, atau nyalakan lapisan zona
          lalu ketuk titiknya di peta.
        </p>
      </aside>

      <div className={css.kanvas}>
        <div className={css.wadahPeta}>
          <Peta
            titik={tampil}
            terpilih={terpilih}
            titikSaya={titikSaya}
            onPilih={setTerpilih}
            onBatas={setBatas}
            onPosisi={setPosisi}
            kendali={kendali}
            zona={zonaAktif}
            onZonaGagal={zonaGagal}
            onKlikPeta={klikPeta}
            inspeksi={inspeksi}
            rute={rute}
            hujan={dataHujan?.data ?? null}
            gaya={gayaPeta}
          />
          {zonaTerlaluJauh && (
            <p className={css.pesanZona} role="status">
              <ZoomIn size={16} aria-hidden="true" /> Perbesar untuk melihat zona
              <span className="sr-only">
                . Zona dimuat mulai tingkat kabupaten agar hemat permintaan ke server PVMBG.
              </span>
            </p>
          )}
          {inspeksi && !dipilih && <KartuZona key={`${inspeksi.lat},${inspeksi.lng}`} titik={inspeksi} onRute={setRute} onTutup={tutupInspeksi} />}
          {dipilih && <KartuTerpilih t={dipilih} posisi={posisi} diperbarui={diperbarui} onTutup={() => setTerpilih(null)} />}
        </div>

        <div className={css.daftarKanvas}>
          <p className={css.alisBaris}>
            <span>Di tampilan ini · {semua ? diTampilan.length : "…"}</span>
            <span>Urut: level</span>
          </p>
          {isiDaftar}
        </div>

        {/* HP: kotak cari mengambang ala aplikasi peta. Nilainya sama dengan kotak cari di panel. */}
        <div className={css.cariMengambang}>
          <label className={css.cariMengambangKolom}>
            <Search size={18} aria-hidden="true" />
            <span className="sr-only">Cari gunung, kota, atau provinsi</span>
            <input
              type="search"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Cari gunung, kota, provinsi"
              autoComplete="off"
            />
          </label>
          <button
            ref={tombolPanel}
            type="button"
            className={css.bukaSamping}
            onClick={bukaPanel}
            aria-expanded={panelBuka}
            aria-controls="panel-lapisan"
            aria-label="Lapisan peta"
            title="Lapisan"
          >
            <Layers size={20} aria-hidden="true" />
          </button>
        </div>

        <div className={css.pilihTampilan} role="group" aria-label="Tampilan">
          <button type="button" aria-pressed={tampilan === "peta"} onClick={() => setTampilan("peta")}>
            Peta
          </button>
          <button type="button" aria-pressed={tampilan === "daftar"} onClick={() => setTampilan("daftar")}>
            Daftar
          </button>
        </div>

        <div className={css.pilihDasar} role="group" aria-label="Gaya peta dasar">
          {DAFTAR_GAYA_PETA.map((g) => (
            <button
              key={g.id}
              type="button"
              aria-pressed={gayaPeta === g.id}
              title={g.keterangan}
              onClick={() => setGayaPeta(g.id)}
            >
              {g.label}
            </button>
          ))}
        </div>

        <div className={css.kontrol}>
          <button type="button" onClick={() => kendali.current?.zoomIn()} aria-label="Perbesar peta" title="Perbesar">
            <Plus size={20} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => kendali.current?.zoomOut()} aria-label="Perkecil peta" title="Perkecil">
            <Minus size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={gps.minta}
            disabled={gps.status.tahap === "meminta"}
            aria-label="Pusatkan peta ke lokasi saya"
            title="Lokasi saya"
          >
            <LocateFixed size={20} aria-hidden="true" />
          </button>
        </div>
        {gps.status.tahap === "gagal" && (
          <p className={css.pesanGps} role="alert">
            Lokasi Anda tidak bisa ditentukan. Izinkan akses lokasi di browser, atau geser peta sendiri.
          </p>
        )}

        <div className={css.bawah}>
          {/* Legenda bisa dilipat. Terbuka di layar lebar, terlipat di HP agar peta tidak tertutup. */}
          <details className={css.legenda} ref={bukaLegendaDiLayarLebar}>
            <summary className={css.legendaJudul}>
              <span className={css.alis}>Legenda</span>
              <ChevronUp size={16} aria-hidden="true" className={css.sumberPanah} />
            </summary>
            <ul>
              <li>
                <span className={css.tanda} data-lapisan="gunung" data-level="1" aria-hidden="true" />I Normal
              </li>
              <li>
                <span className={css.tanda} data-lapisan="gunung" data-level="2" aria-hidden="true" />
                II Waspada
              </li>
              <li>
                <span className={css.tanda} data-lapisan="gunung" data-level="3" aria-hidden="true" />
                III Siaga
              </li>
              <li>
                <span className={css.tanda} data-lapisan="gunung" data-level="4" aria-hidden="true" />
                IV Awas
              </li>
            </ul>
            <ul>
              <li>
                <span className={css.tanda} data-lapisan="gempa" aria-hidden="true" />
                Gempa (ukuran = magnitudo)
              </li>
              <li>
                <span className={css.tanda} data-lapisan="longsor" aria-hidden="true" />
                Tanggapan gerakan tanah
              </li>
            </ul>
          </details>
          {meta && (
            <details className={css.sumberLipat}>
              <summary>
                <Database size={16} aria-hidden="true" />
                <span className={css.sumberRingkas}>
                  PVMBG{diperbarui && ` · ${diperbarui.split(" · ").pop()}`} · bukan peringatan resmi
                </span>
                {meta.basi && <span className={css.chipGaris}>{LABEL_ARSIP}</span>}
                <ChevronUp size={16} aria-hidden="true" className={css.sumberPanah} />
              </summary>
              <div className={css.sumberIsi}>
              {dataHujan && (
                <p className={css.atribusiZona}>
                  {/* Ringkas agar tidak menutupi peta di HP; nama lengkap BMKG ada di popup tiap poligon. */}
                  Biru: peringatan cuaca. Sumber: BMKG
                  {jamDiperbarui(dataHujan.meta.diperbaruiSumber ?? dataHujan.meta.diambil)
                    ? ` · ${jamDiperbarui(dataHujan.meta.diperbaruiSumber ?? dataHujan.meta.diambil)}`
                    : ""}
                  {dataHujan.meta.basi ? " · Data lama" : ""}.
                </p>
              )}
              {zonaAktif.length > 0 && (
                <p className={css.atribusiZona}>
                  Lapisan zona: {zonaAktif.map((l) => l.judul).join(", ")}. Sumber: MAGMA Indonesia, PVMBG (GeoServer publik)
                  {zona.status === "berhasil" && zona.hasil.meta?.diperbaruiSumber
                    ? ` · diperbarui ${waktuLengkap(zona.hasil.meta.diperbaruiSumber)}`
                    : ""}
                  .
                </p>
              )}
              {gayaPeta === "topografi" && (
                <p className={css.atribusiZona}>
                  Peta dasar: OpenTopoMap (CC-BY-SA 3.0), data © kontributor OpenStreetMap &amp; SRTM.
                </p>
              )}
              {gayaPeta === "satelit" && (
                <p className={css.atribusiZona}>
                  Citra satelit: Sentinel-2 Cloudless oleh EOX (Copernicus Sentinel, CC BY 4.0); label © kontributor
                  OpenStreetMap.
                </p>
              )}
              <p className={css.atribusiZona}>
                Sumber: {meta.sumber}
                {diperbarui && ` · diperbarui ${diperbarui.replace(" · ", ", ")}`}. Lentera Bumi bukan kanal peringatan
                resmi PVMBG. <TautanMagma href={meta.tautanSumber} />
              </p>
              </div>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}

type PropsKartu = {
  t: TitikPeta;
  posisi: { x: number; y: number } | null;
  diperbarui: string | null;
  onTutup: () => void;
};

/** Kartu menempel di atas penanda terpilih, dengan ekor penunjuk; tanpa posisi, ia tampil di pojok. */
function KartuTerpilih({ t, posisi, diperbarui, onTutup }: PropsKartu) {
  return (
    <section
      className={css.kartu}
      data-menempel={posisi ? "" : undefined}
      style={posisi ? { left: posisi.x, top: posisi.y } : undefined}
      aria-labelledby="judul-terpilih"
      aria-live="polite"
    >
      <div className={css.kartuAtas}>
        {t.level ? (
          <LabelLevel level={t.level} />
        ) : (
          <span className={css.alis}>{t.lapisan === "gempa" ? `Gempa bumi · ${t.ringkas}` : "Gerakan tanah"}</span>
        )}
        <button type="button" className={css.tutup} onClick={onTutup} aria-label="Tutup">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <h2 id="judul-terpilih" className={css.kartuJudul}>
        {t.judul}
      </h2>
      <p className={css.kartuSub}>{t.sub}</p>
      {t.lapisan === "longsor" && <MeterKerentanan teks={t.kerentanan ?? null} />}
      {diperbarui && <p className={css.alis}>Diperbarui {diperbarui}</p>}
      {t.href && (
        <Link href={t.href} className={css.tombolUtama}>
          {t.lapisan === "gunung" ? `Lihat detail ${t.judul}` : "Lihat detail"}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      )}
    </section>
  );
}

/** Membuka legenda sekali saat pertama tampil, hanya di layar lebar (>= 600px). */
function bukaLegendaDiLayarLebar(el: HTMLDetailsElement | null) {
  if (el && !el.dataset.siap) {
    el.dataset.siap = "1";
    el.open = window.matchMedia("(min-width: 600px)").matches;
  }
}

/** Gambar legenda resmi (GetLegendGraphic lewat proxy backend). Bila belum tersedia, disembunyikan. */
function Legenda({ l }: { l: InfoLayerWms }) {
  const [gagal, setGagal] = useState(false);
  if (gagal) return null;
  return (
    // Legenda berupa PNG dari GeoServer dengan ukuran tak tentu; next/image tidak membantu di sini.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={css.gambarLegenda}
      src={l.legendaUrl}
      alt={`Legenda ${l.judul}`}
      loading="lazy"
      onError={() => setGagal(true)}
    />
  );
}
