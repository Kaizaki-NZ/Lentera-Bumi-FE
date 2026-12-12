import type { Metadata } from "next";
import { Rumah } from "./Rumah";

export const metadata: Metadata = {
  title: "Siaga Rumah",
  description:
    "Pilih lokasi rumah sekali. Tampilan Rumah berubah mengikuti level resmi PVMBG untuk gunung api di sekitar rumah Anda.",
};

export default function HalamanRumah() {
  return <Rumah />;
}
