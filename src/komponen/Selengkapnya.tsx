import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import css from "./Selengkapnya.module.css";

/**
 * Teks pelengkap yang dilipat (arah less-is-more, Des 2026). Yang terlihat pertama hanya judul, angka, dan ikon;
 * penjelasan panjang tetap ada di balik "Selengkapnya". Memakai <details> bawaan: jalan tanpa JavaScript,
 * bisa dibuka dengan keyboard, dan dibaca pembaca layar.
 */
export function Selengkapnya({
  children,
  label = "Selengkapnya",
  className,
}: {
  children: ReactNode;
  label?: string;
  className?: string;
}) {
  return (
    <details className={`${css.lipat} ${className ?? ""}`}>
      <summary className={css.ringkas}>
        {label}
        <ChevronDown size={16} aria-hidden="true" className={css.panah} />
      </summary>
      <div className={css.isi}>{children}</div>
    </details>
  );
}
