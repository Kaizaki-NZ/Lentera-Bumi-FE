"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, BadgeCheck, Bell, Flag, Loader2, Mountain, ShieldCheck } from "lucide-react";
import type { HasilCekTitik, HasilCekWilayah, HasilTitikAman, LokasiLangganan, TitikAmanKandidat } from "@/kontrak";
import { api } from "@/klien/api";
import { bacaLangganan, cekDukungan } from "@/klien/push";
import { LembarPantau } from "@/komponen/LembarPantau";
import { ROMAWI, hurufJudul, jarak } from "@/klien/format";
import {
  bacaTitipan,
  buangTitipan,
  jadiTitikKumpul,
  rumahDariTitik,
  rumahDariWilayah,
  simpanRumah,
  type TitipanLokasi,
} from "@/klien/rumah";
import { useData } from "@/klien/useData";
import { PemilihLokasi } from "../cek-lokasi/PemilihLokasi";
import { Lintasan } from "./ModeKepala";
import css from "./rumah.module.css";

type Props = {
  /** Ada bila rumah lama tersimpan: kembali ke tampilan mode tanpa mengubah apa pun. */
  onBatal?: () => void;
  /** Dipanggil tepat sebelum rumah disimpan, supaya langkah notifikasi tetap tampil. */
  onTersimpan: () => void;
  onSelesai: () => void;
};

/** Bahan langkah 3: lokasi langganan push hanya hidup di memori selama aktivasi. */
export type BahanNotif = { lokasi: LokasiLangganan; namaWilayah: string; kabupaten: string; gunung: string | null };

/**
 * Aktivasi Siaga Rumah (Figma R01, R02, R03): pilih lokasi rumah, lihat zonanya, pilih titik kumpul, simpan,
 * lalu tawarkan notifikasi. Koordinat rumah hanya hidup di state komponen ini dan dikirim di body POST;
 * yang disimpan di HP hanya ringkasannya. Server membulatkan titik langganan ke 0,05° (±5 km).
 */
export function Aktivasi({ onBatal, onTersimpan, onSelesai }: Props) {
  const [pilihan, setPilihan] = useState<TitipanLokasi | null>(bacaTitipan);
  const [notif, setNotif] = useState<BahanNotif | null>(null);
  useEffect(() => buangTitipan(), []);

  const tersimpan = (bahan: BahanNotif) => {
    onTersimpan();
    setNotif(bahan);
  };

  if (notif) {
    return (
      <div className={css.aktivasi}>
        <Langkah ke={3} />
        <LangkahNotif bahan={notif} onSelesai={onSelesai} />
      </div>
    );
  }

  return (
    <div className={css.aktivasi}>
      <Langkah ke={pilihan ? 2 : 1} />
      {pilihan ? (
        <LangkahZona
          pilihan={pilihan}
          onKembali={() => setPilihan(null)}
          onSelesai={tersimpan}
        />
      ) : (
        <PemilihLokasi
          onTitik={(titik) => setPilihan({ jenis: "titik", titik, dariPeta: false })}
          onTitikPeta={(titik) => setPilihan({ jenis: "titik", titik, dariPeta: true })}
          onKecamatan={(id) => setPilihan({ jenis: "wilayah", id })}
          kepala={<KepalaAktivasi onBatal={onBatal} />}
        />
      )}
    </div>
  );
}

const NAMA_LANGKAH = { 1: "Lokasi rumah", 2: "Zona dan titik kumpul", 3: "Notifikasi" } as const;

function Langkah({ ke }: { ke: 1 | 2 | 3 }) {
  return (
    <div className={css.langkah}>
      <div className={css.langkahBatang} aria-hidden="true">
        <span data-aktif />
        <span data-aktif={ke >= 2 || undefined} />
        <span data-aktif={ke === 3 || undefined} />
      </div>
      <p className={css.langkahTeks}>
        Langkah {ke} dari 3 · {NAMA_LANGKAH[ke]}
      </p>
    </div>
  );
}

/* ───────────── Langkah 3 (Figma R03) ───────────── */

function LangkahNotif({ bahan, onSelesai }: { bahan: BahanNotif; onSelesai: () => void }) {
  const [buka, setBuka] = useState(false);
  const [tersimpan, setTersimpan] = useState(bacaLangganan);
  const [dukungan] = useState(cekDukungan);
  return (
    <div className={css.langkahIsi}>
      <header className={css.aktivasiKepala}>
        <p className={css.alis}>Rumah tersimpan</p>
        <h1 className={css.judulBesar}>Kabari saya saat level berubah</h1>
        <p className={css.lead}>
          Notifikasi dikirim saat PVMBG mengubah level {bahan.gunung ?? "gunung api"} di sekitar rumah. Isinya status
          resmi apa adanya, lalu membuka tab Rumah.
        </p>
      </header>
      <p className={css.catatanPrivasi}>
        <ShieldCheck size={18} aria-hidden="true" />
        Server hanya menyimpan wilayah dan titik yang dibulatkan sekitar 5 km. Notifikasi bisa dimatikan kapan saja.
      </p>
      {dukungan === "perlu-pasang-ios" && (
        <p className={css.ket}>
          Di iPhone, pasang Lentera Bumi ke Layar Utama dulu (Bagikan, lalu Tambahkan ke Layar Utama), lalu buka dari
          ikonnya untuk menyalakan notifikasi.
        </p>
      )}
      {tersimpan ? (
        <p className={css.tanda}>
          <BadgeCheck size={14} aria-hidden="true" /> Notifikasi aktif untuk {tersimpan.wilayah}
        </p>
      ) : (
        <button
          type="button"
          className={css.tombolUtamaLebar}
          onClick={() => setBuka(true)}
          aria-haspopup="dialog"
          disabled={dukungan === "tidak-didukung"}
        >
          <Bell size={18} aria-hidden="true" /> Nyalakan notifikasi
        </button>
      )}
      {dukungan === "tidak-didukung" && (
        <p className={css.ket}>Peramban ini belum mendukung notifikasi. Buka tab Rumah secara berkala.</p>
      )}
      <button type="button" className={tersimpan ? css.tombolUtamaLebar : css.tombolKedua} onClick={onSelesai}>
        {tersimpan ? "Buka tab Rumah" : "Nanti saja"}
      </button>
      <LembarPantau
        buka={buka}
        onTutup={() => setBuka(false)}
        lokasi={bahan.lokasi}
        namaWilayah={bahan.namaWilayah}
        kabupaten={bahan.kabupaten}
        gunung={bahan.gunung}
        tersimpan={tersimpan}
        onBerubah={setTersimpan}
      />
    </div>
  );
}

function KepalaAktivasi({ onBatal }: { onBatal?: () => void }) {
  return (
    <header className={css.aktivasiKepala}>
      {onBatal && (
        <button type="button" className={css.tombolTeks} onClick={onBatal}>
          <ArrowLeft size={18} aria-hidden="true" /> Kembali ke rumah tersimpan
        </button>
      )}
      <p className={css.alis}>Siaga Rumah</p>
      <h1 className={css.judulBesar}>Pilih lokasi rumah Anda</h1>
      <p className={css.lead}>
        Lentera Bumi memantau status resmi PVMBG untuk gunung api di sekitar rumah ini, lalu mengubah tampilan
        Rumah sesuai levelnya.
      </p>
      <div className={css.panelPenjelas}>
        <p className={css.panelPenjelasJudul}>Empat mode, mengikuti level resmi</p>
        <Lintasan mode={1} />
        <p className={css.ket}>
          Mode berubah sendiri saat PVMBG mengubah level gunung yang diikuti rumah Anda. Tidak ada skor atau
          ramalan buatan kami.
        </p>
      </div>
      <p className={css.catatanPrivasi}>
        <ShieldCheck size={18} aria-hidden="true" />
        Disimpan di HP ini saja: wilayah, zona, jarak ke puncak yang dibulatkan, arah, dan titik kumpul pilihan.
        Koordinat tepat rumah tidak disimpan.
      </p>
    </header>
  );
}

/* ───────────── Langkah 2 ───────────── */

function LangkahZona({
  pilihan,
  onKembali,
  onSelesai,
}: {
  pilihan: TitipanLokasi;
  onKembali: () => void;
  onSelesai: (bahan: BahanNotif) => void;
}) {
  return (
    <div className={css.langkahIsi}>
      <button type="button" className={css.tombolTeks} onClick={onKembali}>
        <ArrowLeft size={18} aria-hidden="true" /> Pilih lokasi lain
      </button>
      {pilihan.jenis === "titik" ? (
        <ZonaTitik pilihan={pilihan} onSelesai={onSelesai} />
      ) : (
        <ZonaWilayah id={pilihan.id} onSelesai={onSelesai} />
      )}
    </div>
  );
}

function Memuat({ teks }: { teks: string }) {
  return (
    <p className={css.memuat} role="status">
      <Loader2 size={20} className={css.putar} aria-hidden="true" /> {teks}
    </p>
  );
}

function Gagal({ pesan, ulangi }: { pesan: string; ulangi: () => void }) {
  return (
    <div className={css.gagal} role="alert">
      <p>{pesan}</p>
      <button type="button" className={css.tombolKedua} onClick={ulangi}>
        Coba lagi
      </button>
    </div>
  );
}

function ZonaTitik({
  pilihan,
  onSelesai,
}: {
  pilihan: Extract<TitipanLokasi, { jenis: "titik" }>;
  onSelesai: (bahan: BahanNotif) => void;
}) {
  const { titik } = pilihan;
  const data = useData<{ cek: HasilCekTitik; aman: HasilTitikAman | null }>(
    async () => {
      const [cek, aman] = await Promise.all([
        api.cekLokasi.titik(titik),
        // Titik kumpul boleh gagal; rumah tetap bisa disimpan tanpa titik kumpul.
        api.evakuasi.titikAman({ ...titik, mode: "jalan-kaki" }).catch(() => null),
      ]);
      return { cek: cek.data, aman: aman?.data ?? null };
    },
    `${titik.lat},${titik.lng}`,
  );
  const [dipilih, setDipilih] = useState(0);

  if (data.status === "memuat") return <Memuat teks="Mencocokkan rumah dengan peta zonasi PVMBG dan mencari titik kumpul…" />;
  if (data.status === "gagal") return <Gagal pesan={data.galat.message} ulangi={data.ulangi} />;

  const { cek, aman } = data.hasil;
  const kandidat: TitikAmanKandidat[] = aman ? [aman.tujuanUtama, ...aman.alternatif] : [];
  const gunung = cek.krb?.gunung ?? cek.gunungTerdekat[0] ?? null;

  function simpan() {
    const k = kandidat[dipilih];
    const rumah = rumahDariTitik(cek, titik, k ? jadiTitikKumpul(k) : null);
    onSelesai({
      lokasi: { jenis: "titik", ...titik },
      namaWilayah: rumah.kabupaten,
      kabupaten: rumah.kabupaten,
      gunung: gunung?.nama ?? null,
    });
    simpanRumah(rumah);
  }

  return (
    <>
      <header className={css.aktivasiKepala}>
        <p className={css.alis}>{pilihan.dariPeta ? "Titik di peta" : "Lokasi GPS"}</p>
        <h1 className={css.judulBesar}>Zona di rumah Anda</h1>
        <p className={css.lead}>
          {hurufJudul(cek.kabupaten)}, {hurufJudul(cek.provinsi)}
        </p>
      </header>

      <ul className={css.daftarKartu} aria-label="Zona resmi PVMBG di titik rumah">
        <li className={css.baris}>
          <Mountain size={18} aria-hidden="true" />
          <div>
            <p className={css.barisAlis}>Gunung api</p>
            <p className={css.barisJudul}>
              {cek.krb
                ? `KRB ${ROMAWI[cek.krb.tingkat]} ${cek.krb.gunung?.nama ?? ""}`.trim()
                : "Di luar KRB yang dipetakan"}
              {cek.krb?.jarakKePuncakKm != null && ` · ${Math.max(1, Math.round(cek.krb.jarakKePuncakKm))} km dari puncak`}
            </p>
            {gunung && (
              <p className={css.ket}>
                Mode akan mengikuti status {gunung.nama}
                {!cek.krb?.gunung && "jarakKm" in gunung && gunung.jarakKm !== undefined
                  ? ` (gunung terdekat, ${jarak(gunung.jarakKm)})`
                  : ""}
                , saat ini {gunung.level.teks}.
              </p>
            )}
          </div>
        </li>
      </ul>

      <section className={css.bagian} aria-labelledby="judul-titik-kumpul">
        <h2 id="judul-titik-kumpul" className={css.bagianJudul}>
          Pilih titik kumpul keluarga
        </h2>
        {kandidat.length === 0 ? (
          <p className={css.ket}>
            Titik kumpul belum bisa dicari sekarang. Rumah tetap bisa disimpan; tanyakan titik kumpul resmi ke
            BPBD atau perangkat desa.
          </p>
        ) : (
          <>
            <p className={css.ket}>
              Kandidat tempat umum di luar zona bahaya resmi, dari kontributor OpenStreetMap. Bila berbeda dengan
              arahan BPBD, ikuti BPBD.
            </p>
            <fieldset className={css.pilihanKumpul}>
              <legend className="sr-only">Titik kumpul</legend>
              {kandidat.map((k, i) => (
                <label key={`${k.nama}-${i}`} className={css.kumpul} data-dipilih={i === dipilih || undefined}>
                  <input
                    type="radio"
                    name="titik-kumpul"
                    className={css.radio}
                    checked={i === dipilih}
                    onChange={() => setDipilih(i)}
                  />
                  <span className={css.kumpulIsi}>
                    <span className={css.kumpulNama}>{k.nama}</span>
                    <span className={css.ket}>
                      {NAMA_JENIS[k.jenis] ?? "Tempat umum"} · {jarak(k.jarakGarisLurusKm)} ke {k.arahKompas.toLowerCase()}{" "}
                      (garis lurus)
                    </span>
                    <span className={css.tanda}>
                      {k.terverifikasiAmanMagma ? (
                        <>
                          <BadgeCheck size={14} aria-hidden="true" /> Zonanya dicek ke PVMBG
                        </>
                      ) : (
                        <>
                          <Flag size={14} aria-hidden="true" /> Belum dicek ulang
                        </>
                      )}
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>
          </>
        )}
      </section>

      <button type="button" className={css.tombolUtamaLebar} onClick={simpan}>
        Simpan rumah
      </button>
    </>
  );
}

const NAMA_JENIS: Record<string, string> = {
  lapangan: "Lapangan terbuka",
  "balai-desa": "Balai desa",
  sekolah: "Sekolah",
  "fasilitas-kesehatan": "Fasilitas kesehatan",
  "tempat-ibadah": "Tempat ibadah",
  "titik-luar-zona": "Titik di luar zona",
};

export function namaJenis(jenis: string) {
  return NAMA_JENIS[jenis] ?? "Tempat umum";
}

function ZonaWilayah({ id, onSelesai }: { id: string; onSelesai: (bahan: BahanNotif) => void }) {
  const data = useData<HasilCekWilayah>(async () => (await api.cekLokasi.kecamatan(id)).data, `wilayah:${id}`);

  if (data.status === "memuat") return <Memuat teks="Memuat ringkasan wilayah…" />;
  if (data.status === "gagal") return <Gagal pesan={data.galat.message} ulangi={data.ulangi} />;

  const hasil = data.hasil;
  const gunung = hasil.gunungApi.filter((g) => g.kode);

  return (
    <>
      <header className={css.aktivasiKepala}>
        <p className={css.alis}>Pilihan kecamatan</p>
        <h1 className={css.judulBesar}>
          Kec. {hurufJudul(hasil.kecamatan)}, {hurufJudul(hasil.kabupaten)}
        </h1>
        <p className={css.lead}>
          Tanpa GPS, zona rumah belum bisa dihitung. Mode mengikuti gunung api yang dipantau di kabupaten ini, dan
          titik kumpul perlu dipilih lewat GPS atau titik di peta.
        </p>
      </header>
      <ul className={css.daftarKartu} aria-label="Gunung api di kabupaten ini">
        {gunung.length === 0 ? (
          <li className={css.baris}>
            <Mountain size={18} aria-hidden="true" />
            <p className={css.barisJudul}>Tidak ada gunung api yang dipantau di kabupaten ini.</p>
          </li>
        ) : (
          gunung.map((g) => (
            <li key={g.kode} className={css.baris}>
              <Mountain size={18} aria-hidden="true" />
              <div>
                <p className={css.barisJudul}>{g.nama}</p>
                <p className={css.ket}>{g.level.teks}</p>
              </div>
            </li>
          ))
        )}
      </ul>
      <button
        type="button"
        className={css.tombolUtamaLebar}
        onClick={() => {
          const rumah = rumahDariWilayah(hasil, id);
          onSelesai({
            lokasi: { jenis: "kecamatan", idKecamatan: id },
            namaWilayah: rumah.wilayah,
            kabupaten: rumah.kabupaten,
            gunung: gunung[0]?.nama ?? null,
          });
          simpanRumah(rumah);
        }}
      >
        Simpan rumah
      </button>
    </>
  );
}
