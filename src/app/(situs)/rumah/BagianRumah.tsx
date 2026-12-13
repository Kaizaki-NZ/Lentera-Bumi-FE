"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Check,
  BellOff,
  ChevronRight,
  CloudRain,
  ExternalLink,
  Globe,
  MessageCircle,
  Phone,
  Play,
  Square,
  Timer,
} from "lucide-react";
import type { KontakLembaga, MetaBmkg, PeringatanCuaca } from "@/kontrak";
import { api, MODE_TIRUAN } from "@/klien/api";
import {
  bacaSemuaLangganan,
  berhenti,
  dengarPushMasuk,
  MAKS_LANGGANAN,
  ujiNotifikasiLokal,
  type LanggananTersimpan,
} from "@/klien/push";
import type { Rumah } from "@/klien/rumah";
import { sekali } from "@/klien/sekali";
import { uraiJson, useSimpanan } from "@/klien/simpanan";
import { useData } from "@/klien/useData";
import { IkonLongsor } from "@/komponen/IkonLongsor";
import { LABEL_ARSIP } from "@/komponen/Atribusi";
import css from "./rumah.module.css";

const formatTanggal = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" });
const formatJam = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZoneName: "short",
});
function waktuBaca(iso: string | null) {
  if (!iso) return null;
  const t = new Date(iso);
  return Number.isNaN(t.getTime()) ? null : formatJam.format(t);
}

/* ───────────── Kontak darurat (backend v0.4.1) ───────────── */

/** Berbagi satu permintaan kontak darurat antar komponen Rumah (KontakDarurat, TombolBpbdDarurat, Bacakan). */
export function useKontakDarurat(rumah: Rumah) {
  const kunci = `kontak:${rumah.kabupaten}:${rumah.provinsi ?? ""}`;
  return useData(
    async () => (await sekali(kunci, () => api.darurat.kontak({ kabupaten: rumah.kabupaten, provinsi: rumah.provinsi }))).data,
    kunci,
  );
}

/**
 * Nomor BPBD kabupaten dan provinsi dari direktori backend, plus nomor nasional. Bila endpoint gagal
 * (offline atau backend lama), tetap tampil nomor nasional supaya tombol telepon tidak hilang.
 */
export function KontakDarurat({ rumah, gelap }: { rumah: Rumah; gelap?: boolean }) {
  const data = useKontakDarurat(rumah);
  const hasil = data.status === "berhasil" ? data.hasil : null;
  const bpbd = [hasil?.bpbdKabupaten, hasil?.bpbdProvinsi].filter((k): k is KontakLembaga => Boolean(k));

  return (
    <section className={css.bagian} data-gelap={gelap || undefined} aria-labelledby="judul-hubungi">
      <h2 id="judul-hubungi" className={css.bagianJudul}>
        Hubungi
      </h2>
      {data.status === "memuat" && <p className={css.ket}>Mencari nomor BPBD untuk {rumah.kabupaten}…</p>}
      {hasil && bpbd.length === 0 && (
        <p className={css.ket}>Nomor BPBD {rumah.kabupaten} belum ada di direktori kami. Pakai nomor nasional di bawah.</p>
      )}
      <ul className={css.daftarKartu}>
        {bpbd.map((k) => (
          <BarisKontak key={k.nama} k={k} />
        ))}
        {(hasil?.daruratNasional ?? NASIONAL_CADANGAN).map((k) => (
          <BarisKontak key={k.nama} k={k} />
        ))}
      </ul>
      {hasil && <p className={css.ket}>Sumber nomor: {hasil.sumberDirektori}.</p>}
    </section>
  );
}

/** Dipakai hanya bila /api/darurat/kontak tidak bisa dibuka. Nomor nasional yang sama dengan Panduan Siaga. */
const NASIONAL_CADANGAN: KontakLembaga[] = [
  { nama: "Panggilan Darurat Nasional", ket: "Bebas pulsa" },
  { nama: "Call Center BNPB", ket: "Badan Nasional Penanggulangan Bencana" },
  { nama: "Basarnas (SAR)", ket: "Pencarian dan pertolongan" },
  { nama: "Ambulans", ket: "Layanan medis darurat" },
].map((n, i) => {
  const nomor = ["112", "117", "115", "119"][i];
  return {
    nama: n.nama,
    tingkat: "nasional" as const,
    telepon: nomor,
    teleponTel: nomor,
    whatsapp: null,
    whatsappWa: null,
    situsResmi: null,
    catatan: n.ket,
  };
});

function BarisKontak({ k }: { k: KontakLembaga }) {
  return (
    <li className={css.kontak}>
      <div className={css.barisIsi}>
        <p className={css.barisJudul}>{k.nama}</p>
        <p className={css.ket}>
          {k.telepon ?? "Telepon belum tercatat"} · {k.catatan}
        </p>
      </div>
      <div className={css.kontakAksi}>
        {k.teleponTel && (
          <a className={css.tombolIkon} href={`tel:${k.teleponTel}`}>
            <Phone size={18} aria-hidden="true" />
            <span className="sr-only">Telepon {k.nama}</span>
          </a>
        )}
        {k.whatsappWa && (
          <a
            className={css.tombolIkon}
            href={`https://wa.me/${k.whatsappWa}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={18} aria-hidden="true" />
            <span className="sr-only">WhatsApp {k.nama} (membuka tab baru)</span>
          </a>
        )}
        {k.situsResmi && k.tingkat !== "nasional" && (
          <a className={css.tombolIkon} href={k.situsResmi} target="_blank" rel="noopener noreferrer">
            <Globe size={18} aria-hidden="true" />
            <span className="sr-only">Situs resmi {k.nama} (membuka tab baru)</span>
          </a>
        )}
      </div>
    </li>
  );
}

/** Satu tombol besar "Telepon BPBD" untuk layar Darurat; tidak tampil bila nomor kabupaten belum ada. */
export function TombolBpbdDarurat({ rumah, className }: { rumah: Rumah; className: string }) {
  const data = useKontakDarurat(rumah);
  const k = data.status === "berhasil" ? (data.hasil.bpbdKabupaten ?? data.hasil.bpbdProvinsi) : null;
  if (!k?.teleponTel) return null;
  return (
    <a className={className} href={`tel:${k.teleponTel}`}>
      <span className={css.tombolDaruratIkon}>
        <Phone size={24} aria-hidden="true" />
      </span>
      <span className={css.tombolDaruratTeks}>
        <span className={css.tombolDaruratJudul}>Telepon {k.nama}</span>
        <span>{k.telepon}</span>
      </span>
      <ChevronRight size={20} aria-hidden="true" />
    </a>
  );
}

/* ───────────── Daftar periksa minggu ini (mode Periksa, Figma R20) ───────────── */

/**
 * Langkah kesiapan saat Level II (Waspada), diringkas dari buku saku BNPB "Tanggap Tangkas Tangguh" dan
 * arti level PVMBG ("tingkatkan kesiapsiagaan"). Centang hanya di HP ini dan kosong lagi tiap minggu.
 */
const PERIKSA = [
  "Baca rekomendasi PVMBG terbaru untuk gunung ini",
  "Semua anggota keluarga tahu titik kumpul",
  "Tas siaga lengkap dan mudah diambil",
  "Nomor BPBD kabupaten tersimpan di HP",
  "Masker dan kacamata untuk abu tersedia",
  "Sepakati siapa menjemput anak, lansia, dan difabel",
  "Kendaraan berbahan bakar dan HP terisi daya",
] as const;

const KUNCI_PERIKSA = "lentera:periksa-mingguan";

/** "2026-W50": minggu ISO, supaya centang kosong lagi tiap Senin. */
function mingguIni(t = new Date()) {
  const d = new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()));
  const hari = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - hari);
  const awal = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const ke = Math.ceil(((d.getTime() - awal.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(ke).padStart(2, "0")}`;
}

type CatatanPeriksa = { minggu: string; centang: string[] };
const adalahCatatanPeriksa = (v: unknown): v is CatatanPeriksa =>
  typeof v === "object" && v !== null && "minggu" in v && "centang" in v && Array.isArray((v as CatatanPeriksa).centang);

export function DaftarPeriksa() {
  const [mentah, tulis] = useSimpanan(KUNCI_PERIKSA);
  const minggu = mingguIni();
  const catatan = uraiJson(mentah, adalahCatatanPeriksa, { minggu, centang: [] });
  const centang = catatan.minggu === minggu ? catatan.centang.filter((c) => (PERIKSA as readonly string[]).includes(c)) : [];

  const ubah = (butir: string, ya: boolean) => {
    const baru = ya ? [...new Set([...centang, butir])] : centang.filter((c) => c !== butir);
    tulis(JSON.stringify({ minggu, centang: baru }));
  };

  return (
    <section className={css.bagian} aria-labelledby="judul-periksa">
      <div className={css.bagianKepala}>
        <h2 id="judul-periksa" className={css.bagianJudul}>
          Daftar periksa minggu ini
        </h2>
        <p className={css.ket} aria-live="polite">
          {centang.length} dari {PERIKSA.length}
        </p>
      </div>
      <ul className={css.daftarKartu}>
        {PERIKSA.map((butir) => (
          <li key={butir} className={css.baris}>
            <label className={css.barisLabel}>
              <input
                type="checkbox"
                className={css.kotakAsli}
                checked={centang.includes(butir)}
                onChange={(e) => ubah(butir, e.target.checked)}
              />
              <span className={css.kotak} aria-hidden="true">
                <Check size={14} strokeWidth={3} />
              </span>
              <span className={css.barisIsi}>{butir}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className={css.ket}>Centang hanya tersimpan di HP ini dan kosong lagi setiap Senin.</p>
    </section>
  );
}

/* ───────────── Kabar di sekitar rumah (PVMBG × BMKG) ───────────── */

/**
 * Kabar yang tidak mengubah mode: tanggapan gerakan tanah PVMBG di kabupaten rumah, lalu peringatan dini
 * cuaca dan gempa terkini dari BMKG. Tiap sumber punya kartu dan atribusinya sendiri.
 */
export function KabarSekitar({ rumah }: { rumah: Rumah }) {
  return (
    <section className={css.bagian} aria-labelledby="judul-kabar">
      <h2 id="judul-kabar" className={css.bagianJudul}>
        Kabar di sekitar rumah
      </h2>
      <p className={css.ket}>Kabar ini tidak mengubah mode. Mode hanya mengikuti level gunung api dari PVMBG.</p>
      <KabarGerakanTanah rumah={rumah} />
      <KabarCuacaBmkg rumah={rumah} />
      <KabarGempaBmkg />
    </section>
  );
}

function KabarGerakanTanah({ rumah }: { rumah: Rumah }) {
  const data = useData(
    async () => await api.gerakanTanah.daftar({ kabupaten: rumah.kabupaten }),
    `gt:${rumah.kabupaten}`,
  );
  if (data.status === "memuat") return <p className={css.ket}>Memuat tanggapan gerakan tanah…</p>;
  if (data.status === "gagal") return null;
  const { data: isi, meta } = data.hasil;
  const terbaru = isi.item[0];
  return (
    <div className={css.kartuKabar}>
      <p className={css.kabarAlis}>
        <IkonLongsor size={16} aria-hidden="true" /> Gerakan tanah · PVMBG
      </p>
      {terbaru ? (
        <Link href={`/gerakan-tanah/${encodeURIComponent(terbaru.id)}`} className={css.kabarTautan}>
          <span className={css.barisJudul}>{terbaru.judul}</span>
          <span className={css.ket}>{waktuBaca(terbaru.waktu.iso) ?? `${terbaru.waktu.lokal} ${terbaru.waktu.zona}`}</span>
        </Link>
      ) : (
        <p className={css.kartuTeks}>Belum ada tanggapan gerakan tanah PVMBG untuk {rumah.kabupaten} di daftar terbaru.</p>
      )}
      <p className={css.kabarSumber}>
        {MODE_TIRUAN && <span className={css.chipKecil}>Data tiruan</span>}
        {meta.basi && <span className={css.chipKecil}>{LABEL_ARSIP}</span>}
        Sumber: {meta.sumber}
        {(waktuBaca(meta.diperbaruiSumber) ?? waktuBaca(meta.diambil)) && (
          <> · diperbarui {waktuBaca(meta.diperbaruiSumber) ?? waktuBaca(meta.diambil)}</>
        )}
        . Bukan kanal peringatan resmi PVMBG.
      </p>
    </div>
  );
}

const TINGKAT_CAP: Record<string, string> = {
  Extreme: "Ekstrem",
  Severe: "Berat",
  Moderate: "Sedang",
  Minor: "Ringan",
  Unknown: "Tidak disebut",
};

/** Nama inti kabupaten tanpa "Kabupaten"/"Kab."/"Kota", huruf kecil. */
function intiWilayah(nama: string) {
  return nama
    .toLowerCase()
    .replace(/\b(kabupaten|kab\.?|kota)\s+/g, "")
    .trim();
}

/**
 * Backend juga mengirim peringatan yang `<areaDesc>`-nya hanya nama provinsi (BE v0.5.0).
 * Bila nama kabupaten rumah tidak muncul di wilayah maupun deskripsi, kartu memberi tahu bahwa
 * peringatan itu berlaku tingkat provinsi, supaya tidak terbaca khusus untuk rumah.
 */
function menyebutKabupaten(p: PeringatanCuaca, kabupaten: string) {
  const inti = intiWilayah(kabupaten);
  if (!inti) return false;
  return p.wilayah.some((w) => intiWilayah(w).includes(inti)) || p.deskripsi.toLowerCase().includes(inti);
}

function KabarCuacaBmkg({ rumah }: { rumah: Rumah }) {
  const data = useData(
    async () => await api.bmkg.peringatanCuaca({ kabupaten: rumah.kabupaten, provinsi: rumah.provinsi }),
    `cuaca:${rumah.kabupaten}`,
  );
  if (data.status === "memuat") return <p className={css.ket}>Memuat peringatan cuaca BMKG…</p>;
  if (data.status === "gagal") return <CadanganBmkg teks="Peringatan dini cuaca" />;
  const { data: isi, meta } = data.hasil;
  return (
    <div className={css.kartuKabar} data-bmkg>
      <p className={css.kabarAlis}>
        <CloudRain size={16} aria-hidden="true" /> Peringatan dini cuaca · BMKG
      </p>
      {isi.peringatan.length === 0 ? (
        <p className={css.kartuTeks}>
          Tidak ada peringatan dini cuaca BMKG yang aktif untuk {rumah.kabupaten}
          {rumah.provinsi ? ` atau ${rumah.provinsi}` : ""} saat ini.
        </p>
      ) : (
        isi.peringatan.map((p) => (
          <div key={p.id} className={css.kabarIsi}>
            <p className={css.barisJudul}>{p.judul}</p>
            <p className={css.ket}>
              {p.kejadian} · tingkat BMKG: {TINGKAT_CAP[p.tingkat]}
              {p.berlakuSampai && waktuBaca(p.berlakuSampai) && <> · berlaku sampai {waktuBaca(p.berlakuSampai)}</>}
            </p>
            <p className={css.ket}>Wilayah menurut BMKG: {p.wilayah.join(", ") || "tidak disebut"}</p>
            {!menyebutKabupaten(p, rumah.kabupaten) && (
              <p className={css.ket}>
                Peringatan ini untuk tingkat provinsi. Baca rinciannya untuk melihat apakah kecamatan Anda disebut.
              </p>
            )}
            <p className={css.kartuTeks}>{p.deskripsi}</p>
            {p.tautan && <TautanBmkg href={p.tautan} teks="Baca di BMKG" />}
          </div>
        ))
      )}
      <SumberBmkg meta={meta} />
    </div>
  );
}

function KabarGempaBmkg() {
  const data = useData(async () => await api.bmkg.gempaTerkini(), "gempa-bmkg");
  if (data.status === "memuat") return null;
  if (data.status === "gagal") return <CadanganBmkg teks="Info gempa dan tsunami" />;
  const { data: g, meta } = data.hasil;
  return (
    <div className={css.kartuKabar} data-bmkg>
      <p className={css.kabarAlis}>Gempa terkini · BMKG</p>
      <p className={css.barisJudul}>
        M {g.magnitudo.toLocaleString("id-ID")} · kedalaman {g.kedalamanKm} km
      </p>
      <p className={css.ket}>
        {waktuBaca(g.waktu)} · {g.wilayah}
      </p>
      <p className={css.kartuTeks}>{g.potensi}</p>
      {g.dirasakan && <p className={css.ket}>Dirasakan: {g.dirasakan}</p>}
      <TautanBmkg href={g.tautan ?? "https://www.bmkg.go.id/gempabumi-terkini"} teks="Info gempa dan tsunami di BMKG" />
      <SumberBmkg meta={meta} />
    </div>
  );
}

/** Tautan keluar hanya ke domain bmkg.go.id; alamat lain dari API diabaikan. */
function TautanBmkg({ href, teks }: { href: string; teks: string }) {
  let aman: string | null = null;
  try {
    const u = new URL(href);
    aman = u.protocol === "https:" && (u.hostname === "bmkg.go.id" || u.hostname.endsWith(".bmkg.go.id")) ? u.href : null;
  } catch {
    aman = null;
  }
  if (!aman) return null;
  return (
    <a className={css.tautanKecil} href={aman} target="_blank" rel="noopener noreferrer">
      {teks} <ExternalLink size={14} aria-hidden="true" />
      <span className="sr-only">(membuka tab baru)</span>
    </a>
  );
}

function SumberBmkg({ meta }: { meta: MetaBmkg }) {
  const w = waktuBaca(meta.diperbaruiSumber) ?? waktuBaca(meta.diambil);
  return (
    <p className={css.kabarSumber}>
      {MODE_TIRUAN && <span className={css.chipKecil}>Data tiruan</span>}
      {meta.basi && <span className={css.chipKecil}>Data lama</span>}
      {/* Ketentuan data terbuka BMKG: sumber disebut jelas dan terpisah dari PVMBG. */}
      Sumber: {meta.sumber} (Badan Meteorologi, Klimatologi, dan Geofisika)
      {w && <> · diperbarui {w}</>}. Bukan kanal peringatan resmi.
    </p>
  );
}

/** Bila endpoint BMKG belum tersedia atau offline: arahkan ke situs BMKG, tanpa menebak isinya. */
function CadanganBmkg({ teks }: { teks: string }) {
  return (
    <div className={css.kartuKabar} data-bmkg>
      <p className={css.kabarAlis}>{teks} · BMKG</p>
      <p className={css.kartuTeks}>
        Belum bisa dimuat di sini. Buka langsung di situs BMKG (Badan Meteorologi, Klimatologi, dan Geofisika).
      </p>
      <TautanBmkg href="https://www.bmkg.go.id/" teks="Buka bmkg.go.id" />
    </div>
  );
}

/* ───────────── Latihan evakuasi keluarga (mode Bersiap, Figma R11–R12) ───────────── */

const KUNCI_LATIHAN = "lentera:latihan";
type CatatanLatihan = { tanggal: string; detik: number };
const adalahRiwayat = (v: unknown): v is CatatanLatihan[] =>
  Array.isArray(v) && v.every((x) => typeof x?.tanggal === "string" && typeof x?.detik === "number");

function durasi(detik: number) {
  const m = Math.floor(detik / 60);
  const s = detik % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * Latihan berwaktu dari rumah ke titik kumpul. Hanya pengukur waktu: posisi tidak dilacak, dan catatan
 * (tanggal dan durasi) hanya disimpan di HP ini. Dianjurkan minimal sekali setahun.
 */
export function LatihanEvakuasi({ rumah }: { rumah: Rumah }) {
  const [mentah, tulis] = useSimpanan(KUNCI_LATIHAN);
  const riwayat = useMemo(() => uraiJson(mentah, adalahRiwayat, []), [mentah]);
  const [mulai, setMulai] = useState<number | null>(null);
  const [sekarang, setSekarang] = useState(0);
  const [selesai, setSelesai] = useState<CatatanLatihan | null>(null);

  useEffect(() => {
    if (mulai === null) return;
    const id = window.setInterval(() => setSekarang(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [mulai]);

  const terakhir = riwayat[0] ?? null;
  const detikBerjalan = mulai === null ? 0 : Math.max(0, Math.round((sekarang - mulai) / 1000));
  const tujuan = rumah.titikKumpul?.nama ?? "titik kumpul keluarga";

  const tekanMulai = () => {
    const t = Date.now();
    setSelesai(null);
    setSekarang(t);
    setMulai(t);
  };
  const tekanSelesai = () => {
    if (mulai === null) return;
    const catatan = { tanggal: new Date().toISOString(), detik: Math.max(1, Math.round((Date.now() - mulai) / 1000)) };
    tulis(JSON.stringify([catatan, ...riwayat].slice(0, 5)));
    setSelesai(catatan);
    setMulai(null);
  };

  return (
    <section className={css.bagian} aria-labelledby="judul-latihan">
      <div className={css.bagianKepala}>
        <h2 id="judul-latihan" className={css.bagianJudul}>
          Latihan evakuasi keluarga
        </h2>
        {terakhir && <p className={css.ket}>Terakhir {formatTanggal.format(new Date(terakhir.tanggal))}</p>}
      </div>
      <div className={css.kartu}>
        {mulai !== null ? (
          <>
            <p className={css.ket}>Berjalan ke {tujuan}. Tekan selesai saat seluruh keluarga tiba.</p>
            <p className={css.pengukur} role="timer" aria-live="off">
              {durasi(detikBerjalan)}
            </p>
            <button type="button" className={css.tombolUtama} onClick={tekanSelesai}>
              <Square size={18} aria-hidden="true" /> Selesai, semua sudah tiba
            </button>
          </>
        ) : selesai ? (
          <>
            <p className={css.barisJudul}>Latihan selesai dalam {durasi(selesai.detik)}</p>
            {riwayat[1] && (
              <p className={css.ket}>
                Latihan sebelumnya {durasi(riwayat[1].detik)} ({formatTanggal.format(new Date(riwayat[1].tanggal))}).
              </p>
            )}
            <p className={css.kartuTeks}>
              Bicarakan bersama: siapa membawa tas, siapa menjemput anak atau lansia, dan jalan mana yang dipakai bila
              jalan utama tertutup.
            </p>
            <button type="button" className={css.tombolKedua} onClick={() => setSelesai(null)}>
              Tutup
            </button>
          </>
        ) : (
          <>
            <p className={css.kartuTeks}>
              Berjalan bersama keluarga dari rumah ke {tujuan}, lalu catat waktunya. Lakukan minimal sekali setahun.
            </p>
            <p className={css.ket}>
              Hanya pengukur waktu. Posisi Anda tidak dilacak; catatan waktu tersimpan di HP ini saja.
            </p>
            <button type="button" className={css.tombolUtama} onClick={tekanMulai}>
              <Play size={18} aria-hidden="true" /> Mulai latihan
            </button>
          </>
        )}
      </div>
      <p className={css.ket}>
        <Timer size={14} aria-hidden="true" /> Latihan, bukan keadaan darurat. Saat status sebenarnya naik, ikuti
        arahan petugas.
      </p>
    </section>
  );
}

/* ───────────── Status notifikasi ───────────── */

export function StatusNotifikasi({ onUbah, beberapaRumah }: { onUbah: () => void; beberapaRumah?: boolean }) {
  // Dibaca setelah hidrasi: komponen ini hanya tampil di klien setelah rumah dimuat.
  const [daftar, setDaftar] = useState<LanggananTersimpan[]>(bacaSemuaLangganan);
  const [memprosesId, setMemprosesId] = useState<string | null>(null);
  const [menguji, setMenguji] = useState(false);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => dengarPushMasuk(), []);

  const matikan = async (item: LanggananTersimpan) => {
    if (!window.confirm(`Matikan notifikasi untuk ${item.wilayah}?`)) return;
    setMemprosesId(item.id);
    setInfo(null);
    try {
      await berhenti(item.id);
      setDaftar(bacaSemuaLangganan());
    } catch {
      setInfo("Notifikasi belum bisa dimatikan. Periksa koneksi lalu coba lagi.");
    } finally {
      setMemprosesId(null);
    }
  };

  const uji = async () => {
    setMenguji(true);
    setInfo(null);
    try {
      await ujiNotifikasiLokal(daftar[0]?.wilayah);
      setInfo("Notifikasi uji dikirim ke perangkat ini.");
    } catch (e) {
      setInfo(e instanceof Error ? e.message : "Gagal menampilkan notifikasi uji.");
    } finally {
      setMenguji(false);
    }
  };

  return (
    <div className={css.baris}>
      {daftar.length > 0 ? <Bell size={18} aria-hidden="true" /> : <BellOff size={18} aria-hidden="true" />}
      <div className={css.barisIsi} aria-live="polite">
        <p>
          {daftar.length === 0
            ? "Notifikasi belum aktif."
            : daftar.length === 1
              ? `Notifikasi aktif untuk ${daftar[0].wilayah}.`
              : `Notifikasi aktif (${daftar.length}/${MAKS_LANGGANAN} rumah): ${daftar.map((x) => x.wilayah).join(", ")}.`}
          {beberapaRumah && daftar.length < MAKS_LANGGANAN && (
            <span className={css.ket}> Mendukung hingga {MAKS_LANGGANAN} rumah per perangkat.</span>
          )}
          {info && <span className={css.ket}> {info}</span>}
        </p>
        {daftar.length > 1 && (
          <p className={css.ket}>
            {daftar.map((item, idx) => (
              <span key={item.id}>
                {idx > 0 ? " · " : ""}
                <button
                  type="button"
                  className={css.tautanUbah}
                  onClick={() => matikan(item)}
                  disabled={memprosesId === item.id}
                >
                  {memprosesId === item.id ? `Mematikan ${item.wilayah}…` : `Matikan ${item.wilayah}`}
                </button>
              </span>
            ))}
          </p>
        )}
      </div>
      {daftar.length > 0 && (
        <button type="button" className={css.tautanUbah} onClick={uji} disabled={menguji}>
          {menguji ? "Menguji…" : "Uji"}
          <span className="sr-only"> notifikasi di perangkat ini</span>
        </button>
      )}
      {daftar.length === 1 && (
        <button
          type="button"
          className={css.tautanUbah}
          onClick={() => matikan(daftar[0])}
          disabled={memprosesId === daftar[0].id}
        >
          {memprosesId === daftar[0].id ? "Mematikan…" : "Matikan"}
          <span className="sr-only"> notifikasi</span>
        </button>
      )}
      {daftar.length < MAKS_LANGGANAN && (
        <button type="button" className={css.tautanUbah} onClick={onUbah}>
          {daftar.length === 0 ? "Nyalakan" : "Tambah"}
          <span className="sr-only"> notifikasi lewat pengaturan rumah</span>
        </button>
      )}
    </div>
  );
}
