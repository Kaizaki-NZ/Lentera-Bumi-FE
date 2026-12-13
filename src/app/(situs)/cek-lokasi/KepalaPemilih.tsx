import css from "./cek-lokasi.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";

/**
 * Judul halaman Cek Lokasi. Tanpa state, jadi juga dipakai sebagai fallback Suspense di page.tsx:
 * judul dan pengantar sudah ada di HTML awal sebelum JavaScript selesai dimuat.
 */
export function KepalaPemilih() {
  return (
    <header className={css.pemilihKepala}>
      <JudulPerKata as="h1" saatMuat>
        {"Cek bahaya di lokasi Anda"}
      </JudulPerKata>
      <p className={css.lead}>Gunung api, gempa, longsor, dan tsunami, dari peta resmi PVMBG.</p>
    </header>
  );
}
