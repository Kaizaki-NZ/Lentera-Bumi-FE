"use client";

import { useMemo, useState } from "react";
import type { TanggapanGerakanTanah } from "@/kontrak";
import { api } from "@/klien/api";
import { useData } from "@/klien/useData";
import { Atribusi } from "@/komponen/Atribusi";
import { BarisGerakanTanah, TandaAwal } from "./BagianGerakanTanah";
import { tingkatKerentanan } from "./format-gerakan-tanah";
import css from "./gerakan-tanah.module.css";

type Saringan = "semua" | "tinggi" | "berjalan";

const SARINGAN: { id: Saringan; label: string; cocok: (g: TanggapanGerakanTanah) => boolean }[] = [
  { id: "semua", label: "Semua", cocok: () => true },
  { id: "tinggi", label: "Kerentanan tinggi", cocok: (g) => tingkatKerentanan(g.kerentanan) === 3 },
  { id: "berjalan", label: "Kajian berjalan", cocok: (g) => g.rekomendasi === null },
];

export function DaftarGerakanTanah() {
  const awal = useData(() => api.gerakanTanah.daftar({ halaman: 1 }), "gerakan-tanah:1");
  const [lanjutan, setLanjutan] = useState<{ item: TanggapanGerakanTanah[]; halaman: number }>({ item: [], halaman: 1 });
  const [memuatLagi, setMemuatLagi] = useState(false);
  const [galatLagi, setGalatLagi] = useState<string | null>(null);
  const [saringan, setSaringan] = useState<Saringan>("semua");

  const semua = useMemo(
    () => (awal.status === "berhasil" ? [...awal.hasil.data.item, ...lanjutan.item] : []),
    [awal, lanjutan.item],
  );

  const muatLagi = async () => {
    setMemuatLagi(true);
    setGalatLagi(null);
    try {
      const berikut = lanjutan.halaman + 1;
      const hasil = await api.gerakanTanah.daftar({ halaman: berikut });
      setLanjutan((l) => ({ item: [...l.item, ...hasil.data.item], halaman: berikut }));
    } catch (e) {
      setGalatLagi(e instanceof Error ? e.message : "Tanggapan berikutnya belum bisa dimuat.");
    } finally {
      setMemuatLagi(false);
    }
  };

  let isi;
  if (awal.status === "memuat") {
    isi = (
      <div className={css.kerangkaWadah} aria-busy="true" aria-label="Memuat tanggapan gerakan tanah">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`${css.kerangka} ${css.kerangkaBaris}`} />
        ))}
      </div>
    );
  } else if (awal.status === "gagal") {
    isi = (
      <div className={css.gagal} role="alert">
        <p className={css.barisJudul}>Tanggapan gerakan tanah belum bisa dimuat</p>
        <p>{awal.galat.message}</p>
        <button type="button" className={css.tombolUtama} onClick={awal.ulangi}>
          Coba lagi
        </button>
      </div>
    );
  } else {
    const aturan = SARINGAN.find((s) => s.id === saringan) ?? SARINGAN[0];
    const tampil = semua.filter(aturan.cocok);
    const adaLagi = lanjutan.halaman < awal.hasil.data.totalHalaman;
    isi = (
      <>
        {semua.length > 0 && (
          <>
            <div className={css.saringan} role="group" aria-label="Saring tanggapan">
              {SARINGAN.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={css.chip}
                  aria-pressed={saringan === s.id}
                  onClick={() => setSaringan(s.id)}
                >
                  {s.label}
                  <span className={css.chipJumlah}>{semua.filter(s.cocok).length}</span>
                </button>
              ))}
            </div>
            <p className={css.ket} aria-live="polite">
              {saringan === "semua"
                ? `${semua.length} tanggapan dimuat`
                : `${tampil.length} dari ${semua.length} tanggapan yang sudah dimuat`}
            </p>
          </>
        )}

        {tampil.length > 0 ? (
          <div className={css.tabel}>
            <div className={css.tabelKepala} aria-hidden="true">
              <span>Lokasi</span>
              <span>Kejadian</span>
              <span>Kerentanan</span>
              <span>Tanggapan</span>
            </div>
            <ol className={css.daftar}>
              {tampil.map((g) => (
                <li key={g.id}>
                  <BarisGerakanTanah g={g} />
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <p className={css.kosong}>
            {semua.length === 0
              ? "Belum ada tanggapan gerakan tanah dari PVMBG yang bisa ditampilkan."
              : "Tidak ada tanggapan yang cocok di antara yang sudah dimuat. Muat yang lebih lama atau pilih Semua."}
          </p>
        )}

        {adaLagi && (
          <div className={css.muatLagi}>
            <button type="button" className={css.tombolKedua} onClick={muatLagi} disabled={memuatLagi}>
              {memuatLagi ? "Memuat…" : "Muat tanggapan lebih lama"}
            </button>
            {galatLagi && (
              <p className={css.galatKecil} role="alert">
                {galatLagi}
              </p>
            )}
          </div>
        )}

        <p className={css.catatan}>
          Meter batang dan teks dipakai alih-alih warna merah atau kuning, supaya tidak tertukar dengan level gunung api
          dan tetap terbaca oleh pengguna buta warna.
        </p>
        <Atribusi meta={awal.hasil.meta} />
      </>
    );
  }

  return (
    <div className={css.duaKolom}>
      <section aria-labelledby="judul-tanggapan" className={css.daftarBagian}>
        <h2 id="judul-tanggapan" className={css.judulBagian}>
          Tanggapan kejadian terbaru
        </h2>
        {isi}
      </section>
      <TandaAwal />
    </div>
  );
}
