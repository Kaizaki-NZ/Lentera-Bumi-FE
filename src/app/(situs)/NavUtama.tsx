"use client";

import { ArrowRight, Database } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import css from "./situs.module.css";

const TAUTAN = [
  { href: "/", label: "Beranda", aktif: (p: string) => p === "/" },
  { href: "/peta-risiko", label: "Peta Risiko", aktif: (p: string) => p.startsWith("/peta-risiko") },
  { href: "/gunung-api", label: "Gunung Api", aktif: (p: string) => p.startsWith("/gunung-api") },
  { href: "/gempa", label: "Gempa Bumi", aktif: (p: string) => p.startsWith("/gempa") },
  { href: "/gerakan-tanah", label: "Gerakan Tanah", aktif: (p: string) => p.startsWith("/gerakan-tanah") },
  { href: "/panduan-siaga", label: "Panduan Siaga", aktif: (p: string) => p.startsWith("/panduan-siaga") },
] as const;

/** Nav/Utama di dalam header pil mengambang. Tautan halaman disembunyikan di layar sempit; beranda menautkan ke setiap halaman. */
export function NavUtama() {
  return (
    <nav aria-label="Utama" className={css.nav}>
      {/* Path baru diketahui saat runtime; tanpa Suspense, rute dinamis tidak bisa di-prerender. */}
      <Suspense fallback={<DaftarTautan path={null} />}>
        <DaftarTautanAktif />
      </Suspense>
      <div className={css.aksi}>
        <Link href="/tentang-data" className={css.tentangData}>
          <Database size={16} aria-hidden="true" />
          Tentang data
        </Link>
        <Link href="/cek-lokasi" className={css.cta}>
          Cek lokasi saya
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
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
      {TAUTAN.map((t) => (
        <li key={t.href}>
          <Link href={t.href} className={css.navTautan} aria-current={path && t.aktif(path) ? "page" : undefined}>
            {t.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
