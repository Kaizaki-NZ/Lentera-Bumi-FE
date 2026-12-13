import { Database, ExternalLink } from "lucide-react";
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
 * Tautan "Lihat di MAGMA" berasal dari API, jadi hanya dipasang bila https dan mengarah
 * ke domain ESDM (magma.esdm.go.id, vsi.esdm.go.id, dan sejenisnya). Alamat lain diabaikan.
 */
function tautanEsdm(u: string | null) {
  if (!u) return null;
  try {
    const url = new URL(u);
    const hostEsdm =
      url.hostname === "esdm.go.id" || url.hostname.endsWith(".esdm.go.id");
    return url.protocol === "https:" && hostEsdm ? url.href : null;
  } catch {
    return null;
  }
}

/** Tautan "Lihat di MAGMA" untuk bar atribusi buatan halaman sendiri; hanya https ke domain ESDM. */
export function TautanMagma({ href }: { href: string | null | undefined }) {
  const tautan = tautanEsdm(href ?? null);
  if (!tautan) return null;
  return (
    <>
      {" "}
      <a className={css.tautan} href={tautan} target="_blank" rel="noopener noreferrer">
        Lihat di MAGMA
        <ExternalLink size={14} aria-hidden="true" />
        <span className="sr-only">(membuka tab baru)</span>
      </a>
    </>
  );
}

/**
 * Label data basi. Setelah API key MAGMA dinonaktifkan (arahan panitia 13 Des 2026), backend menyajikan
 * arsip data resmi terakhir dengan `meta.basi: true`; label ini membuatnya jelas bukan data terkini.
 */
export const LABEL_ARSIP = "Data lama · Arsip snapshot";
export const KETERANGAN_ARSIP =
  "Menampilkan arsip data resmi terakhir karena koneksi ke API MAGMA terbatas. Bukan kondisi terkini.";

/**
 * Atribusi wajib di setiap tampilan data (PRD R2): sumber, waktu, label "Data lama",
 * dan pernyataan bukan kanal resmi. Pakai di dalam komponen klien agar zona waktu
 * mengikuti perangkat warga. `ringkas` hanya menulis sumber dan waktu, untuk bagian di dalam
 * halaman yang sudah punya atribusi lengkap di bawahnya.
 */
export function Atribusi({
  meta,
  ringkas = false,
}: {
  meta: Meta;
  ringkas?: boolean;
}) {
  const waktu = tampilkan(meta.diperbaruiSumber) ?? tampilkan(meta.diambil);
  const tautan = tautanEsdm(meta.tautanSumber);
  if (!ringkas) {
    // Atribusi/Sumber (Figma 10:316): bar pasir dengan ikon basis data, satu kalimat, dan chip status.
    return (
      <footer className={css.bar}>
        <Database size={18} aria-hidden="true" className={css.ikon} />
        <p className={css.barTeks}>
          Sumber: {meta.sumber}
          {waktu && <> · diperbarui {waktu}</>}. Lentera Bumi bukan kanal
          peringatan resmi PVMBG.{" "}
          {meta.basi && <>{KETERANGAN_ARSIP} </>}
          {tautan && (
            <a
              className={css.tautan}
              href={tautan}
              target="_blank"
              rel="noopener noreferrer"
            >
              Lihat di MAGMA
              <ExternalLink size={14} aria-hidden="true" />
              <span className="sr-only">(membuka tab baru)</span>
            </a>
          )}{" "}
          <Link href="/tentang-data" className={css.tautanTentang}>
            Tentang data ini
          </Link>
        </p>
        {MODE_TIRUAN && <span className={css.chip}>Data tiruan</span>}
        {meta.basi && (
          <span className={css.chip} title={KETERANGAN_ARSIP}>
            {LABEL_ARSIP}
          </span>
        )}
      </footer>
    );
  }
  return (
    <footer className={css.atribusi}>
      <p className={css.baris}>
        {MODE_TIRUAN && <span className={css.tiruan}>Data tiruan</span>}
        {meta.basi && (
          <span className={css.lama} title={KETERANGAN_ARSIP}>
            {LABEL_ARSIP}
          </span>
        )}
        <span>
          Sumber: {meta.sumber}
          {waktu && <> · diperbarui {waktu}</>}
        </span>
        {tautan && (
          <a
            className={css.tautan}
            href={tautan}
            target="_blank"
            rel="noopener noreferrer"
          >
            Lihat di MAGMA
            <ExternalLink size={14} aria-hidden="true" />
            <span className="sr-only">(membuka tab baru)</span>
          </a>
        )}
      </p>
    </footer>
  );
}
