import type { Level } from "@/kontrak";
import css from "./LabelLevel.module.css";

const ANGKA_ROMAWI = { 1: "I", 2: "II", 3: "III", 4: "IV" } as const;

/** Label level gunung api. Selalu menulis level dan namanya; warna hanya penguat. */
export function LabelLevel({ level }: { level: Level }) {
  return (
    <span className={css.label} data-level={level.angka}>
      <span className={css.titik} aria-hidden="true" />
      Level {ANGKA_ROMAWI[level.angka]} · {level.label}
    </span>
  );
}
