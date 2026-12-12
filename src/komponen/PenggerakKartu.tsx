"use client";

import { animate, hover, inView, press, stagger } from "motion";
import { useEffect } from "react";

const PEGAS = { type: "spring", stiffness: 420, damping: 32 } as const;

/**
 * Animasi kartu di semua halaman situs dengan Motion (MIT), dipasang sekali di layout. Komponen ini tidak merender apa pun; ia memasang gerak pada
 * elemen yang ditandai di markup:
 * - `data-kartu-grup`: anak langsungnya naik dan muncul berurutan saat grup masuk layar (sekali saja).
 *   Grup yang sudah terlihat saat dipasang dibiarkan tampil, jadi tidak ada kartu yang berkedip hilang.
 * - `data-kartu-hover`: kartu terangkat sedikit saat disorot mouse, dan mengecil halus saat ditekan.
 * Kartu yang baru muncul belakangan (data dari API) ikut terpasang lewat MutationObserver.
 * Bila pengguna meminta gerak dikurangi, hanya umpan balik tekan yang tersisa.
 *
 * Elemen yang sudah dipasang dicatat di WeakSet, bukan atribut DOM, dan pemindaian pertama ditunda sampai
 * browser senggang: komponen ini ada di layout, jadi bisa jalan sebelum React selesai menghidrasi halaman.
 * Mengubah atribut atau style sebelum itu membuat HTML server tidak cocok dengan klien (hydration mismatch).
 */
export function PenggerakKartu() {
  useEffect(() => {
    const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bisaHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const pembersih: Array<() => void> = [];
    const sudahDipasang = new WeakSet<HTMLElement>();

    function siapkanGrup(grup: HTMLElement) {
      if (sudahDipasang.has(grup)) return;
      sudahDipasang.add(grup);
      if (kurangiGerak) return;

      const isi = Array.from(grup.children) as HTMLElement[];
      const kotak = grup.getBoundingClientRect();
      const sudahTerlihat = kotak.top < window.innerHeight && kotak.bottom > 0;
      if (isi.length === 0 || sudahTerlihat) return;

      animate(isi, { opacity: 0, y: 40 }, { duration: 0 });
      const berhenti = inView(
        grup,
        () => {
          // Daftar panjang (mis. 50 gempa) tetap selesai dalam waktu wajar: jeda total dibatasi sekitar 0,8 detik.
          const jeda = Math.min(0.08, 0.8 / isi.length);
          animate(isi, { opacity: 1, y: 0 }, { duration: 0.7, delay: stagger(jeda), ease: [0.22, 1, 0.36, 1] });
          berhenti();
        },
        { margin: "0px 0px -10% 0px" },
      );
      pembersih.push(berhenti);
    }

    function siapkanKartu(kartu: HTMLElement) {
      if (sudahDipasang.has(kartu)) return;
      sudahDipasang.add(kartu);

      if (bisaHover && !kurangiGerak) {
        pembersih.push(
          hover(kartu, (el) => {
            animate(el, { y: -6 }, PEGAS);
            return () => animate(el, { y: 0 }, PEGAS);
          }),
        );
      }
      pembersih.push(
        press(kartu, (el) => {
          animate(el, { scale: 0.985 }, PEGAS);
          return () => animate(el, { scale: 1 }, PEGAS);
        }),
      );
    }

    function pindai() {
      document.querySelectorAll<HTMLElement>("[data-kartu-grup]").forEach(siapkanGrup);
      document.querySelectorAll<HTMLElement>("[data-kartu-hover]").forEach(siapkanKartu);
    }

    const pengamat = new MutationObserver(pindai);
    const mulai = () => {
      pindai();
      pengamat.observe(document.getElementById("isi") ?? document.body, { childList: true, subtree: true });
    };
    const adaIdle = typeof window.requestIdleCallback === "function";
    const tunda = adaIdle ? window.requestIdleCallback(mulai, { timeout: 1000 }) : window.setTimeout(mulai, 200);

    return () => {
      if (adaIdle) window.cancelIdleCallback(tunda);
      else window.clearTimeout(tunda);
      pengamat.disconnect();
      pembersih.forEach((hentikan) => hentikan());
    };
  }, []);

  return null;
}
