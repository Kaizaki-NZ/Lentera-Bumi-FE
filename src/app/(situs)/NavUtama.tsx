"use client";

import { ArrowRight, Database, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useId, useRef, useState } from "react";
import css from "./situs.module.css";

/** Tidak ada tautan "Beranda": logo Lentera Bumi di kiri pil sudah menuju Beranda, di desktop maupun HP. */
const TAUTAN = [
  { href: "/peta-risiko", label: "Peta Risiko", aktif: (p: string) => p.startsWith("/peta-risiko") },
  { href: "/gunung-api", label: "Gunung Api", aktif: (p: string) => p.startsWith("/gunung-api") },
  { href: "/gempa", label: "Gempa Bumi", aktif: (p: string) => p.startsWith("/gempa") },
  { href: "/gerakan-tanah", label: "Gerakan Tanah", aktif: (p: string) => p.startsWith("/gerakan-tanah") },
  { href: "/panduan-siaga", label: "Panduan Siaga", aktif: (p: string) => p.startsWith("/panduan-siaga") },
  { href: "/tentang-data", label: "Tentang Data", aktif: (p: string) => p.startsWith("/tentang-data") },
] as const;

/** Tautan di baris pil desktop; "Tentang data" punya tombol sendiri di sisi kanan. */
const TAUTAN_BARIS = TAUTAN.filter((t) => t.href !== "/tentang-data");

/**
 * Nav/Utama di dalam header pil mengambang. Di layar lebar (≥ 1200px) tautan halaman tampil di pil;
 * di bawah itu tautan pindah ke laci yang dibuka tombol menu.
 */
export function NavUtama() {
  const [buka, setBuka] = useState(false);
  const idLaci = useId();
  const akar = useRef<HTMLElement>(null);
  const tombol = useRef<HTMLButtonElement>(null);

  // Tutup dengan Escape (fokus kembali ke tombol) atau ketukan di luar nav.
  useEffect(() => {
    if (!buka) return;
    const tekan = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setBuka(false);
      tombol.current?.focus();
    };
    const ketuk = (e: PointerEvent) => {
      if (!akar.current?.contains(e.target as Node)) setBuka(false);
    };
    document.addEventListener("keydown", tekan);
    document.addEventListener("pointerdown", ketuk);
    return () => {
      document.removeEventListener("keydown", tekan);
      document.removeEventListener("pointerdown", ketuk);
    };
  }, [buka]);

  const tutup = () => setBuka(false);

  return (
    <nav ref={akar} aria-label="Utama" className={css.nav}>
      {/* Path baru diketahui saat runtime; tanpa Suspense, rute dinamis tidak bisa di-prerender. */}
      <Suspense fallback={<DaftarTautan path={null} />}>
        <DaftarTautanAktif />
      </Suspense>
      <div className={css.aksi}>
        <Link href="/tentang-data" className={css.tentangData}>
          <Database size={16} aria-hidden="true" />
          Tentang data
        </Link>
        <Link href="/cek-lokasi" className={css.cta} onClick={tutup} aria-label="Cek lokasi saya">
          <span className={css.ctaPanjang}>Cek lokasi saya</span>
          <span className={css.ctaPendek} aria-hidden="true">
            Cek lokasi
          </span>
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
        <button
          ref={tombol}
          type="button"
          className={css.tombolMenu}
          aria-expanded={buka}
          aria-controls={idLaci}
          aria-label={buka ? "Tutup menu" : "Buka menu"}
          onClick={() => setBuka((b) => !b)}
        >
          {buka ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>
      <div id={idLaci} className={css.laci} hidden={!buka}>
        <Suspense fallback={<DaftarLaci path={null} onPilih={tutup} />}>
          <DaftarLaciAktif onPilih={tutup} />
        </Suspense>
      </div>
    </nav>
  );
}

function DaftarTautanAktif() {
  return <DaftarTautan path={usePathname()} />;
}

function DaftarTautan({ path }: { path: string | null }) {
  return (
    <ul className={css.navDaftar}>
      {TAUTAN_BARIS.map((t) => (
        <li key={t.href}>
          <Link href={t.href} className={css.navTautan} aria-current={path && t.aktif(path) ? "page" : undefined}>
            {t.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function DaftarLaciAktif({ onPilih }: { onPilih: () => void }) {
  return <DaftarLaci path={usePathname()} onPilih={onPilih} />;
}

function DaftarLaci({ path, onPilih }: { path: string | null; onPilih: () => void }) {
  return (
    <ul className={css.laciDaftar}>
      {TAUTAN.map((t) => (
        <li key={t.href}>
          <Link
            href={t.href}
            className={css.laciTautan}
            aria-current={path && t.aktif(path) ? "page" : undefined}
            onClick={onPilih}
          >
            {t.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
