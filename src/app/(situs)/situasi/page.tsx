import type { Metadata } from "next";
import { Situasi } from "./Situasi";

export const metadata: Metadata = {
  title: "Ringkasan situasi wilayah",
  description:
    "Satu halaman status gunung api dan tanggapan gerakan tanah PVMBG per kabupaten, untuk RT/RW, perangkat desa, dan relawan. Bisa dicetak atau disalin ke WhatsApp.",
};

export default function HalamanSituasi() {
  return <Situasi />;
}
