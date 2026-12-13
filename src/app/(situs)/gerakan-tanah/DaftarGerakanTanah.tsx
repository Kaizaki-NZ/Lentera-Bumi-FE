"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronDown, Database } from "lucide-react";
import { TautanMagma, LABEL_ARSIP } from "@/komponen/Atribusi";
import type { TanggapanGerakanTanah } from "@/kontrak";
import { api } from "@/klien/api";
import { hurufJudul } from "@/klien/format";
import { useData } from "@/klien/useData";
import { waktuLengkap } from "../beranda/data";
import { MeterKerentanan, StatusTanggapan, TandaAwal } from "./BagianGerakanTanah";
import css from "./gerakan-tanah.module.css";
import tata from "./tata.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";
import { Selengkapnya } from "@/komponen/Selengkapnya";

const HARI_MS = 86_400_000;
type Rentang = "30" | "90" | "semua";

const tanggalPendek = new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", timeZone: "UTC" });

/** "KABUPATEN BOGOR" → "Kab. Bogor", "KOTA BATU" → "Kota Batu". Hanya menyingkat kata dari sumber. */
function namaKabupaten(teks: string) {
  return hurufJudul(teks).replace(/^Kabupaten\s+/i, "Kab. ");
}

/** "Laporan Penyelidikan Tanggap Darurat Gerakan Tanah di Kecamatan Kubung, …" → bagian sebelum " di Kecamatan". */
function jenisLaporan(judul: string) {
  return judul.replace(/\s+/g, " ").split(/\s+di\s+(?=(?:Kec(?:amatan)?\.?|Desa|Kel(?:urahan)?|Kab(?:upaten)?\.?|Kota|Kawasan|Ruas|Jalan)\b)/i)[0].trim();
}

function tanggal(g: TanggapanGerakanTanah) {
  const d = new Date(`${g.waktu.lokal.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? g.waktu.lokal.slice(0, 10) : tanggalPendek.format(d);
}

export function DaftarGerakanTanah() {
  const awal = useData(() => api.gerakanTanah.daftar({ halaman: 1 }), "gerakan-tanah:1");
  const [lanjutan, setLanjutan] = useState<{ item: TanggapanGerakanTanah[]; halaman: number }>({ item: [], halaman: 1 });
  const [memuatLagi, setMemuatLagi] = useState(false);
  const [galatLagi, setGalatLagi] = useState<string | null>(null);
  const [rentang, setRentang] = useState<Rentang>("30");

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
        <button type="button" className={tata.tombolSekunder} onClick={awal.ulangi}>
          Coba lagi
        </button>
      </div>
    );
  } else {
    // Patokan rentang = waktu data diambil server, agar render tetap murni.
    const patokan = new Date(awal.hasil.meta.diambil).getTime();
    const tampil = semua.filter((g) => {
      if (rentang === "semua") return true;
      const t = g.waktu.iso ? new Date(g.waktu.iso).getTime() : NaN;
      return Number.isFinite(t) && patokan - t <= Number(rentang) * HARI_MS;
    });
    const adaLagi = lanjutan.halaman < awal.hasil.data.totalHalaman;
    isi = (
      <>
        {tampil.length > 0 ? (
          <div className={tata.tabel} role="table" aria-label="Tanggapan kejadian gerakan tanah">
            <div className={tata.tabelKepala} role="row">
              <span role="columnheader">Lokasi</span>
              <span role="columnheader">Kejadian &amp; dampak</span>
              <span role="columnheader">Kerentanan</span>
              <span role="columnheader">Tanggapan</span>
            </div>
            {tampil.map((g) => (
              <Link key={g.id} href={`/gerakan-tanah/${encodeURIComponent(g.id)}`} className={tata.baris} role="row">
                <span role="cell" className={tata.selLokasi}>
                  {namaKabupaten(g.kabupaten)}, {hurufJudul(g.provinsi)}
                </span>
                <span role="cell" className={tata.selKejadian}>
                  {tanggal(g)} · {jenisLaporan(g.judul)}
                </span>
                <span role="cell" className={tata.selKecil}>
                  <span className={tata.labelSel}>Kerentanan</span>
                  <MeterKerentanan teks={g.kerentanan} />
                </span>
                <span role="cell" className={tata.selKecil}>
                  <span className={tata.labelSel}>Tanggapan</span>
                  <StatusTanggapan rekomendasi={g.rekomendasi} />
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p className={tata.kosong}>
            {semua.length === 0
              ? "Belum ada tanggapan gerakan tanah dari PVMBG yang bisa ditampilkan."
              : `Tidak ada tanggapan dalam ${rentang} hari terakhir. Pilih rentang yang lebih panjang.`}
          </p>
        )}

        {adaLagi && rentang === "semua" && (
          <div className={tata.muatLagi}>
            <button type="button" className={tata.tombolSekunder} onClick={muatLagi} disabled={memuatLagi}>
              {memuatLagi ? "Memuat…" : "Muat tanggapan lebih lama"}
            </button>
            {galatLagi && (
              <p className={css.galatKecil} role="alert">
                {galatLagi}
              </p>
            )}
          </div>
        )}

        <Selengkapnya label="Kenapa memakai meter batang">
          <p>
            Meter batang + teks dipakai alih-alih warna merah/kuning, supaya tidak tertukar dengan level gunung api dan
            tetap terbaca oleh buta warna.
          </p>
        </Selengkapnya>
      </>
    );
  }

  const meta = awal.status === "berhasil" ? awal.hasil.meta : null;
  const diperbarui = meta ? waktuLengkap(meta.diperbaruiSumber ?? meta.diambil) : null;

  return (
    <section className={tata.daftarBagian} aria-labelledby="judul-tanggapan">
      <div className={tata.bingkai}>
        <div className={tata.duaKolom}>
          <div className={tata.kolomTabel}>
            <div className={tata.tabelAtas}>
              <JudulPerKata id="judul-tanggapan" className={tata.judulS}>
                {"Tanggapan kejadian terbaru"}
              </JudulPerKata>
              <label className={tata.pilih}>
                <span className="sr-only">Rentang waktu</span>
                <select value={rentang} onChange={(e) => setRentang(e.target.value as Rentang)}>
                  <option value="30">30 hari terakhir</option>
                  <option value="90">90 hari terakhir</option>
                  <option value="semua">Semua tanggapan</option>
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </label>
            </div>
            {isi}
          </div>
          <TandaAwal />
        </div>

        {meta && (
          <div className={tata.atribusi}>
            <Database size={18} aria-hidden="true" />
            <p>
              Sumber: {meta.sumber}
              {diperbarui && ` · diperbarui ${diperbarui.replace(" · ", ", ")}`}. Lentera Bumi bukan kanal peringatan
              resmi PVMBG.
              <TautanMagma href={meta.tautanSumber} />
            </p>
            {meta.basi && <span className={tata.chipGaris}>{LABEL_ARSIP}</span>}
          </div>
        )}
      </div>
    </section>
  );
}
