"use client";

import type { MawarAbu as DataMawarAbu } from "@/kontrak";
import { api } from "@/klien/api";
import { useData } from "@/klien/useData";
import { Atribusi } from "@/komponen/Atribusi";
import css from "./pengamatan.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";

/** Delapan mata angin searah jarum jam dari utara. */
const ARAH = ["Utara", "Timur Laut", "Timur", "Tenggara", "Selatan", "Barat Daya", "Barat", "Barat Laut"] as const;

const NAMA_WARNA = { GREEN: "Hijau", YELLOW: "Kuning", ORANGE: "Oranye", RED: "Merah" } as const;

// timeZone UTC: tanggal kalender "YYYY-MM-DD" diurai sebagai tengah malam UTC dan tidak boleh bergeser hari.
const formatTanggal = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const tanggal = (t: string) => {
  const d = new Date(`${t}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? t : formatTanggal.format(d);
};

/**
 * Mawar abu (kontrak v0.3): arah sebaran abu yang tercatat di VONA setahun terakhir.
 * Hanya menghitung catatan resmi; tidak menebak arah abu berikutnya.
 */
export function MawarAbu({ kode }: { kode: string }) {
  const data = useData(() => api.gunungApi.mawarAbu(kode), `mawar-abu:${kode}`);
  // Bagian tambahan: bila gagal atau belum ada VONA, halaman tetap utuh tanpa bagian ini.
  if (data.status !== "berhasil") return null;
  const m = data.hasil.data;
  if (m.totalVona === 0) return null;
  const adaArah = m.distribusiArah.some((a) => (ARAH as readonly string[]).includes(a.arah) && a.jumlah > 0);

  return (
    <section aria-labelledby="judul-mawar-abu" className={css.bagian}>
      <div className={css.kepalaBagian}>
        <JudulPerKata id="judul-mawar-abu" className={css.judulBagian}>
          {"Arah sebaran abu tercatat"}
        </JudulPerKata>
        <p className={css.ket}>
          Dihitung dari {m.totalVona} VONA {m.nama}, {tanggal(m.periodeMulai)} sampai {tanggal(m.periodeSelesai)}. Ini
          catatan sejarah, bukan prakiraan arah abu berikutnya; arah abu bergantung pada angin saat letusan.
        </p>
      </div>
      <div className={css.tataMawar}>
        <div className={css.panel}>
          {adaArah ? (
            <Mawar m={m} />
          ) : (
            <p className={css.kosong}>
              Laporan VONA pada periode ini tidak mencantumkan arah sebaran abu, jadi diagram arah tidak dibuat.
            </p>
          )}
        </div>
        <div className={css.panel}>
          <h3 className={css.judulPanel}>Jumlah VONA per arah</h3>
          <ul className={css.daftarArah}>
            {m.distribusiArah.map((a) => (
              <li key={a.arah}>
                <span>{a.arah}</span>
                <span className={css.angkaArah}>{a.jumlah}</span>
              </li>
            ))}
          </ul>
          <h3 className={css.judulPanel}>Kode warna penerbangan</h3>
          <p className={css.ket}>
            {m.distribusiWarna
              .filter((w) => w.jumlah > 0)
              .map((w) => `${NAMA_WARNA[w.warna]} ${w.jumlah}`)
              .join(" · ")}
            . Kode warna penerbangan berbeda dengan level gunung api.
          </p>
        </div>
      </div>
      <Atribusi meta={data.hasil.meta} ringkas />
    </section>
  );
}

/** Diagram mawar: satu kelopak per arah, panjangnya sebanding jumlah VONA. Padanan teksnya di daftar samping. */
function Mawar({ m }: { m: DataMawarAbu }) {
  const jumlah = new Map(m.distribusiArah.map((a) => [a.arah, a.jumlah]));
  const terbesar = Math.max(1, ...ARAH.map((a) => jumlah.get(a) ?? 0));
  const pusat = 110;
  const jariMaks = 88;
  return (
    <svg className={css.mawar} viewBox="0 0 220 220" role="img" aria-label={`Mawar arah abu ${m.nama}. Rincian di daftar.`}>
      {[0.33, 0.66, 1].map((r) => (
        <circle key={r} cx={pusat} cy={pusat} r={jariMaks * r} className={css.mawarCincin} />
      ))}
      {ARAH.map((arah, i) => {
        const n = jumlah.get(arah) ?? 0;
        if (n === 0) return null;
        const r = 10 + (jariMaks - 10) * (n / terbesar);
        const sudut = (i * 45 * Math.PI) / 180;
        const lebar = (17 * Math.PI) / 180;
        const titik = (s: number) => `${pusat + r * Math.sin(s)},${pusat - r * Math.cos(s)}`;
        return (
          <path
            key={arah}
            d={`M${pusat},${pusat} L${titik(sudut - lebar)} A${r},${r} 0 0 1 ${titik(sudut + lebar)} Z`}
            className={css.mawarKelopak}
          />
        );
      })}
      {(["U", "T", "S", "B"] as const).map((h, i) => {
        const sudut = (i * 90 * Math.PI) / 180;
        return (
          <text
            key={h}
            x={pusat + 102 * Math.sin(sudut)}
            y={pusat - 102 * Math.cos(sudut) + 4}
            textAnchor="middle"
            className={css.mawarHuruf}
          >
            {h}
          </text>
        );
      })}
    </svg>
  );
}
