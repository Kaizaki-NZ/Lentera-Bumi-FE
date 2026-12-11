import type { Metadata } from "next";
import { Suspense } from "react";
import { TungguHalaman } from "@/komponen/TungguHalaman";
import { DetailGerakanTanah } from "./DetailGerakanTanah";

export const metadata: Metadata = {
  title: "Tanggapan gerakan tanah",
  description: "Tanggapan PVMBG untuk satu kejadian gerakan tanah: lokasi, kerentanan, dan rekomendasinya.",
};

export default function HalamanDetailGerakanTanah({ params }: PageProps<"/gerakan-tanah/[id]">) {
  return (
    <Suspense fallback={<TungguHalaman />}>
      <Isi params={params} />
    </Suspense>
  );
}

async function Isi({ params }: { params: PageProps<"/gerakan-tanah/[id]">["params"] }) {
  const { id } = await params;
  return <DetailGerakanTanah id={decodeURIComponent(id)} />;
}
