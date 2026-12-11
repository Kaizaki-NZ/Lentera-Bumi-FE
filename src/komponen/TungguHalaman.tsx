import css from "./TungguHalaman.module.css";

/**
 * Pengganti isi halaman selama Suspense. Setinggi layar supaya kaki halaman sudah di luar layar sejak HTML
 * awal dan tidak melompat saat isi muncul (CLS, Lighthouse).
 */
export function TungguHalaman() {
  return <div className={css.tunggu} aria-busy="true" />;
}
