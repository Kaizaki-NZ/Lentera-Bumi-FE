import type { GunungApiRingkas } from "@/kontrak";
import { posisi } from "./data";
import css from "./beranda.module.css";

const GAMBAR = {
  gelap: { src: "/gambar/daratan-gelap.svg", w: 792.94, h: 276.34 },
  terang: { src: "/gambar/daratan-terang.svg", w: 715.844, h: 248.416 },
} as const;

/**
 * Peta/Indonesia statis: daratan dari desain + penanda gunung api dari koordinat MAGMA.
 * Warna dan ukuran penanda mengikuti level; level III–IV diberi lingkar berdenyut.
 * Hanya hiasan: informasi yang sama tertulis di kartu dan daftar sebelahnya.
 */
export function PetaTitik({ gunung, nada }: { gunung: GunungApiRingkas[]; nada: keyof typeof GAMBAR }) {
  const g = GAMBAR[nada];
  const urut = [...gunung].sort((a, b) => a.level.angka - b.level.angka);
  return (
    <div className={css.peta} data-nada={nada} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG statis dari desain */}
      <img src={g.src} width={g.w} height={g.h} alt="" className={css.petaDarat} />
      {urut.map((v) => {
        const { x, y } = posisi(v.titik.lat, v.titik.lng);
        return (
          <span
            key={v.kode ?? v.nama}
            className={css.penanda}
            data-level={v.level.angka}
            style={{ left: `${x}%`, top: `${y}%` }}
          />
        );
      })}
    </div>
  );
}
