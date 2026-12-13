import type { GunungApiRingkas } from "@/kontrak";
import { posisi } from "./data";
import css from "./beranda.module.css";

/**
 * Peta Indonesia: relief medan dan garis pantai asli dari Natural Earth 1:10m (domain publik), diwarnai palet
 * krem situs; laut transparan. Dibuat sekali menjadi gambar statis, jadi tidak ada permintaan ke server peta.
 * Batasnya sama dengan posisi() di data.ts.
 */
const GAMBAR = {
  terang: { src: "/gambar/peta-indonesia.webp", w: 1440, h: 542 },
} as const;

/**
 * Peta/Indonesia statis + Map/Penanda dari koordinat MAGMA.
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
      {/* eslint-disable-next-line @next/next/no-img-element -- gambar statis kecil (WebP) */}
      <img
        src={g.src}
        width={g.w}
        height={g.h}
        alt=""
        className={css.petaDarat}
        aria-hidden="true"
        decoding="async"
      />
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
