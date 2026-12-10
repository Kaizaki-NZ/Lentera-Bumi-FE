import type { GunungApiRingkas } from "@/kontrak";
import { posisi } from "./data";
import css from "./beranda.module.css";

const GAMBAR = {
  gelap: { src: "/gambar/daratan-gelap.svg", w: 792.94, h: 276.34 },
  terang: { src: "/gambar/daratan-terang.svg", w: 715.844, h: 248.416 },
} as const;

/**
 * Peta/Indonesia statis dari desain + Map/Penanda dari koordinat MAGMA.
 * Ukuran penanda naik bersama level; level III–IV diberi halo yang berdenyut.
 * Hanya hiasan: informasi yang sama tertulis di kartu dan daftar sebelahnya.
 */
export function PetaTitik({
  gunung,
  nada,
  children,
}: {
  gunung: GunungApiRingkas[];
  nada: keyof typeof GAMBAR;
  children?: React.ReactNode;
}) {
  const g = GAMBAR[nada];
  const urut = [...gunung].sort((a, b) => a.level.angka - b.level.angka);
  return (
    <div className={css.peta} data-nada={nada}>
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG statis dari desain */}
      <img src={g.src} width={g.w} height={g.h} alt="" className={css.petaDarat} aria-hidden="true" />
      {urut.map((v) => {
        const { x, y } = posisi(v.titik.lat, v.titik.lng);
        return (
          <span
            key={v.kode ?? v.nama}
            className={css.penanda}
            data-level={v.level.angka}
            style={{ left: `${x}%`, top: `${y}%` }}
            aria-hidden="true"
          />
        );
      })}
      {children}
    </div>
  );
}
