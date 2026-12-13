"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Activity, BellRing, Loader2, Mountain, Plus, Share, ShieldCheck, Wind } from "lucide-react";
import type { JenisKabar, LokasiLangganan } from "@/kontrak";
import { GalatApi } from "@/klien/api";
import {
  bacaSemuaLangganan,
  berhenti,
  berlangganan,
  cekDukungan,
  MAKS_LANGGANAN,
  type LanggananTersimpan,
} from "@/klien/push";
import { IkonLongsor } from "./IkonLongsor";
import css from "./LembarPantau.module.css";

type Props = {
  buka: boolean;
  onTutup: () => void;
  lokasi: LokasiLangganan;
  /** Mis. "Kab. Magelang" atau "Kec. Cangkringan". */
  namaWilayah: string;
  kabupaten: string;
  gunung: string | null;
  tersimpan: LanggananTersimpan | null;
  onBerubah: (l: LanggananTersimpan | null) => void;
};

type Tahap =
  | { t: "pilih" }
  | { t: "memproses" }
  | { t: "berhasil"; wilayah: string }
  | { t: "gagal"; pesan: string };

export function LembarPantau(props: Props) {
  const { buka, onTutup, lokasi, namaWilayah, kabupaten, gunung, tersimpan, onBerubah } = props;
  const ref = useRef<HTMLDialogElement>(null);
  const judulId = useId();
  const lewatGps = lokasi.jenis === "titik";
  const [dukungan] = useState(cekDukungan);
  const [tahap, setTahap] = useState<Tahap>({ t: "pilih" });
  const [jenis, setJenis] = useState<Record<JenisKabar, boolean>>({
    "gunung-api": true,
    gempa: lewatGps,
    "abu-vulkanik": false,
    "gerakan-tanah": true,
  });

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (buka && !d.open) d.showModal();
    if (!buka && d.open) d.close();
  }, [buka]);

  const tutup = () => {
    onTutup();
    if (tahap.t !== "memproses") setTahap({ t: "pilih" });
  };

  const izinkan = async () => {
    const dipilih = (Object.keys(jenis) as JenisKabar[]).filter((k) => jenis[k]);
    if (dipilih.length === 0) {
      setTahap({ t: "gagal", pesan: "Pilih setidaknya satu jenis kabar." });
      return;
    }
    setTahap({ t: "memproses" });
    try {
      const l = await berlangganan(lokasi, dipilih);
      onBerubah({ id: l.id, wilayah: l.wilayah });
      setTahap({ t: "berhasil", wilayah: l.wilayah });
    } catch (e) {
      const pesan =
        e instanceof GalatApi || (e instanceof Error && e.name === "GalatPush")
          ? e.message
          : "Pendaftaran notifikasi gagal. Coba lagi sebentar lagi.";
      setTahap({ t: "gagal", pesan });
    }
  };

  const daftarAktif = bacaSemuaLangganan();
  const cocokWilayah = daftarAktif.find(
    (x) => x.wilayah.toLowerCase() === namaWilayah.toLowerCase(),
  );
  const penuh = daftarAktif.length >= MAKS_LANGGANAN && !cocokWilayah;
  const targetHenti = cocokWilayah ?? (penuh ? tersimpan ?? daftarAktif[0] ?? null : null);

  const hentikan = async () => {
    if (!targetHenti) return;
    setTahap({ t: "memproses" });
    try {
      await berhenti(targetHenti.id);
      const sisa = bacaSemuaLangganan();
      onBerubah(sisa[0] ?? null);
      setTahap({ t: "pilih" });
    } catch (e) {
      setTahap({ t: "gagal", pesan: e instanceof GalatApi ? e.message : "Gagal berhenti memantau. Coba lagi." });
    }
  };

  let isi: ReactNode;
  if (dukungan === "perlu-pasang-ios") isi = <PetunjukIos judulId={judulId} onTutup={tutup} />;
  else if (dukungan === "tidak-didukung")
    isi = (
      <>
        <h2 id={judulId} className={css.judul}>Browser ini belum mendukung notifikasi</h2>
        <p className={css.ket}>Coba buka Lentera Bumi di Chrome, Edge, Firefox, atau Safari versi terbaru.</p>
        <button type="button" className={css.utama} onClick={tutup}>Mengerti</button>
      </>
    );
  else if (tahap.t === "berhasil")
    isi = (
      <>
        <BellRing size={28} aria-hidden="true" className={css.ikonBerhasil} />
        <h2 id={judulId} className={css.judul}>Lokasi ini sekarang dipantau</h2>
        <p className={css.ket}>
          Kami akan mengabari perubahan untuk {tahap.wilayah}. Anda bisa berhenti kapan saja dari tombol yang sama.
        </p>
        <button type="button" className={css.utama} onClick={tutup}>Selesai</button>
      </>
    );
  else if (targetHenti && tahap.t !== "memproses")
    isi = (
      <>
        <h2 id={judulId} className={css.judul}>
          {penuh
            ? `Sudah memantau ${MAKS_LANGGANAN} dari ${MAKS_LANGGANAN} lokasi`
            : `Anda sedang memantau ${targetHenti.wilayah}`}
        </h2>
        <p className={css.ket}>
          {penuh
            ? `Satu perangkat mendukung hingga ${MAKS_LANGGANAN} rumah. Hentikan salah satu (${targetHenti.wilayah}) dulu bila ingin menambah lokasi baru; data langganan langsung dihapus dari server.`
            : `Notifikasi untuk ${targetHenti.wilayah} sudah aktif di perangkat ini. Anda bisa menghentikannya kapan saja; data langganan langsung dihapus dari server.`}
        </p>
        {tahap.t === "gagal" && <p className={css.galat} role="alert">{tahap.pesan}</p>}
        <button type="button" className={css.utama} onClick={hentikan}>
          Berhenti memantau {targetHenti.wilayah}
        </button>
        <button type="button" className={css.teks} onClick={tutup}>Tutup</button>
      </>
    );
  else
    isi = (
      <>
        <h2 id={judulId} className={css.judul}>Kabari saya bila ada perubahan di {namaWilayah}</h2>
        <p className={css.ket}>
          {daftarAktif.length > 0
            ? `Perangkat ini sudah memantau ${daftarAktif.length}/${MAKS_LANGGANAN} lokasi. Lokasi ini akan ditambahkan ke daftar pantauan Anda.`
            : "Pilih jenis kabar. Kami hanya mengirim yang terkait lokasi ini."}
        </p>
        <fieldset className={css.daftar} disabled={tahap.t === "memproses"}>
          <legend className="sr-only">Jenis kabar</legend>
          <Saklar ikon={<Mountain />} judul="Gunung api" ket={gunung ? `Level ${gunung} naik atau turun` : `Level gunung api di sekitar ${kabupaten} berubah`}
            nyala={jenis["gunung-api"]} onUbah={(v) => setJenis({ ...jenis, "gunung-api": v })} />
          <Saklar ikon={<Activity />} judul="Gempa bumi"
            ket={lewatGps ? "Kajian gempa dalam 150 km dari titik Anda" : "Perlu GPS: jarak gempa dihitung dari titik Anda"}
            nyala={jenis.gempa} mati={!lewatGps} onUbah={(v) => setJenis({ ...jenis, gempa: v })} />
          <Saklar ikon={<Wind />} judul="Abu vulkanik" ket={`Kabar abu (VONA) dan letusan${gunung ? ` ${gunung}` : ""}`}
            nyala={jenis["abu-vulkanik"]} onUbah={(v) => setJenis({ ...jenis, "abu-vulkanik": v })} />
          <Saklar ikon={<IkonLongsor />} judul="Gerakan tanah"
            ket={lewatGps ? `Tanggapan PVMBG di ${kabupaten} atau ≤ 25 km` : `Tanggapan PVMBG di ${kabupaten}`}
            nyala={jenis["gerakan-tanah"]} onUbah={(v) => setJenis({ ...jenis, "gerakan-tanah": v })} />
        </fieldset>
        <p className={css.privasi}>
          <ShieldCheck size={18} aria-hidden="true" />
          {lewatGps
            ? "Kami menyimpan wilayah, zona bahaya, dan titik yang dibulatkan ± 5 km, bukan lokasi tepat Anda. Hapus kapan saja."
            : "Kami menyimpan kecamatan dan jenis kabar yang Anda pilih, bukan lokasi Anda. Hapus kapan saja."}
        </p>
        <p className={css.kecil}>
          Kabar diteruskan dari MAGMA Indonesia, PVMBG dan bisa terlambat beberapa menit. Ini bukan kanal peringatan
          resmi; selalu ikuti arahan BPBD.
        </p>
        {tahap.t === "gagal" && <p className={css.galat} role="alert">{tahap.pesan}</p>}
        <button type="button" className={css.utama} onClick={izinkan} disabled={tahap.t === "memproses"}>
          {tahap.t === "memproses" && <Loader2 size={18} className={css.putar} aria-hidden="true" />}
          {tahap.t === "memproses" ? "Mendaftarkan…" : "Izinkan notifikasi"}
        </button>
        <button type="button" className={css.teks} onClick={tutup} disabled={tahap.t === "memproses"}>
          Nanti saja
        </button>
      </>
    );

  return (
    <dialog
      ref={ref}
      className={css.lembar}
      aria-labelledby={judulId}
      onClose={tutup}
      onClick={(e) => e.target === e.currentTarget && tahap.t !== "memproses" && tutup()}
    >
      <div className={css.isi}>
        <span className={css.pegangan} aria-hidden="true" />
        {isi}
      </div>
    </dialog>
  );
}

function Saklar(p: { ikon: ReactNode; judul: string; ket: string; nyala: boolean; mati?: boolean; onUbah: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className={css.baris} data-mati={p.mati || undefined}>
      <span className={css.ikon} aria-hidden="true">{p.ikon}</span>
      <label htmlFor={id} className={css.label}>
        <span className={css.labelJudul}>{p.judul}</span>
        <span className={css.labelKet}>{p.ket}</span>
      </label>
      <input
        id={id}
        type="checkbox"
        role="switch"
        className={css.saklar}
        checked={p.nyala && !p.mati}
        disabled={p.mati}
        onChange={(e) => p.onUbah(e.target.checked)}
      />
    </div>
  );
}

function PetunjukIos({ judulId, onTutup }: { judulId: string; onTutup: () => void }) {
  const langkah = [
    { judul: "Ketuk tombol Bagikan", ket: "Ada di bilah bawah Safari.", ikon: <Share size={20} /> },
    { judul: "Pilih “Tambah ke Layar Utama”", ket: "Gulir ke bawah kalau belum terlihat.", ikon: <Plus size={20} /> },
    { judul: "Buka Lentera Bumi dari Layar Utama", ket: "Lalu ketuk “Pantau lokasi ini” sekali lagi.", ikon: <BellRing size={20} /> },
  ];
  return (
    <>
      <h2 id={judulId} className={css.judul}>Pasang dulu di Layar Utama</h2>
      <p className={css.ket}>
        Di iPhone, notifikasi hanya bisa masuk ke aplikasi yang sudah dipasang. Perlu iOS 16.4 atau lebih baru.
      </p>
      <ol className={css.langkah}>
        {langkah.map((l, i) => (
          <li key={l.judul}>
            <span className={css.nomor} aria-hidden="true">{i + 1}</span>
            <span className={css.label}>
              <span className={css.labelJudul}>{l.judul}</span>
              <span className={css.labelKet}>{l.ket}</span>
            </span>
            <span className={css.ikon} aria-hidden="true">{l.ikon}</span>
          </li>
        ))}
      </ol>
      <button type="button" className={css.utama} onClick={onTutup}>Mengerti</button>
    </>
  );
}
