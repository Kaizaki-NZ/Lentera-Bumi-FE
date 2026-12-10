import type { Metadata } from "next";
import { DaftarGempa } from "./DaftarGempa";

export const metadata: Metadata = {
  title: "Gempa bumi",
  description: "Gempa terkini, seberapa terasa, dan apakah ada potensi tsunami, dengan tanggapan resmi Badan Geologi.",
};

export default function HalamanGempa() {
  return <DaftarGempa />;
}
