import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailGempa } from "./DetailGempa";

export const metadata: Metadata = {
  title: "Kajian gempa bumi",
  description: "Kajian geologi PVMBG untuk satu kejadian gempa bumi, lengkap dengan rekomendasinya.",
};

export default function HalamanDetailGempa({ params }: PageProps<"/gempa/[id]">) {
  return (
    <Suspense>
      <Isi params={params} />
    </Suspense>
  );
}

async function Isi({ params }: { params: PageProps<"/gempa/[id]">["params"] }) {
  const { id } = await params;
  return <DetailGempa id={decodeURIComponent(id)} />;
}
