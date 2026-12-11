import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailKabar } from "./DetailKabar";

export const metadata: Metadata = {
  title: "Kabar resmi PVMBG",
  description:
    "Rilis dan laporan khusus resmi PVMBG, Badan Geologi, ditampilkan apa adanya dengan tautan ke sumbernya.",
};

export default function HalamanKabar({ params }: PageProps<"/kabar/[route]">) {
  return (
    <Suspense>
      <Isi params={params} />
    </Suspense>
  );
}

async function Isi({
  params,
}: {
  params: PageProps<"/kabar/[route]">["params"];
}) {
  const { route } = await params;
  return <DetailKabar route={decodeURIComponent(route)} />;
}
