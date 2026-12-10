import { ExternalLink } from "lucide-react";
import Link from "next/link";
import type { Meta } from "@/kontrak";
import { MODE_TIRUAN } from "@/klien/api";
import css from "./Atribusi.module.css";

const formatWaktu = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZoneName: "short",
});

function tampilkan(iso: string | null) {
  if (!iso) return null;
  const t = new Date(iso);
  return Number.isNaN(t.getTime()) ? null : formatWaktu.format(t);
}

/**
 * Atribusi wajib di setiap tampilan data (PRD R2): sumber, waktu, label "Data lama",
 * dan pernyataan bukan kanal resmi. Pakai di dalam komponen klien agar zona waktu
 * mengikuti perangkat warga.
 */
export function Atribusi({ meta }: { meta: Meta }) {
  const waktu = tampilkan(meta.diperbaruiSumber) ?? tampilkan(meta.diambil);
  return (
    <footer className={css.atribusi}>
      <p className={css.baris}>
        {MODE_TIRUAN && <span className={css.tiruan}>Data tiruan</span>}
        {meta.basi && <span className={css.lama}>Data lama</span>}
        <span>
          Sumber: {meta.sumber}
          {waktu && <> · diperbarui {waktu}</>}
        </span>
        {meta.tautanSumber && (
          <a className={css.tautan} href={meta.tautanSumber} target="_blank" rel="noopener noreferrer">
            Lihat di MAGMA
            <ExternalLink size={14} aria-hidden="true" />
            <span className="sr-only">(membuka tab baru)</span>
          </a>
        )}
      </p>
      <p className={css.catatan}>
        Bukan kanal peringatan resmi PVMBG. Selalu ikuti arahan BPBD setempat.{" "}
        <Link href="/tentang-data" className={css.tautanTentang}>
          Tentang data ini
        </Link>
      </p>
    </footer>
  );
}
