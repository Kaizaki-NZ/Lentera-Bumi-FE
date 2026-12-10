"use client";

import { useRef, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import type { JumlahHarian, Kamera, TrenGempa } from "@/kontrak";
import { api } from "@/klien/api";
import { useData } from "@/klien/useData";
import { Atribusi } from "@/komponen/Atribusi";
import { LabelLevel } from "@/komponen/LabelLevel";
import css from "./pengamatan.module.css";

const HARI = 30;

/**
 * Riwayat level, jumlah kejadian per hari, dan kamera (kontrak v0.3).
 * Dimuat terpisah dari detail: bila salah satu gagal, bagian lain halaman tetap tampil.
 */
export function PengamatanLanjut({ kode }: { kode: string }) {
  const tren = useData(() => api.gunungApi.tren(kode, HARI), `tren:${kode}`);
  const kamera = useData(() => api.gunungApi.kamera(kode), `kamera:${kode}`);

  return (
    <>
      <section aria-labelledby="judul-tren" className={css.bagian}>
        <div className={css.kepalaBagian}>
          <h2 id="judul-tren" className={css.judulBagian}>
            {HARI} hari terakhir
          </h2>
          <p className={css.ket}>Hitungan dari laporan harian PVMBG, ditampilkan apa adanya.</p>
        </div>
        {tren.status === "memuat" && <div className={css.kerangka} aria-busy="true" aria-label="Memuat riwayat" />}
        {tren.status === "gagal" && <Gagal pesan="Riwayat 30 hari belum bisa dimuat." ulangi={tren.ulangi} />}
        {tren.status === "berhasil" && (
          <>
            <div className={css.tataTren}>
              <RiwayatLevel riwayat={tren.hasil.data.riwayatStatus} />
              <AktivitasHarian hari={tren.hasil.data.jumlahGuguranPerHari} />
            </div>
            <Atribusi meta={tren.hasil.meta} ringkas />
          </>
        )}
      </section>

      {kamera.status === "gagal" && (
        <section aria-labelledby="judul-kamera" className={css.bagian}>
          <h2 id="judul-kamera" className={css.judulBagian}>
            Kamera pengamatan
          </h2>
          <Gagal pesan="Gambar kamera belum bisa dimuat." ulangi={kamera.ulangi} />
        </section>
      )}
      {kamera.status === "berhasil" && kamera.hasil.data.length > 0 && (
        <section aria-labelledby="judul-kamera" className={css.bagian}>
          <div className={css.kepalaBagian}>
            <h2 id="judul-kamera" className={css.judulBagian}>
              Kamera pengamatan
            </h2>
            <p className={css.ket}>Gambar terbaru dari kamera PVMBG. Ketuk gambar untuk memperbesar.</p>
          </div>
          <DaftarKamera kamera={kamera.hasil.data} />
          <Atribusi meta={kamera.hasil.meta} ringkas />
        </section>
      )}
    </>
  );
}

function Gagal({ pesan, ulangi }: { pesan: string; ulangi: () => void }) {
  return (
    <div className={css.gagal} role="status">
      <p>{pesan} Bagian lain halaman ini tetap bisa dibaca.</p>
      <button type="button" className={css.tombolKecil} onClick={ulangi}>
        Coba lagi
      </button>
    </div>
  );
}

/* ───────────── Format ───────────── */

const formatTanggal = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const formatTanggalPendek = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" });
const formatJam = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZoneName: "short",
});

/** Tanggal tanpa jam ("2026-12-07") dibaca apa adanya, tanpa geser zona waktu. */
const keTanggal = (t: string) => new Date(`${t.slice(0, 10)}T00:00:00Z`);
const tanggal = (t: string) => {
  const d = keTanggal(t);
  return Number.isNaN(d.getTime()) ? t : formatTanggal.format(d);
};
const tanggalPendek = (t: string) => {
  const d = keTanggal(t);
  return Number.isNaN(d.getTime()) ? t : formatTanggalPendek.format(d);
};
const jam = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : formatJam.format(d);
};

/* ───────────── Riwayat level ───────────── */

function RiwayatLevel({ riwayat }: { riwayat: TrenGempa["riwayatStatus"] }) {
  // Terbaru di atas: warga paling perlu tahu perubahan terakhir.
  const transisi = [...riwayat.transisi].reverse();
  return (
    <div className={css.panel}>
      <h3 className={css.judulPanel}>Perubahan level</h3>
      {transisi.length === 0 ? (
        <p className={css.kosong}>Tidak ada perubahan level tercatat dalam {HARI} hari terakhir.</p>
      ) : (
        <ol className={css.lini}>
          {transisi.map((t) => (
            <li key={t.tanggal + t.level.angka}>
              <time dateTime={t.tanggal.slice(0, 10)} className={css.tanggalLini}>
                {tanggal(t.tanggal)}
              </time>
              <LabelLevel level={t.level} />
            </li>
          ))}
        </ol>
      )}
      {riwayat.berlakuSejak && (
        <p className={css.ket}>
          {riwayat.statusSaatIni.teks} berlaku sejak {tanggal(riwayat.berlakuSejak)}.
        </p>
      )}
    </div>
  );
}

/* ───────────── Aktivitas harian ───────────── */

const JENIS: { kunci: keyof Omit<JumlahHarian, "tanggal">; label: string }[] = [
  { kunci: "guguran", label: "Guguran" },
  { kunci: "hembusan", label: "Hembusan" },
  { kunci: "vulkanikDangkal", label: "Vulkanik dangkal" },
  { kunci: "vulkanikDalam", label: "Vulkanik dalam" },
  { kunci: "tektonikLokal", label: "Tektonik lokal" },
];

function AktivitasHarian({ hari }: { hari: JumlahHarian[] }) {
  if (hari.length === 0) {
    return (
      <div className={css.panel}>
        <h3 className={css.judulPanel}>Jumlah kejadian tercatat per hari</h3>
        <p className={css.kosong}>Belum ada laporan harian dalam {HARI} hari terakhir.</p>
      </div>
    );
  }

  const urut = [...hari].sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  const ringkasan = JENIS.map((j) => {
    const nilai = urut.map((h) => h[j.kunci]);
    return { ...j, nilai, total: nilai.reduce((a, b) => a + b, 0), tertinggi: Math.max(...nilai) };
  });
  const ada = ringkasan.filter((r) => r.total > 0);
  const nihil = ringkasan.filter((r) => r.total === 0);
  const awal = urut[0].tanggal;
  const akhir = urut[urut.length - 1].tanggal;
  // Sumbu tetap HARI hari yang berakhir di laporan terakhir: lebar batang sama untuk gunung mana pun,
  // dan hari tanpa laporan tampil sebagai celah, bukan dirapatkan.
  const hariKe = (t: string) => HARI - 1 - Math.round((keTanggal(akhir).getTime() - keTanggal(t).getTime()) / 86_400_000);
  const mulaiSumbu = new Date(keTanggal(akhir).getTime() - (HARI - 1) * 86_400_000).toISOString().slice(0, 10);

  return (
    <div className={css.panel}>
      <h3 className={css.judulPanel}>Jumlah kejadian tercatat per hari</h3>
      <p className={css.ket}>
        Ada laporan harian untuk {urut.length} dari {HARI} hari, {tanggalPendek(awal)} sampai{" "}
        {tanggalPendek(akhir)}. Hari tanpa laporan dibiarkan kosong. Setiap baris memakai skalanya sendiri. Angka ini
        jumlah kejadian, bukan tingkat bahaya.
      </p>

      {ada.length === 0 ? (
        <p className={css.kosong}>Tidak ada kejadian tercatat pada hari-hari tersebut.</p>
      ) : (
        <div className={css.baris} aria-hidden="true">
          {ada.map((r) => (
            <div key={r.kunci} className={css.barisJenis}>
              <p className={css.labelJenis}>
                <span className={css.namaJenis}>{r.label}</span>
                <span className={css.angkaJenis}>
                  {r.total.toLocaleString("id-ID")} kejadian · tertinggi {r.tertinggi.toLocaleString("id-ID")}/hari
                </span>
              </p>
              <div className={css.pita} style={{ gridTemplateColumns: `repeat(${HARI}, minmax(0, 1fr))` }}>
                {r.nilai.map((v, i) => (
                  <span
                    key={urut[i].tanggal}
                    className={css.batang}
                    style={{
                      gridColumn: hariKe(urut[i].tanggal) + 1,
                      height: v === 0 ? undefined : `${Math.max(8, (v / r.tertinggi) * 100)}%`,
                    }}
                    data-nol={v === 0 || undefined}
                    data-keterangan={`${tanggalPendek(urut[i].tanggal)}: ${v.toLocaleString("id-ID")}`}
                  />
                ))}
              </div>
            </div>
          ))}
          <p className={css.sumbuX}>
            <span>{tanggalPendek(mulaiSumbu)}</span>
            <span>{tanggalPendek(akhir)}</span>
          </p>
        </div>
      )}

      {nihil.length > 0 && ada.length > 0 && (
        <p className={css.ket}>Tidak tercatat: {nihil.map((r) => r.label.toLowerCase()).join(", ")}.</p>
      )}

      <details className={css.tabelLipat}>
        <summary>
          Lihat tabel angka
          <ChevronDown size={18} aria-hidden="true" className={css.panahLipat} />
        </summary>
        <div className={css.gulirTabel}>
          <table className={css.tabel}>
            <caption className="sr-only">Jumlah kejadian tercatat per hari menurut jenis</caption>
            <thead>
              <tr>
                <th scope="col">Tanggal</th>
                {JENIS.map((j) => (
                  <th key={j.kunci} scope="col">
                    {j.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...urut].reverse().map((h) => (
                <tr key={h.tanggal}>
                  <th scope="row">{tanggalPendek(h.tanggal)}</th>
                  {JENIS.map((j) => (
                    <td key={j.kunci}>{h[j.kunci].toLocaleString("id-ID")}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

/* ───────────── Kamera ───────────── */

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
