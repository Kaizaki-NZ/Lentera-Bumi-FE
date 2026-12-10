import type { Metadata } from "next";
import { PetaRisiko } from "./PetaRisiko";

export const metadata: Metadata = {
  title: "Peta risiko",
  description: "Semua bahaya geologi di Indonesia, dalam satu peta: gunung api, gempa, dan gerakan tanah dari MAGMA Indonesia.",
};

export default function HalamanPetaRisiko() {
  return <PetaRisiko />;
}
