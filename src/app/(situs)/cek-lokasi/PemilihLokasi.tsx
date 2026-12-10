"use client";

import { useId, useState } from "react";
import { LocateFixed, Loader2, ShieldCheck } from "lucide-react";
import type { Titik, Wilayah } from "@/kontrak";
import { api } from "@/klien/api";
import { hurufJudul } from "@/klien/format";
import { useData } from "@/klien/useData";
import { useGps } from "@/klien/useGps";
import css from "./cek-lokasi.module.css";

type Props = { onTitik: (t: Titik) => void; onKecamatan: (id: string) => void };

export function PemilihLokasi({ onTitik, onKecamatan }: Props) {
  const gps = useGps(onTitik);
  const [provinsi, setProvinsi] = useState("");
  const [kabupaten, setKabupaten] = useState("");
  const [kecamatan, setKecamatan] = useState("");
  const idBantuan = useId();

  return (
    <div className={css.pemilih}>
      <header className={css.pemilihKepala}>
        <p className={css.alis}>Cek lokasi</p>
        <h1>Apa saja bahaya geologi di sekitar Anda?</h1>
        <p className={css.lead}>
          Kami mencocokkan lokasi Anda dengan peta zonasi PVMBG: kawasan rawan gunung api, gempa bumi, gerakan tanah,
          dan tsunami.
        </p>
      </header>

      <section className={css.panel} aria-labelledby="judul-gps">
        <h2 id="judul-gps" className={css.panelJudul}>
          Paling tepat: pakai lokasi saat ini
        </h2>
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

      <form
        className={css.panel}
        aria-labelledby="judul-kecamatan"
        onSubmit={(e) => {
          e.preventDefault();
          if (kecamatan) onKecamatan(kecamatan);
        }}
      >
        <h2 id="judul-kecamatan" className={css.panelJudul}>
          Tanpa GPS: pilih kecamatan
        </h2>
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
        Lokasi GPS dikirim sekali ke layanan zonasi PVMBG lewat server kami untuk mencocokkan zona. Lentera Bumi tidak
        menyimpan lokasi atau riwayatnya.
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

function PilihWilayah({ label, kunci, ...sisa }: PropsPilih) {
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
