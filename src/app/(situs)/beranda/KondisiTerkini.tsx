"use client";

import { ArrowRight, Database, Waves } from "lucide-react";
import Link from "next/link";
import { gabungMeta, metaDari } from "@/klien/meta";
import { useData } from "@/klien/useData";
import { TautanMagma, LABEL_ARSIP } from "@/komponen/Atribusi";
import { hari, jam, kedalaman, magnitudo, rapikanLokasi } from "../gempa/format-gempa";
import { diAtasNormal, jamDiperbarui, muatGempa, muatGunung, waktuLengkap } from "./data";
import { KartuGunungApi } from "./KartuGunungApi";
import css from "./beranda.module.css";

const SEHARI_MS = 86_400_000;

/** Kondisi terkini: Kartu/Gunung Api di atas Normal, Baris/Gempa, dan Atribusi/Sumber. */
export function KondisiTerkini() {
  const gunung = useData(muatGunung, "gunung:semua");
  const gempa = useData(muatGempa, "gempa:halaman-1");
  // Bar atribusi mewakili gunung api dan gempa: "Data lama" bila salah satunya basi.
  const metaGabung = gabungMeta([metaDari(gunung), metaDari(gempa)]);

  const jamGunung =
    gunung.status === "berhasil" ? jamDiperbarui(gunung.hasil.meta.diperbaruiSumber ?? gunung.hasil.meta.diambil) : null;

  // Gempa 24 jam terakhir bila ada; bila tidak, gempa terbaru, dan judulnya ikut jujur.
  // Patokan "24 jam" = waktu data diambil server, agar render tetap murni.
  const semuaGempa = gempa.status === "berhasil" ? gempa.hasil.data.item : [];
  const patokan = gempa.status === "berhasil" ? new Date(gempa.hasil.meta.diambil).getTime() : NaN;
  const dalam24 = semuaGempa.filter((e) => {
    const t = e.waktuKejadian.iso ? new Date(e.waktuKejadian.iso).getTime() : NaN;
    return Number.isFinite(t) && Number.isFinite(patokan) && patokan - t <= SEHARI_MS;
  });
  const barisGempa = (dalam24.length ? dalam24 : semuaGempa).slice(0, 4);

  return (
    <>
      <div className={css.kondisiTata}>
        <div className={css.kondisiKiri}>
          <div className={css.kondisiKepala}>
            <h3 className={css.labelKuat}>Gunung api berstatus di atas normal</h3>
            <Link href="/gunung-api" className={css.tautanKecil}>
              Lihat semua <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          {gunung.status === "memuat" && <div className={css.kerangkaKotak} aria-busy="true" aria-label="Memuat gunung api" />}
          {gunung.status === "gagal" && <Gagal pesan={gunung.galat.message} ulangi={gunung.ulangi} />}
          {gunung.status === "berhasil" && (
            <ul className={css.kartuGunungDaftar} data-kartu-grup>
              {diAtasNormal(gunung.hasil.data)
                .slice(0, 4)
                .map((g) => (
                  <li key={g.kode ?? g.nama}>
                    <KartuGunungApi g={g} waktu={jamGunung} />
                  </li>
                ))}
            </ul>
          )}
        </div>

        <div className={css.kondisiKanan}>
          <div className={css.kondisiKepala}>
            <h3 className={css.labelKuat}>{dalam24.length || gempa.status !== "berhasil" ? "Gempa bumi 24 jam terakhir" : "Gempa bumi terbaru"}</h3>
            <Link href="/gempa" className={css.tautanKecil}>
              Lihat semua <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          {gempa.status === "memuat" && <div className={css.kerangkaKotak} aria-busy="true" aria-label="Memuat gempa" />}
          {gempa.status === "gagal" && <Gagal pesan={gempa.galat.message} ulangi={gempa.ulangi} />}
          {gempa.status === "berhasil" && (
            <ul className={css.barisGempaDaftar}>
              {barisGempa.map((e) => (
                <li key={e.id}>
                  <Link href={`/gempa/${encodeURIComponent(e.id)}`} className={css.barisGempa}>
                    <span className={css.magnitudo} aria-hidden="true">
                      <span>{magnitudo(e.magnitudo)}</span>
                      <small>M</small>
                    </span>
                    <span className={css.barisGempaIsi}>
                      <span className={css.labelKuat}>
                        <span className="sr-only">Magnitudo {magnitudo(e.magnitudo)}, </span>
                        {rapikanLokasi(e.kotaTerdekat || e.lokasi)}
                      </span>
                      <span className={css.kecil}>
                        Kedalaman {kedalaman(e.kedalamanKm)} ·{" "}
                        {e.intensitasMmi ? `dirasakan ${e.intensitasMmi}` : "intensitas tidak dilaporkan"}
                      </span>
                    </span>
                    <span className={css.barisGempaKanan}>
                      <span className={css.monoData}>
                        {hari(e.waktuKejadian)} · {jam(e.waktuKejadian)}
                      </span>
                      <span className={css.pilTsunami} data-berpotensi={e.berpotensiTsunami || undefined}>
                        <Waves size={14} aria-hidden="true" />
                        {e.berpotensiTsunami ? "Berpotensi tsunami" : "Tidak berpotensi tsunami"}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className={css.atribusiSumber}>
        <Database size={18} aria-hidden="true" />
        <p>
          Sumber: MAGMA Indonesia, PVMBG
          {metaGabung &&
            ` · diperbarui ${waktuLengkap(metaGabung.diperbaruiSumber ?? metaGabung.diambil)?.replace(" · ", ", ") ?? ""}`}
          . Lentera Bumi bukan kanal peringatan resmi PVMBG.
          <TautanMagma href={metaGabung?.tautanSumber} />
        </p>
        {metaGabung?.basi && <span className={css.chipGaris}>{LABEL_ARSIP}</span>}
      </div>
    </>
  );
}

/** Kartu/Gunung Api: badge + waktu, nama, wilayah · elevasi, garis, lalu rekomendasi resmi terakhir. */
function Gagal({ pesan, ulangi }: { pesan: string; ulangi: () => void }) {
  return (
    <div className={css.gagal} role="alert">
      <p>{pesan}</p>
      <button type="button" className={css.tombolTeks} onClick={ulangi}>
        Coba lagi
      </button>
    </div>
  );
}
