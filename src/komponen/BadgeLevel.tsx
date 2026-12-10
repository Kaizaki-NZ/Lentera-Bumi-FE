import type { Level } from "@/kontrak";
import { ROMAWI } from "@/klien/format";
import css from "./BadgeLevel.module.css";

/** Badge/Level dari sistem desain: angka romawi di lingkaran berwarna, lalu nama level. Warna hanya penguat. */
export function BadgeLevel({ level }: { level: Level }) {
  return (
    <span className={css.badge} data-level={level.angka}>
      <span className={css.angka} aria-hidden="true">
        {ROMAWI[level.angka]}
      </span>
      Level {ROMAWI[level.angka]} · {level.label}
    </span>
  );
}
