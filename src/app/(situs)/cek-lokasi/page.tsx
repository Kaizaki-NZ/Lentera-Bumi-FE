import type { Metadata } from "next";
import { Suspense } from "react";
import { CekLokasi } from "./CekLokasi";

export const metadata: Metadata = {
  title: "Cek lokasi",
  description: "Lihat zona bahaya gunung api, gempa, gerakan tanah, dan tsunami di titik Anda berdasarkan peta PVMBG.",
};

export default function HalamanCekLokasi() {
  return (
    <Suspense>
      <CekLokasi />
    </Suspense>
  );
}
