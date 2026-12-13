"use client";

import { ArrowRight, Database, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useId, useRef, useState } from "react";
import { useRumah } from "@/klien/rumah";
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
 * Laci menu juga dibuka dari tab "Lainnya" di HP, tempat tombol Cek lokasi di kepala tidak tampil
 * (Figma 3.0). Karena itu laci memuat halaman tambahan yang di desktop dicapai dari Beranda dan kaki situs.
 */
const TAUTAN_LACI = [
  ...TAUTAN,
  { href: "/cek-lokasi", label: "Cek Lokasi", aktif: (p: string) => p.startsWith("/cek-lokasi") },
  { href: "/artikel", label: "Kabar & Artikel", aktif: (p: string) => p.startsWith("/artikel") || p.startsWith("/kabar") },
  { href: "/cek-kabar", label: "Cek Kabar Berantai", aktif: (p: string) => p.startsWith("/cek-kabar") },
  { href: "/situasi", label: "Ringkasan Situasi", aktif: (p: string) => p.startsWith("/situasi") },
] as const;

/**
 * Nav/Utama di dalam header pil mengambang. Di layar lebar (≥ 1200px) tautan halaman tampil di pil;
 * di bawah itu tautan pindah ke laci yang dibuka tombol menu.
 */
export function NavUtama() {
  const [buka, setBuka] = useState(false);
  const adaRumah = Boolean(useRumah());
  const idLaci = useId();
  const akar = useRef<HTMLElement>(null);
  const tombol = useRef<HTMLButtonElement>(null);

  // Tab "Lainnya" di navigasi bawah HP (NavBawah) membuka laci menu yang sama.
  useEffect(() => {
    const bukaDariLuar = () => setBuka(true);
    window.addEventListener("lentera:buka-menu", bukaDariLuar);
    return () => window.removeEventListener("lentera:buka-menu", bukaDariLuar);
  }, []);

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

  // Pil meringkas menjadi logo dan nama saat halaman digulir ke bawah, lalu terbuka lagi saat digulir ke
  // atas (atau kembali ke puncak halaman). Arah dihitung dari titik balik terakhir dengan jarak 24px,
  // supaya getaran kecil trackpad tidak membuat pil berkedip. Atribut dipasang di <header> lewat efek,
  // yaitu setelah hidrasi, sehingga HTML server dan klien tetap sama.
  const bukaRef = useRef(buka);
  useEffect(() => {
    bukaRef.current = buka;
  }, [buka]);
  useEffect(() => {
    const kepala = akar.current?.closest("header");
    const pil = kepala?.firstElementChild as HTMLElement | null | undefined;
    const merek = pil?.querySelector("a");
    if (!kepala || !pil || !merek) return;

    // Lebar pil saat ringkas: logo + nama + padding kiri dan kanan + garis tepi.
    const ukurMerek = () => {
      const kiri = parseFloat(getComputedStyle(pil).paddingLeft) || 0;
      kepala.style.setProperty("--lebar-merek", `${Math.ceil(merek.offsetWidth + kiri + 20 + 2)}px`);
    };

    let susut = false;
    let titikBalik = window.scrollY;
    let antre = 0;
    const atur = (nilai: boolean) => {
      susut = nilai;
      titikBalik = window.scrollY;
      kepala.toggleAttribute("data-susut", nilai);
      if (nilai) setBuka(false);
    };
    const periksa = () => {
      antre = 0;
      const y = window.scrollY;
      if (susut) {
        if (y < 16 || y < titikBalik - 24) atur(false);
        else titikBalik = Math.max(titikBalik, y);
      } else if (!bukaRef.current) {
        if (y > 64 && y > titikBalik + 24) atur(true);
        else titikBalik = Math.min(titikBalik, y);
      }
    };
    const gulir = () => {
      if (!antre) antre = requestAnimationFrame(periksa);
    };

    ukurMerek();
    periksa();
    window.addEventListener("scroll", gulir, { passive: true });
    window.addEventListener("resize", ukurMerek);
    return () => {
      window.removeEventListener("scroll", gulir);
      window.removeEventListener("resize", ukurMerek);
      if (antre) cancelAnimationFrame(antre);
      kepala.removeAttribute("data-susut");
      kepala.style.removeProperty("--lebar-merek");
    };
  }, []);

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
        {/* Siaga Rumah tidak punya menu sendiri agar nav tidak penuh: tombol ini berganti ke
            "Rumah saya" begitu rumah tersimpan di HP. Server dan hidrasi selalu "Aktifkan Siaga Rumah"
            (Figma 3.0 Kepala/Desktop). */}
        {adaRumah ? (
          <Link href="/rumah" className={css.cta} onClick={tutup}>
            Rumah saya
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        ) : (
          <Link href="/rumah" className={css.cta} onClick={tutup} aria-label="Aktifkan Siaga Rumah">
            <span className={css.ctaPanjang}>Aktifkan Siaga Rumah</span>
            <span className={css.ctaPendek} aria-hidden="true">
              Siaga Rumah
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        )}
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
      {TAUTAN_LACI.map((t) => (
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
