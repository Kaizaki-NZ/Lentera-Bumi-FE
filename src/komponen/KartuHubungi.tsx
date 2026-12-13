"use client";

import { ExternalLink, MessageCircle, Phone } from "lucide-react";
import type { KontakLembaga } from "@/kontrak";
import { api } from "@/klien/api";
import { sekali } from "@/klien/sekali";
import { useData } from "@/klien/useData";
import css from "./KartuHubungi.module.css";

/**
 * Nomor darurat 112 dan nomor BPBD kabupaten/provinsi dari direktori backend (`GET /api/darurat/kontak`,
 * sumber: situs resmi .go.id dan BNPB), sama dengan tab Rumah dan Ringkasan Situasi. Bila kabupaten belum
 * ada di direktori atau endpoint gagal, tetap ada 112 dan tautan pencarian kontak BPBD.
 */
export function KartuHubungi({ kabupaten, provinsi }: { kabupaten?: string; provinsi?: string }) {
  const kunci = `kontak:${kabupaten ?? ""}:${provinsi ?? ""}`;
  const data = useData(
    async () => (kabupaten || provinsi ? (await sekali(kunci, () => api.darurat.kontak({ kabupaten, provinsi }))).data : null),
    kunci,
  );
  const hasil = data.status === "berhasil" ? data.hasil : null;
  const bpbd = [hasil?.bpbdKabupaten, hasil?.bpbdProvinsi].filter((k): k is KontakLembaga => Boolean(k));
  const cari =
    kabupaten && !hasil?.bpbdKabupaten
      ? `https://www.google.com/search?q=${encodeURIComponent(`kontak BPBD ${kabupaten}`)}`
      : null;

  return (
    <section className={css.kartu} aria-labelledby="judul-hubungi">
      <h2 id="judul-hubungi" className={css.judul}>
        <Phone size={20} aria-hidden="true" /> Hubungi
      </h2>
      <a className={css.nomor} href="tel:112">
        112
      </a>
      <p className={css.ket}>Darurat nasional, bisa ditelepon tanpa pulsa.</p>
      {bpbd.map((k) => (
        <div key={k.nama} className={css.lembaga}>
          <p className={css.lembagaNama}>{k.nama}</p>
          <p className={css.ket}>{k.catatan}</p>
          <p className={css.lembagaAksi}>
            {k.teleponTel && (
              <a className={css.tautan} href={`tel:${k.teleponTel}`}>
                <Phone size={14} aria-hidden="true" /> {k.telepon}
              </a>
            )}
            {k.whatsappWa && (
              <a className={css.tautan} href={`https://wa.me/${k.whatsappWa}`} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={14} aria-hidden="true" /> WhatsApp
                <span className="sr-only"> {k.nama} (membuka tab baru)</span>
              </a>
            )}
          </p>
        </div>
      ))}
      {hasil && bpbd.length > 0 && <p className={css.ket}>Sumber nomor: {hasil.sumberDirektori}.</p>}
      {cari && (
        <a className={css.tautan} href={cari} target="_blank" rel="noopener noreferrer">
          Cari kontak BPBD {kabupaten}
          <ExternalLink size={14} aria-hidden="true" />
          <span className="sr-only">(membuka tab baru)</span>
        </a>
      )}
    </section>
  );
}
