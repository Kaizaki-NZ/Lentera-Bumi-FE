"use client";

import dynamic from "next/dynamic";
import { useId, useState, type ReactNode } from "react";
import { ChevronDown, Landmark, LocateFixed, Loader2, Map as IkonPeta, ShieldCheck } from "lucide-react";
import type { Titik, Wilayah } from "@/kontrak";
import { api } from "@/klien/api";
import { hurufJudul } from "@/klien/format";
import { useData } from "@/klien/useData";
import { useGps } from "@/klien/useGps";
import { KepalaPemilih } from "./KepalaPemilih";
import css from "./cek-lokasi.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";

// Leaflet hanya dimuat saat warga membuka peta.
const PilihTitikPeta = dynamic(() => import("./PilihTitikPeta").then((m) => m.PilihTitikPeta), {
  ssr: false,
  loading: () => <div className={css.wadahPeta} aria-busy="true" />,
});

type Props = {
  onTitik: (t: Titik) => void;
  onTitikPeta: (t: Titik) => void;
  onKecamatan: (id: string) => void;
  awalPeta?: boolean;
  /** Pengganti judul Cek Lokasi, mis. untuk aktivasi Siaga Rumah. */
  kepala?: ReactNode;
  /**
   * Tampilan ringkas (halaman Cek Lokasi): tiga pilihan berikon dengan satu baris keterangan; peta dan kolom
   * kecamatan baru terbuka bila dipilih. Tanpa prop ini tampilan panel lengkap tetap dipakai (aktivasi Siaga Rumah).
   */
  padat?: boolean;
};

export function PemilihLokasi(props: Props) {
  return props.padat ? <PemilihPadat {...props} /> : <PemilihPanel {...props} />;
}

/* ───────────── Tampilan ringkas: tiga pilihan, sekali lihat ───────────── */

type Buka = "peta" | "kecamatan" | null;

function PemilihPadat({ onTitik, onTitikPeta, onKecamatan, awalPeta = false, kepala }: Props) {
  const gps = useGps(onTitik);
  const [buka, setBuka] = useState<Buka>(awalPeta ? "peta" : null);
  const meminta = gps.status.tahap === "meminta";
  const idPeta = useId();
  const idKec = useId();
  const alih = (b: Exclude<Buka, null>) => setBuka((x) => (x === b ? null : b));

  return (
    <div className={css.pemilih}>
      {kepala ?? <KepalaPemilih />}

      <div className={css.pilihan}>
        {/* Utama: GPS. Satu ketukan langsung ke hasil. */}
        <button
          type="button"
          className={css.opsi}
          data-utama
          onClick={gps.minta}
          disabled={meminta}
          aria-describedby="status-gps"
        >
          <span className={css.opsiIkon} aria-hidden="true">
            {meminta ? <Loader2 size={24} className={css.putar} /> : <LocateFixed size={24} />}
          </span>
          <span className={css.opsiTeks}>
            <span className={css.opsiJudul}>{meminta ? "Menentukan lokasi…" : "Lokasi saya sekarang"}</span>
            <span className={css.opsiKet}>Pakai GPS · paling tepat</span>
          </span>
        </button>
        <p id="status-gps" className={css.statusGps} role="status">
          {gps.status.tahap === "gagal" ? gps.status.pesan : ""}
        </p>

        <button
          type="button"
          className={css.opsi}
          aria-expanded={buka === "peta"}
          aria-controls={idPeta}
          onClick={() => alih("peta")}
        >
          <span className={css.opsiIkon} aria-hidden="true">
            <IkonPeta size={24} />
          </span>
          <span className={css.opsiTeks}>
            <span className={css.opsiJudul}>Pilih di peta</span>
            <span className={css.opsiKet}>Untuk rumah keluarga atau tempat lain</span>
          </span>
          <ChevronDown size={20} className={css.opsiPanah} aria-hidden="true" />
        </button>
        <div id={idPeta} className={css.opsiIsi} hidden={buka !== "peta"}>
          {buka === "peta" && <PilihTitikPeta onTitik={onTitikPeta} />}
        </div>

        <button
          type="button"
          className={css.opsi}
          aria-expanded={buka === "kecamatan"}
          aria-controls={idKec}
          onClick={() => alih("kecamatan")}
        >
          <span className={css.opsiIkon} aria-hidden="true">
            <Landmark size={24} />
          </span>
          <span className={css.opsiTeks}>
            <span className={css.opsiJudul}>Pilih kecamatan</span>
            <span className={css.opsiKet}>Ringkasan tingkat kabupaten</span>
          </span>
          <ChevronDown size={20} className={css.opsiPanah} aria-hidden="true" />
        </button>
        <div id={idKec} className={css.opsiIsi} hidden={buka !== "kecamatan"}>
          {buka === "kecamatan" && <FormKecamatan onKecamatan={onKecamatan} />}
        </div>
      </div>

      <p className={css.privasiPendek}>
        <ShieldCheck size={16} aria-hidden="true" />
        Lokasi hanya dipakai untuk mencocokkan zona, tidak disimpan.
      </p>
    </div>
  );
}

function FormKecamatan({ onKecamatan }: { onKecamatan: (id: string) => void }) {
  const [provinsi, setProvinsi] = useState("");
  const [kabupaten, setKabupaten] = useState("");
  const [kecamatan, setKecamatan] = useState("");
  return (
    <form
      className={css.formKecamatan}
      onSubmit={(e) => {
        e.preventDefault();
        if (kecamatan) onKecamatan(kecamatan);
      }}
    >
      <div className={css.kolomWilayah}>
        <PilihWilayah
          label="Provinsi"
          kunci="provinsi"
          muat={api.wilayah.provinsi}
          nilai={provinsi}
          onUbah={(v) => {
            setProvinsi(v);
            setKabupaten("");
            setKecamatan("");
          }}
        />
        <PilihWilayah
          label="Kabupaten/kota"
          kunci={provinsi ? `kabupaten:${provinsi}` : null}
          muat={() => api.wilayah.kabupaten(provinsi)}
          nilai={kabupaten}
          onUbah={(v) => {
            setKabupaten(v);
            setKecamatan("");
          }}
        />
        <PilihWilayah
          label="Kecamatan"
          kunci={kabupaten ? `kecamatan:${kabupaten}` : null}
          muat={() => api.wilayah.kecamatan(kabupaten)}
          nilai={kecamatan}
          onUbah={setKecamatan}
        />
      </div>
      <button type="submit" className={css.tombolUtama} disabled={!kecamatan}>
        Lihat ringkasan
      </button>
    </form>
  );
}

/* ───────────── Tampilan panel lengkap (aktivasi Siaga Rumah) ───────────── */

function PemilihPanel({ onTitik, onTitikPeta, onKecamatan, awalPeta = false, kepala }: Props) {
  const gps = useGps(onTitik);
  const [bukaPeta, setBukaPeta] = useState(awalPeta);
  const [provinsi, setProvinsi] = useState("");
  const [kabupaten, setKabupaten] = useState("");
  const [kecamatan, setKecamatan] = useState("");
  const idBantuan = useId();

  return (
    <div className={css.pemilih}>
      {kepala ?? <KepalaPemilih />}

      <section className={css.panel} aria-labelledby="judul-gps">
        <JudulPerKata id="judul-gps" className={css.panelJudul}>
          {"Paling tepat: pakai lokasi saat ini"}
        </JudulPerKata>
        <p className={css.panelKet}>Zona dihitung untuk titik tempat Anda berdiri sekarang.</p>
        <button
          type="button"
          className={css.tombolUtama}
          onClick={gps.minta}
          disabled={gps.status.tahap === "meminta"}
          aria-describedby="status-gps"
        >
          {gps.status.tahap === "meminta" ? (
            <Loader2 size={20} className={css.putar} aria-hidden="true" />
          ) : (
            <LocateFixed size={20} aria-hidden="true" />
          )}
          {gps.status.tahap === "meminta" ? "Menentukan lokasi…" : "Pakai lokasi saya"}
        </button>
        <p id="status-gps" className={css.statusGps} role="status">
          {gps.status.tahap === "gagal" ? gps.status.pesan : ""}
        </p>
      </section>

      <section className={css.panel} aria-labelledby="judul-peta">
        <JudulPerKata id="judul-peta" className={css.panelJudul}>
          {"Tanpa GPS: pilih titik di peta"}
        </JudulPerKata>
        <p className={css.panelKet}>
          Untuk rumah orang tua atau tempat lain yang jauh. Zona dihitung untuk titik yang Anda pilih, sama tepatnya
          dengan GPS.
        </p>
        {bukaPeta ? (
          <PilihTitikPeta onTitik={onTitikPeta} />
        ) : (
          <button type="button" className={css.tombolKedua} onClick={() => setBukaPeta(true)}>
            <IkonPeta size={20} aria-hidden="true" />
            Buka peta
          </button>
        )}
      </section>

      <form
        className={css.panel}
        aria-labelledby="judul-kecamatan"
        onSubmit={(e) => {
          e.preventDefault();
          if (kecamatan) onKecamatan(kecamatan);
        }}
      >
        <JudulPerKata id="judul-kecamatan" className={css.panelJudul}>
          {"Atau pilih kecamatan"}
        </JudulPerKata>
        <p id={idBantuan} className={css.panelKet}>
          Hasilnya ringkasan tingkat kabupaten: gunung api dan tanggapan gerakan tanah di wilayah itu. Zona bahaya tidak
          bisa dihitung per kecamatan.
        </p>
        <div className={css.kolomWilayah}>
          <PilihWilayah
            label="Provinsi"
            kunci="provinsi"
            muat={api.wilayah.provinsi}
            nilai={provinsi}
            onUbah={(v) => {
              setProvinsi(v);
              setKabupaten("");
              setKecamatan("");
            }}
          />
          <PilihWilayah
            label="Kabupaten/kota"
            kunci={provinsi ? `kabupaten:${provinsi}` : null}
            muat={() => api.wilayah.kabupaten(provinsi)}
            nilai={kabupaten}
            onUbah={(v) => {
              setKabupaten(v);
              setKecamatan("");
            }}
          />
          <PilihWilayah
            label="Kecamatan"
            kunci={kabupaten ? `kecamatan:${kabupaten}` : null}
            muat={() => api.wilayah.kecamatan(kabupaten)}
            nilai={kecamatan}
            onUbah={setKecamatan}
          />
        </div>
        <button type="submit" className={css.tombolKedua} disabled={!kecamatan} aria-describedby={idBantuan}>
          Lihat ringkasan wilayah
        </button>
      </form>

      <p className={css.privasi}>
        <ShieldCheck size={18} aria-hidden="true" />
        Titik dari GPS atau peta dikirim sekali ke layanan zonasi PVMBG lewat server kami untuk mencocokkan zona.
        Lentera Bumi tidak menyimpan lokasi atau riwayatnya.
      </p>
    </div>
  );
}

type PropsPilih = {
  label: string;
  kunci: string | null;
  muat: () => Promise<{ data: Wilayah[] }>;
  nilai: string;
  onUbah: (id: string) => void;
};

/** Satu kolom pilihan wilayah resmi MAGMA. Dipakai juga oleh Ringkasan Situasi. */
export function PilihWilayah({ label, kunci, ...sisa }: PropsPilih) {
  const id = useId();
  return (
    <div className={css.kolom}>
      <label htmlFor={id}>{label}</label>
      {kunci ? (
        <DaftarWilayah key={kunci} id={id} kunci={kunci} label={label} {...sisa} />
      ) : (
        <select id={id} className={css.pilih} disabled value="">
          <option value="">Pilih yang di atas dulu</option>
        </select>
      )}
    </div>
  );
}

function DaftarWilayah({ id, kunci, label, muat, nilai, onUbah }: PropsPilih & { id: string; kunci: string }) {
  const data = useData(muat, kunci);
  if (data.status === "gagal") {
    return (
      <div className={css.galatKolom} role="alert">
        <span>Gagal memuat {label.toLowerCase()}.</span>
        <button type="button" className={css.tombolTeks} onClick={data.ulangi}>
          Coba lagi
        </button>
      </div>
    );
  }
  const memuat = data.status === "memuat";
  return (
    <select
      id={id}
      className={css.pilih}
      value={nilai}
      onChange={(e) => onUbah(e.target.value)}
      disabled={memuat}
      aria-busy={memuat}
    >
      <option value="">{memuat ? "Memuat…" : `Pilih ${label.toLowerCase()}`}</option>
      {data.status === "berhasil" &&
        data.hasil.data.map((w) => (
          <option key={w.id} value={w.id}>
            {hurufJudul(w.nama)}
          </option>
        ))}
    </select>
  );
}
