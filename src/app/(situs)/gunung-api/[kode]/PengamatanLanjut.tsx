"use client";

import { useRef, useState } from "react";
import { X } from "lucide-react";
import type { Kamera } from "@/kontrak";
import { api } from "@/klien/api";
import { useData } from "@/klien/useData";
import { Atribusi } from "@/komponen/Atribusi";
import css from "./pengamatan.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";

/** Kamera pengamatan (kontrak v0.3). Dimuat terpisah: bila gagal, bagian lain halaman tetap tampil. */
export function KameraPengamatan({ kode }: { kode: string }) {
  const kamera = useData(() => api.gunungApi.kamera(kode), `kamera:${kode}`);
  if (kamera.status === "memuat") return null;
  if (kamera.status === "gagal") {
    return (
      <div className={css.gagal} role="status">
        <p>Gambar kamera belum bisa dimuat. Bagian lain halaman ini tetap bisa dibaca.</p>
        <button type="button" className={css.tombolKecil} onClick={kamera.ulangi}>
          Coba lagi
        </button>
      </div>
    );
  }
  if (kamera.hasil.data.length === 0) return null;
  return (
    <section aria-labelledby="judul-kamera" className={css.bagianKamera}>
      <div className={css.kepalaBagian}>
        <JudulPerKata id="judul-kamera" className={css.judulBagian}>
          {"Kamera pengamatan"}
        </JudulPerKata>
        <p className={css.ket}>Gambar terbaru dari kamera PVMBG. Ketuk gambar untuk memperbesar.</p>
      </div>
      <DaftarKamera kamera={kamera.hasil.data} />
      <Atribusi meta={kamera.hasil.meta} ringkas />
    </section>
  );
}

const formatJam = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZoneName: "short",
});
const jam = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : formatJam.format(d);
};

const NAMA_SENSOR: Record<string, string> = { CCTV: "CCTV", IRCAM: "Kamera inframerah", THERMAL: "Kamera termal" };

/** Hanya gambar lewat proxy kita sendiri (kontrak §3.6). */
const gambarAman = (u: string) => u.startsWith("/api/gambar?") || u.startsWith("/ikon/");

function DaftarKamera({ kamera }: { kamera: Kamera[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [dipilih, setDipilih] = useState<Kamera | null>(null);
  const aman = kamera.filter((k) => gambarAman(k.gambar));

  const buka = (k: Kamera) => {
    setDipilih(k);
    dialog.current?.showModal();
  };

  return (
    <>
      <ul className={css.kisiKamera}>
        {aman.map((k) => (
          <li key={k.id}>
            <FotoKamera kamera={k} onBuka={() => buka(k)} />
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className={css.dialog}
        aria-label={dipilih ? `Gambar ${dipilih.stasiun}` : "Gambar kamera"}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        onClose={() => setDipilih(null)}
      >
        {dipilih && (
          <figure className={css.figurBesar}>
            {/* eslint-disable-next-line @next/next/no-img-element -- gambar lewat proxy /api/gambar, ukurannya tidak diketahui */}
            <img src={dipilih.gambar} alt={`Pandangan kamera ${keteranganKamera(dipilih)}`} />
            <figcaption>
              <span>{keteranganKamera(dipilih)}</span>
              <span className={css.waktuKamera}>{jam(dipilih.diambil)}</span>
            </figcaption>
          </figure>
        )}
        <button type="button" className={css.tutup} onClick={() => dialog.current?.close()}>
          <X size={20} aria-hidden="true" />
          <span className="sr-only">Tutup</span>
        </button>
      </dialog>
    </>
  );
}

const keteranganKamera = (k: Kamera) => `${k.stasiun} · ${NAMA_SENSOR[k.sensor] ?? k.sensor}`;

function FotoKamera({ kamera: k, onBuka }: { kamera: Kamera; onBuka: () => void }) {
  const [rusak, setRusak] = useState(false);
  return (
    <figure className={css.figur}>
      {rusak ? (
        <div className={css.gambarKosong}>Gambar belum tersedia</div>
      ) : (
        <button type="button" className={css.tombolGambar} onClick={onBuka}>
          {/* eslint-disable-next-line @next/next/no-img-element -- gambar lewat proxy /api/gambar, ukurannya tidak diketahui */}
          <img
            src={k.gambar}
            alt={`Pandangan kamera ${keteranganKamera(k)}`}
            loading="lazy"
            decoding="async"
            onError={() => setRusak(true)}
          />
          <span className="sr-only">Perbesar</span>
        </button>
      )}
      <figcaption>
        <span className={css.namaKamera}>{keteranganKamera(k)}</span>
        <time dateTime={k.diambil} className={css.waktuKamera}>
          {jam(k.diambil)}
        </time>
      </figcaption>
    </figure>
  );
}
