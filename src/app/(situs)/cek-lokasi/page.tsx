import type { Metadata } from "next";
import { Suspense } from "react";
import { CekLokasi } from "./CekLokasi";
import { KepalaPemilih } from "./KepalaPemilih";
import css from "./cek-lokasi.module.css";

export const metadata: Metadata = {
  title: "Cek lokasi",
  description: "Lihat zona bahaya gunung api, gempa, gerakan tanah, dan tsunami di titik Anda berdasarkan peta PVMBG.",
};

export default function HalamanCekLokasi() {
  return (
    <Suspense
      fallback={
        // Setinggi layar: isi pemilih muncul setelah hidrasi, dan kaki halaman tidak boleh ikut melompat (CLS).
        <div className={`${css.pemilih} ${css.pemilihMenunggu}`}>
          <KepalaPemilih />
        </div>
      }
    >
      <CekLokasi />
    </Suspense>
  );
}
