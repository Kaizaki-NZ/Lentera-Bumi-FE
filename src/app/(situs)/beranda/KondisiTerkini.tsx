"use client";

import { ArrowRight, Database, Waves } from "lucide-react";
import Link from "next/link";
import { hurufJudul } from "@/klien/format";
import { useData } from "@/klien/useData";
import { BadgeLevel } from "@/komponen/BadgeLevel";
import { Atribusi } from "@/komponen/Atribusi";
import { hari, jam, kedalaman, magnitudo, rapikanLokasi } from "../gempa/format-gempa";
import { diAtasNormal, muatGempa, muatGunung } from "./data";
import css from "./beranda.module.css";

/** Kondisi terkini: empat gunung api di atas Normal dan empat kajian gempa terbaru. */
export function KondisiTerkini() {
  const gunung = useData(muatGunung, "gunung:semua");
  const gempa = useData(muatGempa, "gempa:halaman-1");

  return (
    <>
      <div className={css.kondisiTata}>
        <div className={css.kondisiKolom}>
          <div className={css.kondisiKepala}>
            <h3 className={css.judulS}>Gunung api berstatus di atas Normal</h3>
            <Link href="/gunung-api" className={css.tautanPanah}>
              Lihat semua <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
          {gunung.status === "memuat" && <div className={css.kerangkaKotak} aria-busy="true" aria-label="Memuat gunung api" />}
          {gunung.status === "gagal" && <Gagal pesan={gunung.galat.message} ulangi={gunung.ulangi} />}
          {gunung.status === "berhasil" && (
            <ul className={css.kartuGunungDaftar}>
              {diAtasNormal(gunung.hasil.data)
                .slice(0, 4)
                .map((g) => (
                  <li key={g.kode ?? g.nama}>
                    <Link
                      href={g.kode ? `/gunung-api/${encodeURIComponent(g.kode)}` : "/gunung-api"}
                      className={css.kartuGunung}
                    >
                      <span className={css.kartuGunungAtas}>
                        <BadgeLevel level={g.level} />
                        {g.berlakuSejak && <span className={css.mono}>Sejak {g.berlakuSejak}</span>}
                      </span>
                      <span className={css.judulS}>{g.nama}</span>
                      <span className={css.kecil}>
                        {hurufJudul(g.kabupaten)}, {hurufJudul(g.provinsi)} · {g.elevasi.toLocaleString("id-ID")} mdpl
                      </span>
                      <span className={css.kartuGunungBawah}>
                        Lihat status, radius bahaya, dan rekomendasi <ArrowRight size={16} aria-hidden="true" />
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
          )}
        </div>

        <div className={css.kondisiKolom}>
          <div className={css.kondisiKepala}>
            <h3 className={css.judulS}>Gempa bumi terbaru</h3>
            <Link href="/gempa" className={css.tautanPanah}>
              Lihat semua <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
          {gempa.status === "memuat" && <div className={css.kerangkaKotak} aria-busy="true" aria-label="Memuat gempa" />}
          {gempa.status === "gagal" && <Gagal pesan={gempa.galat.message} ulangi={gempa.ulangi} />}
          {gempa.status === "berhasil" && (
            <ul className={css.barisGempaDaftar}>
              {gempa.hasil.data.item.slice(0, 4).map((e) => (
                <li key={e.id}>
                  <Link href={`/gempa/${encodeURIComponent(e.id)}`} className={css.barisGempa}>
                    <span className={css.magnitudo} aria-hidden="true">
                      {magnitudo(e.magnitudo)}
                      <small>M</small>
                    </span>
                    <span className={css.barisGempaIsi}>
                      <span className={css.barisGempaJudul}>
                        <span className="sr-only">Magnitudo {magnitudo(e.magnitudo)}, </span>
                        {rapikanLokasi(e.kotaTerdekat || e.lokasi)}
                      </span>
                      <span className={css.kecil}>
                        Kedalaman {kedalaman(e.kedalamanKm)}
                        {e.intensitasMmi ? ` · dirasakan ${e.intensitasMmi}` : ""}
                      </span>
                    </span>
                    <span className={css.barisGempaSisi}>
                      <span className={css.mono}>
                        {hari(e.waktuKejadian)} · {jam(e.waktuKejadian)}
                      </span>
                    {e.berpotensiTsunami ? (
                      <span className={css.pil} data-waspada>
                        <Waves size={14} aria-hidden="true" /> Berpotensi tsunami
                      </span>
                    ) : (
                      <span className={css.pil}>
                        <Waves size={14} aria-hidden="true" /> Tidak berpotensi tsunami
                      </span>
                    )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className={css.atribusiPasir}>
        <Database size={18} aria-hidden="true" />
        {gunung.status === "berhasil" ? (
          <Atribusi meta={gunung.hasil.meta} />
        ) : (
          <p>Sumber: MAGMA Indonesia, PVMBG. Bukan kanal peringatan resmi PVMBG.</p>
        )}
      </div>
    </>
  );
}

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
