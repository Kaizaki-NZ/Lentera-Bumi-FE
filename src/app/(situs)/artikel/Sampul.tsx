import { Activity, BookOpen, Mountain, ShieldCheck } from "lucide-react";
import { IkonLongsor } from "@/komponen/IkonLongsor";
import type { BahayaArtikel } from "./konten";
import css from "./artikel.module.css";

const IKON = { gunung: Mountain, gempa: Activity, longsor: IkonLongsor, umum: ShieldCheck } as const;

/** Sampul tanpa foto: lingkaran konsentris dengan satu titik, seperti di desain. Nada dipilih dari urutan. */
export function Sampul({ bahaya, nada, besar = false }: { bahaya: BahayaArtikel; nada: number; besar?: boolean }) {
  const Ikon = bahaya === "umum" && nada % 2 ? BookOpen : IKON[bahaya];
  return (
    <div className={css.sampul} data-nada={nada % 3} data-besar={besar || undefined} aria-hidden="true">
      <span className={css.sampulTitik} />
      <Ikon size={besar ? 26 : 22} className={css.sampulIkon} />
    </div>
  );
}
