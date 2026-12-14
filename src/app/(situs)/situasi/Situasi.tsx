"use client";

import { useState } from "react";
import Link from "next/link";
import { Activity, ClipboardCopy, MessageCircle, Printer, Mountain, Phone } from "lucide-react";
import type { Gempa, GunungApiDetail, HasilCekWilayah, KontakDarurat, Meta } from "@/kontrak";
import { api } from "@/klien/api";
import { hurufJudul, tanggalResmi, waktuResmi } from "@/klien/format";
import { butirRekomendasi } from "@/klien/rekomendasi";
import { gabungMeta } from "@/klien/meta";
import { useData } from "@/klien/useData";
import { Atribusi } from "@/komponen/Atribusi";
import { BadgeLevel } from "@/komponen/BadgeLevel";
import { IkonLongsor } from "@/komponen/IkonLongsor";
import { PilihWilayah } from "../cek-lokasi/PemilihLokasi";
import css from "./situasi.module.css";
import { Selengkapnya } from "@/komponen/Selengkapnya";

/**
 * Ringkasan Situasi Wilayah: satu halaman per kabupaten untuk RT/RW, perangkat desa, dan relawan.
 * Disusun di browser dari endpoint yang sudah ada (cek-lokasi/kecamatan, gunung-api, gempa, darurat/kontak),
 * tanpa skor, tanpa ringkasan buatan: setiap baris adalah data resmi apa adanya beserta sumbernya.
 */
export function Situasi() {
  const [provinsi, setProvinsi] = useState("");
  const [kabupaten, setKabupaten] = useState("");
  const [kecamatan, setKecamatan] = useState("");
  const [dipilih, setDipilih] = useState<string | null>(null);

  return (
    <div className={css.halaman} data-penuh>
      <header className={css.kepala} data-tanpa-cetak>
        <nav aria-label="Lokasi halaman" className={css.remah}>
          <Link href="/">Beranda</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Ringkasan situasi wilayah</span>
        </nav>
        <h1 className={css.judul}>Ringkasan situasi wilayah</h1>
        <p className={css.lead}>Satu kabupaten, satu halaman. Cetak atau kirim ke WhatsApp.</p>
        <Selengkapnya>
          <p>
            Untuk RT/RW, perangkat desa, dan relawan: status gunung api dan tanggapan gerakan tanah PVMBG untuk satu
            kabupaten. Cetak untuk papan pengumuman atau salin ke grup WhatsApp warga.
          </p>
        </Selengkapnya>
      </header>

      <form
        className={css.pemilih}
        data-tanpa-cetak
        onSubmit={(e) => {
          e.preventDefault();
          if (kecamatan) setDipilih(kecamatan);
        }}
      >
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
        <button type="submit" className={css.tombolUtama} disabled={!kecamatan}>
          Susun ringkasan
        </button>
      </form>

      {dipilih && <Ringkasan key={dipilih} idKecamatan={dipilih} />}
    </div>
  );
}

type Isi = {
  wilayah: HasilCekWilayah;
  meta: Meta;
  gunung: GunungApiDetail[];
  gempa: Gempa | null;
  kontak: KontakDarurat | null;
};

const formatWaktu = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZoneName: "short",
});

function Ringkasan({ idKecamatan }: { idKecamatan: string }) {
  const data = useData<Isi>(async () => {
    const w = await api.cekLokasi.kecamatan(idKecamatan);
    const kode = w.data.gunungApi.flatMap((g) => (g.kode ? [g.kode] : []));
    const [gunung, gempa, kontak] = await Promise.all([
      Promise.all(kode.map((k) => api.gunungApi.detail(k))),
      api.gempa.terbaru().catch(() => null),
      api.darurat
        .kontak({ kabupaten: w.data.kabupaten, provinsi: w.data.provinsi })
        .then((r) => r.data)
        .catch(() => null),
    ]);
    // "Data lama" bila salah satu respons MAGMA basi (Ketentuan Teknis 8.4).
    const meta = gabungMeta([w.meta, ...gunung.map((g) => g.meta), gempa?.meta]) ?? w.meta;
    return { wilayah: w.data, meta, gunung: gunung.map((g) => g.data), gempa: gempa?.data ?? null, kontak };
  }, `situasi:${idKecamatan}`);
  const [disalin, setDisalin] = useState(false);

  if (data.status === "memuat") {
    return (
      <p className={css.ket} role="status">
        Menyusun ringkasan dari data resmi…
      </p>
    );
  }
  if (data.status === "gagal") {
    return (
      <div className={css.gagal} role="alert">
        <p>{data.galat.message}</p>
        <button type="button" className={css.tombolKedua} onClick={data.ulangi}>
          Coba lagi
        </button>
      </div>
    );
  }

  const isi = data.hasil;
  const kab = hurufJudul(isi.wilayah.kabupaten);
  const prov = hurufJudul(isi.wilayah.provinsi);
  const dibuat = formatWaktu.format(new Date());
  const teks = teksWhatsApp(isi, kab, prov, dibuat);

  const salin = async () => {
    try {
      await navigator.clipboard.writeText(teks);
      setDisalin(true);
      window.setTimeout(() => setDisalin(false), 2500);
    } catch {
      setDisalin(false);
    }
  };

  return (
    <article className={css.lembar} aria-labelledby="judul-lembar">
      <header className={css.lembarKepala}>
        <h2 id="judul-lembar" className={css.lembarJudul}>
          {kab}, {prov}
        </h2>
        <p className={css.ket}>
          Ringkasan situasi, disusun {dibuat} dari data resmi MAGMA Indonesia (PVMBG) tanpa diubah. Bukan kanal peringatan resmi; ikuti arahan BPBD
          dan petugas setempat.
        </p>
      </header>

      <section className={css.bagian} aria-labelledby="judul-ga">
        <h3 id="judul-ga" className={css.bagianJudul}>
          <Mountain size={18} aria-hidden="true" /> Gunung api di kabupaten ini
        </h3>
        {isi.gunung.length === 0 ? (
          <p>Tidak ada gunung api yang dipantau PVMBG di kabupaten ini.</p>
        ) : (
          <ul className={css.daftar}>
            {isi.gunung.map((g) => {
              const butir = g.level.angka >= 2 ? butirRekomendasi(g.laporanTerakhir.rekomendasiHtml) : null;
              return (
                <li key={g.kode ?? g.nama} className={css.butir}>
                  <div className={css.butirKepala}>
                    <p className={css.butirJudul}>{g.nama}</p>
                    <BadgeLevel level={g.level} />
                  </div>
                  <p className={css.ket}>
                    {g.level.teks}
                    {g.berlakuSejak && <> · berlaku sejak {tanggalResmi(g.berlakuSejak)}</>} · laporan{" "}
                    {tanggalResmi(g.laporanTerakhir.tanggal)}
                  </p>
                  {butir && (
                    <>
                      <p className={css.subjudul}>Rekomendasi PVMBG</p>
                      <ol className={css.rekomendasi}>
                        {butir.map((t, i) => (
                          <li key={i}>{t}</li>
                        ))}
                      </ol>
                    </>
                  )}
                  {g.kode && (
                    <Link href={`/gunung-api/${g.kode}`} className={css.tautan} data-tanpa-cetak>
                      Laporan lengkap {g.nama}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className={css.bagian} aria-labelledby="judul-gt">
        <h3 id="judul-gt" className={css.bagianJudul}>
          <IkonLongsor size={18} aria-hidden="true" /> Tanggapan gerakan tanah terbaru
        </h3>
        {isi.wilayah.gerakanTanahTerbaru.length === 0 ? (
          <p>Belum ada tanggapan gerakan tanah PVMBG untuk kabupaten ini di daftar terbaru.</p>
        ) : (
          <ul className={css.daftar}>
            {isi.wilayah.gerakanTanahTerbaru.map((t) => (
              <li key={t.id} className={css.butir}>
                <p className={css.butirJudul}>
                  Kec. {hurufJudul(t.kecamatan)}, {hurufJudul(t.kelurahan)}
                </p>
                <p className={css.ket}>
                  {waktuResmi(t.waktu)}
                  {t.kerentanan && <> · kerentanan: {t.kerentanan}</>}
                </p>
                <p>{t.deskripsi}</p>
                {t.rekomendasi && (
                  <p>
                    <strong>Rekomendasi:</strong> {t.rekomendasi}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {isi.gempa && (
        <section className={css.bagian} aria-labelledby="judul-gempa">
          <h3 id="judul-gempa" className={css.bagianJudul}>
            <Activity size={18} aria-hidden="true" /> Gempa terbaru yang dikaji PVMBG (seluruh Indonesia)
          </h3>
          <p>
            M {isi.gempa.magnitudo.toLocaleString("id-ID")} · {isi.gempa.kotaTerdekat} · {waktuResmi(isi.gempa.waktuKejadian)}
          </p>
          <p className={css.ket}>Bukan khusus kabupaten ini. Info gempa dan tsunami resmi: BMKG.</p>
        </section>
      )}

      <section className={css.bagian} aria-labelledby="judul-kontak">
        <h3 id="judul-kontak" className={css.bagianJudul}>
          <Phone size={18} aria-hidden="true" /> Nomor penting
        </h3>
        <ul className={css.kontak}>
          {[isi.kontak?.bpbdKabupaten, isi.kontak?.bpbdProvinsi].map(
            (k) =>
              k && (
                <li key={k.nama}>
                  <strong>{k.nama}</strong>:{" "}
                  {k.telepon && k.teleponTel ? <a href={`tel:${k.teleponTel}`}>{k.telepon}</a> : (k.telepon ?? "-")}
                  {k.whatsapp && k.whatsapp !== k.telepon && (
                    <>
                      {" "}
                      · WA{" "}
                      {k.whatsappWa ? (
                        <a href={`https://wa.me/${k.whatsappWa}`} target="_blank" rel="noopener noreferrer">
                          {k.whatsapp}
                          <span className="sr-only"> (membuka tab baru)</span>
                        </a>
                      ) : (
                        k.whatsapp
                      )}
                    </>
                  )}
                </li>
              ),
          )}
          <li>
            <strong>Darurat nasional</strong>: <a href="tel:112">112</a> (bebas pulsa) · BNPB <a href="tel:117">117</a>{" "}
            · Basarnas <a href="tel:115">115</a> · Ambulans <a href="tel:119">119</a>
          </li>
        </ul>
      </section>

      <div className={css.aksi} data-tanpa-cetak>
        <button type="button" className={css.tombolUtama} onClick={() => window.print()}>
          <Printer size={18} aria-hidden="true" /> Cetak atau simpan PDF
        </button>
        <button type="button" className={css.tombolKedua} onClick={salin} aria-live="polite">
          <ClipboardCopy size={18} aria-hidden="true" /> {disalin ? "Teks disalin" : "Salin teks WhatsApp"}
        </button>
        <a
          className={css.tombolKedua}
          href={`https://wa.me/?text=${encodeURIComponent(teks)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle size={18} aria-hidden="true" /> Kirim lewat WhatsApp
          <span className="sr-only"> (membuka tab baru)</span>
        </a>
      </div>

      <Atribusi meta={isi.meta} />
    </article>
  );
}

/** Teks untuk grup WhatsApp: hanya data resmi dan sumbernya, tanpa koordinat dan tanpa kesimpulan buatan. */
function teksWhatsApp(isi: Isi, kab: string, prov: string, dibuat: string) {
  const baris = [`*Ringkasan situasi ${kab}, ${prov}*`, `Disusun ${dibuat}`, ""];
  if (isi.gunung.length === 0) {
    baris.push("Gunung api: tidak ada yang dipantau PVMBG di kabupaten ini.");
  } else {
    baris.push("*Gunung api*");
    for (const g of isi.gunung) {
      baris.push(`- ${g.nama}: ${g.level.teks}${g.berlakuSejak ? ` (sejak ${tanggalResmi(g.berlakuSejak)})` : ""}`);
      const butir = g.level.angka >= 2 ? butirRekomendasi(g.laporanTerakhir.rekomendasiHtml) : null;
      butir?.forEach((t, i) => baris.push(`  ${i + 1}. ${t}`));
    }
  }
  baris.push("", "*Gerakan tanah*");
  if (isi.wilayah.gerakanTanahTerbaru.length === 0) baris.push("- Belum ada tanggapan PVMBG di daftar terbaru.");
  for (const t of isi.wilayah.gerakanTanahTerbaru) {
    baris.push(`- Kec. ${hurufJudul(t.kecamatan)}, ${waktuResmi(t.waktu)}${t.kerentanan ? `, kerentanan ${t.kerentanan}` : ""}`);
  }
  baris.push("", "*Nomor penting*");
  for (const k of [isi.kontak?.bpbdKabupaten, isi.kontak?.bpbdProvinsi]) {
    if (k?.telepon) baris.push(`- ${k.nama}: ${k.telepon}`);
  }
  baris.push("- Darurat: 112 (bebas pulsa)");
  baris.push(
    "",
    "Sumber: MAGMA Indonesia, PVMBG. Lentera Bumi bukan kanal peringatan resmi; ikuti arahan BPBD dan petugas setempat.",
  );
  return baris.join("\n");
}
