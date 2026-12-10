import type { Metadata } from "next";
import { DaftarGunungApi } from "./DaftarGunungApi";

export const metadata: Metadata = {
  title: "Gunung Api",
  description: "Status gunung api aktif di Indonesia persis seperti yang ditetapkan PVMBG, dengan rekomendasi radius aman.",
};

export default function HalamanGunungApi() {
  return <DaftarGunungApi />;
}
