import type { Metadata } from "next";
import { CekKabar } from "./CekKabar";

export const metadata: Metadata = {
  title: "Cek kabar berantai",
  description:
    "Tempel pesan WhatsApp tentang gunung api atau gempa. Nama gunung, level, dan magnitudo di dalamnya dicocokkan dengan data resmi PVMBG di HP Anda, tanpa AI.",
};

export default function HalamanCekKabar() {
  return <CekKabar />;
}
