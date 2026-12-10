import type { Level } from "@/kontrak";
import { ROMAWI } from "@/klien/format";
import css from "./LabelLevel.module.css";

/** Label level gunung api. Selalu menulis level dan namanya; warna hanya penguat. */
export function LabelLevel({ level }: { level: Level }) {
  return (
    <span className={css.label} data-level={level.angka}>
      <span className={css.titik} aria-hidden="true" />
      Level {ROMAWI[level.angka]} · {level.label}
    </span>
  );
}
