import type { CSSProperties } from "react";
import css from "./SkalaLevel.module.css";

const NAMA = ["Normal", "Waspada", "Siaga", "Awas"] as const;
const WARNA = ["var(--status-normal)", "var(--status-waspada)", "var(--status-siaga)", "var(--status-awas)"];

/**
 * Skala level dalam satu batang: empat warna resmi PVMBG, lebar sebanding jumlah gunung per level.
 * Warna hanya penguat; jumlah per level selalu ditulis sebagai teks (legenda), jadi tetap terbaca tanpa warna.
 */
export function SkalaLevel({ jumlah, legenda = true }: { jumlah: [number, number, number, number]; legenda?: boolean }) {
  const total = jumlah.reduce((a, b) => a + b, 0);
  return (
    <div className={css.skala}>
      <div className={css.batang} aria-hidden="true">
        {jumlah.map((n, i) =>
          n > 0 ? (
            <span
              key={NAMA[i]}
              className={css.ruas}
              // Ruas kecil tetap terlihat: lebar minimum 6px.
              style={{ "--warna": WARNA[i], flexGrow: n, flexBasis: total ? "6px" : 0 } as CSSProperties}
            />
          ) : null,
        )}
      </div>
      {legenda && (
        <ul className={css.legenda}>
          {jumlah.map((n, i) => (
            <li key={NAMA[i]} style={{ "--warna": WARNA[i] } as CSSProperties}>
              <span className={css.titik} aria-hidden="true" />
              {NAMA[i]} <span className={css.angka}>{n}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
