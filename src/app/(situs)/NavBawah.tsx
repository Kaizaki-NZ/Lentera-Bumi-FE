"use client";

import { BookOpen, House, Map as IkonPeta, Menu, Mountain } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import css from "./situs.module.css";

const TAB = [
  { href: "/rumah", label: "Rumah", Ikon: House },
  { href: "/peta-risiko", label: "Peta", Ikon: IkonPeta },
  { href: "/gunung-api", label: "Gunung api", Ikon: Mountain },
  { href: "/panduan-siaga", label: "Panduan", Ikon: BookOpen },
] as const;

/**
 * Mobile/Navigasi bawah (Figma 3.0): lima tab di layar HP. "Lainnya" membuka laci menu yang sama dengan
 * tombol menu di kepala situs (lewat event `lentera:alih-menu` yang didengar NavUtama). Ketukan pertama membuka,
 * ketukan berikutnya menutup; NavUtama mengabarkan keadaan laci lewat `lentera:menu-berubah`.
 */
export function NavBawah() {
  return (
    <nav className={css.navBawah} aria-label="Navigasi bawah">
      {/* Path baru diketahui saat runtime; tanpa Suspense, rute dinamis tidak bisa di-prerender. */}
      <Suspense fallback={<DaftarTab path={null} />}>
        <DaftarTabAktif />
      </Suspense>
    </nav>
  );
}

function DaftarTabAktif() {
  return <DaftarTab path={usePathname()} />;
}

function useMenuBuka() {
  const [buka, setBuka] = useState(false);
  useEffect(() => {
    const ubah = (e: Event) => setBuka(Boolean((e as CustomEvent<boolean>).detail));
    window.addEventListener("lentera:menu-berubah", ubah);
    return () => window.removeEventListener("lentera:menu-berubah", ubah);
  }, []);
  return buka;
}

function DaftarTab({ path }: { path: string | null }) {
  const menuBuka = useMenuBuka();
  return (
    <ul>
      {TAB.map(({ href, label, Ikon }) => {
        const aktif = Boolean(path && (path === href || path.startsWith(`${href}/`)));
        return (
          <li key={href}>
            <Link href={href} className={css.tabBawah} aria-current={aktif ? "page" : undefined}>
              <Ikon size={22} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          </li>
        );
      })}
      <li>
        <button
          type="button"
          className={css.tabBawah}
          data-alih-menu
          aria-expanded={menuBuka}
          onClick={() => window.dispatchEvent(new Event("lentera:alih-menu"))}
        >
          <Menu size={22} aria-hidden="true" />
          <span>Lainnya</span>
        </button>
      </li>
    </ul>
  );
}
