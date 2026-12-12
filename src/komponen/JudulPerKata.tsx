"use client";

import { animate, inView, stagger } from "motion";
import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import css from "./JudulPerKata.module.css";

type Props = Omit<HTMLAttributes<HTMLHeadingElement>, "children"> & {
  as?: "h1" | "h2" | "h3";
  /** Ref ke elemen judul, mis. untuk memindahkan fokus ke judul setelah hasil muncul. */
  ref?: Ref<HTMLHeadingElement>;
  /** Ikon di depan teks (dekoratif, beri aria-hidden). Ikut muncul sebagai "kata" pertama. */
  ikon?: ReactNode;
  /** Teks judul biasa (tanpa markup). Dipecah per kata; spasi aslinya tetap ada untuk pembaca layar. */
  children: string;
  /** Frasa di dalam judul yang dimiringkan (<em>), misalnya "cara menghadapinya". */
  aksen?: string;
  /**
   * Untuk judul yang sudah terlihat saat halaman dibuka (hero): kata muncul berurutan begitu halaman tampil,
   * memakai animasi CSS murni sehingga berjalan sejak cat pertama, sebelum JavaScript siap, tanpa kedip.
   */
  saatMuat?: boolean;
  "data-lebar"?: string;
};

/**
 * Judul yang katanya muncul satu per satu saat masuk layar (Motion, MIT).
 * - HTML dari server sudah berisi teks lengkap dan terlihat: tanpa JavaScript judul tetap tampil.
 * - Animasi hanya disiapkan untuk judul yang belum terlihat, jadi tidak ada judul yang berkedip hilang.
 * - Diputar sekali, dan dilewati bila pengguna meminta gerak dikurangi.
 * - `saatMuat`: untuk hero, lihat keterangan prop di atas.
 */
export function JudulPerKata({ as: Tag = "h2", children, aksen, ikon, saatMuat = false, ref: refLuar, ...sisa }: Props) {
  const ref = useRef<HTMLHeadingElement | null>(null);
  const pasangRef = useCallback(
    (el: HTMLHeadingElement | null) => {
      ref.current = el;
      if (typeof refLuar === "function") refLuar(el);
      else if (refLuar) refLuar.current = el;
    },
    [refLuar],
  );
  const daftarKata = children.trim().split(/\s+/);
  const kataAksen = aksen ? aksen.trim().split(/\s+/) : [];
  const awalAksen = kataAksen.length
    ? daftarKata.findIndex((_, i) => kataAksen.every((k, j) => daftarKata[i + j]?.startsWith(k)))
    : -1;

  function isiKata(kata: string, i: number) {
    const urutanAksen = awalAksen < 0 ? -1 : i - awalAksen;
    const bagianAksen = urutanAksen >= 0 && urutanAksen < kataAksen.length ? kataAksen[urutanAksen] : null;
    if (!bagianAksen) return kata;
    // Tanda baca setelah frasa aksen (mis. titik) tetap di luar <em>, sama seperti markup aslinya.
    return (
      <>
        <em>{bagianAksen}</em>
        {kata.slice(bagianAksen.length)}
      </>
    );
  }

  useEffect(() => {
    const judul = ref.current;
    if (!judul || saatMuat) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const kotak = judul.getBoundingClientRect();
    const sudahTerlihat = kotak.top < window.innerHeight && kotak.bottom > 0;
    if (sudahTerlihat) return;

    const kata = judul.querySelectorAll<HTMLElement>("[data-kata]");
    animate(kata, { opacity: 0, y: "0.5em" }, { duration: 0 });

    const berhenti = inView(
      judul,
      () => {
        animate(
          kata,
          { opacity: [0, 1], y: ["0.5em", "0em"] },
          { duration: 0.6, delay: stagger(0.045), ease: [0.22, 1, 0.36, 1] },
        );
        berhenti();
      },
      { margin: "0px 0px -12% 0px" },
    );

    return () => {
      berhenti();
      kata.forEach((k) => k.removeAttribute("style"));
    };
  }, [children, saatMuat]);

  const kelasKata = saatMuat ? `${css.kata} ${css.muat}` : css.kata;
  const urutan = (i: number) => (saatMuat ? ({ "--urutan": i } as CSSProperties) : undefined);
  const geser = ikon ? 1 : 0;

  const semuaKata = daftarKata.map((kata, i) => (
    <Fragment key={i}>
      <span data-kata className={kelasKata} style={urutan(i + geser)}>
        {isiKata(kata, i)}
      </span>
      {i < daftarKata.length - 1 ? " " : null}
    </Fragment>
  ));

  return (
    <Tag ref={pasangRef} {...sisa}>
      {ikon ? (
        // Judul berikon sering berupa flex: ikon dan teks dijadikan dua anak saja supaya kata tidak menjadi
        // item flex sendiri-sendiri (spasi hilang dan teks tidak bisa turun baris).
        <>
          <span data-kata className={kelasKata} style={urutan(0)}>
            {ikon}
          </span>{" "}
          <span>{semuaKata}</span>
        </>
      ) : (
        semuaKata
      )}
    </Tag>
  );
}
