import type { Metadata } from "next";
import { Suspense } from "react";
import { TungguHalaman } from "@/komponen/TungguHalaman";
import { DetailGunungApi } from "./DetailGunungApi";

export const metadata: Metadata = {
  title: "Detail gunung api",
  description: "Level, rekomendasi, dan laporan pengamatan terbaru dari PVMBG untuk satu gunung api.",
};

export default function HalamanDetailGunungApi({ params }: PageProps<"/gunung-api/[kode]">) {
  return (
    <Suspense fallback={<TungguHalaman />}>
      <Isi params={params} />
    </Suspense>
  );
}

async function Isi({ params }: { params: PageProps<"/gunung-api/[kode]">["params"] }) {
  const { kode } = await params;
  return <DetailGunungApi kode={decodeURIComponent(kode).toUpperCase()} />;
}
