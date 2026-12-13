"use client";

import { Check, Copy, Share2, Users } from "lucide-react";
import { useState } from "react";
import type { HasilCekTitik, HasilTitikAman, Meta } from "@/kontrak";
import { ROMAWI, hurufJudul, jarak } from "@/klien/format";
import css from "./cek-lokasi.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";

const formatWaktu = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZoneName: "short",
});

function waktu(iso: string | null) {
  if (!iso) return null;
  const t = new Date(iso);
  return Number.isNaN(t.getTime()) ? null : formatWaktu.format(t);
}

/**
 * Teks Kartu Siaga. Hanya menyalin status resmi apa adanya; tidak pernah memuat koordinat,
 * karena teks ini bisa diteruskan ke grup mana pun.
 */
export function teksKartuSiaga(hasil: HasilCekTitik, meta: Meta, titikAman: HasilTitikAman | null, dariPeta: boolean) {
  const kab = hurufJudul(hasil.kabupaten);
  const krb = hasil.krb;
  const gunung = krb?.gunung ?? null;
  const terdekat = hasil.gunungTerdekat[0];
  const baris: string[] = [
    "KARTU SIAGA KELUARGA (Lentera Bumi)",
    `${dariPeta ? "Titik yang dicek" : "Lokasi kami"}: ${kab}, ${hurufJudul(hasil.provinsi)}`,
    "",
    "Zona resmi PVMBG di titik ini:",
    `- Gunung api: ${krb ? `KRB ${ROMAWI[krb.tingkat]} ${gunung?.nama ?? ""}`.trim() : "di luar KRB yang dipetakan"}`,
    `- Gerakan tanah: ${hasil.gerakanTanah ? `kerentanan ${hasil.gerakanTanah.tingkat.toLowerCase()}` : "di luar zona yang dipetakan"}`,
    `- Gempa bumi: ${hasil.gempa?.kelas ?? "di luar zona yang dipetakan"}`,
    `- Tsunami: ${hasil.tsunami ? `rawan ${hasil.tsunami.tingkat.toLowerCase()}` : "di luar zona yang dipetakan"}`,
  ];
  const g = gunung ?? terdekat ?? null;
  if (g) {
    const km = !gunung && terdekat ? `, ${jarak(terdekat.jarakKm)}` : "";
    baris.push("", `Status ${g.nama}${km}: ${g.level.teks}`);
  }
  if (titikAman) {
    const t = titikAman.tujuanUtama;
    const r = titikAman.ruteUtama;
    const lewat = r.sumberRouting === "garis-kompas" ? `${jarak(t.jarakGarisLurusKm)} garis lurus` : `${jarak(r.jarakKm)} lewat jalan`;
    baris.push(
      "",
      `Titik kumpul pilihan: ${t.nama}, arah ${t.arahKompas}, ${lewat}.`,
      `Sektor aman: ${titikAman.sektorAman.arahUtama}.`,
      "(Alat bantu, bukan jalur evakuasi resmi BPBD/BNPB. Ikuti rambu dan arahan petugas.)",
    );
  }
  baris.push(
    "",
    `Darurat: 112 (bebas pulsa) · BPBD ${kab}`,
    `Sumber: ${meta.sumber}${waktu(meta.diperbaruiSumber ?? meta.diambil) ? `, diperbarui ${waktu(meta.diperbaruiSumber ?? meta.diambil)}` : ""}${meta.basi ? " (data lama)" : ""}.`,
    "Lentera Bumi bukan kanal peringatan resmi PVMBG. Cek status terbaru sebelum bertindak.",
  );
  if (typeof window !== "undefined") baris.push(`${window.location.origin}/cek-lokasi`);
  return baris.join("\n");
}

type Props = {
  hasil: HasilCekTitik;
  meta: Meta;
  titikAman: HasilTitikAman | null;
  dariPeta: boolean;
};

/** Kartu Siaga Keluarga: ringkasan siap salin atau bagikan ke grup keluarga dan RT. */
export function KartuSiaga({ hasil, meta, titikAman, dariPeta }: Props) {
  const [status, setStatus] = useState<"" | "tersalin" | "gagal">("");
  const teks = teksKartuSiaga(hasil, meta, titikAman, dariPeta);
  const bisaBagikan = typeof navigator !== "undefined" && typeof navigator.share === "function";

  async function salin() {
    try {
      await navigator.clipboard.writeText(teks);
      setStatus("tersalin");
    } catch {
      setStatus("gagal");
    }
  }

  async function bagikan() {
    try {
      await navigator.share({ title: "Kartu Siaga Keluarga", text: teks });
    } catch {
      // Warga menutup lembar bagikan; tidak perlu pesan.
    }
  }

  return (
    <section className={`${css.kartu} ${css.kartuPenuh}`} aria-labelledby="judul-kartu-siaga">
      <JudulPerKata id="judul-kartu-siaga" className={css.kartuJudul} ikon={<Users size={20} aria-hidden="true" />}>
        {"Kartu Siaga Keluarga"}
      </JudulPerKata>
      <p className={css.kartuKet}>
        Pesan siap kirim ke grup keluarga. Tanpa koordinat.
        {titikAman ? " Sudah berisi titik aman." : ""}
      </p>
      <div className={css.aksiSiaga}>
        <button type="button" className={css.tombolUtama} onClick={salin}>
          {status === "tersalin" ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
          {status === "tersalin" ? "Tersalin" : "Salin teks"}
        </button>
        {bisaBagikan ? (
          <button type="button" className={css.tombolKedua} onClick={bagikan}>
            <Share2 size={18} aria-hidden="true" /> Bagikan
          </button>
        ) : (
          <a
            className={css.tombolKedua}
            href={`https://wa.me/?text=${encodeURIComponent(teks)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Share2 size={18} aria-hidden="true" /> Kirim lewat WhatsApp
            <span className="sr-only">(membuka tab baru)</span>
          </a>
        )}
      </div>
      <details className={css.lipat}>
        <summary>Lihat isi pesan</summary>
        <pre className={css.teksSiaga} tabIndex={0} aria-label="Isi Kartu Siaga">
          {teks}
        </pre>
      </details>
      <p className="sr-only" role="status">
        {status === "tersalin" ? "Kartu Siaga tersalin." : status === "gagal" ? "Gagal menyalin. Pilih teksnya lalu salin manual." : ""}
      </p>
    </section>
  );
}
