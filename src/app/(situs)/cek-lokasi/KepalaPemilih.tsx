import css from "./cek-lokasi.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";

/**
 * Judul halaman Cek Lokasi. Tanpa state, jadi juga dipakai sebagai fallback Suspense di page.tsx:
 * judul dan pengantar sudah ada di HTML awal sebelum JavaScript selesai dimuat.
 */
export function KepalaPemilih() {
  return (
    <header className={css.pemilihKepala}>
      <p className={css.alis}>Cek lokasi</p>
      <JudulPerKata as="h1" saatMuat>
        {"Apa saja bahaya geologi di sekitar Anda?"}
      </JudulPerKata>
      <p className={css.lead}>
        Kami mencocokkan lokasi Anda dengan peta zonasi PVMBG: kawasan rawan gunung api, gempa bumi, gerakan tanah,
        dan tsunami.
      </p>
    </header>
  );
}
