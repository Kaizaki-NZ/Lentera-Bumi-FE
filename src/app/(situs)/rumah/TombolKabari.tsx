"use client";

import { useState, type ReactNode } from "react";
import { MessageCircle } from "lucide-react";

/**
 * "Kabari keluarga": lembar bagikan bawaan HP bila ada, selain itu WhatsApp.
 * Teksnya tidak pernah memuat koordinat.
 */
export function TombolKabari({ teks, className, children }: { teks: string; className: string; children?: ReactNode }) {
  const [status, setStatus] = useState("");
  const isi = children ?? (
    <>
      <MessageCircle size={18} aria-hidden="true" /> Kabari keluarga
    </>
  );

  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    return (
      <>
        <button
          type="button"
          className={className}
          onClick={async () => {
            try {
              await navigator.share({ title: "Kabar dari rumah", text: teks });
              setStatus("Lembar bagikan dibuka.");
            } catch {
              // Warga menutup lembar bagikan.
            }
          }}
        >
          {isi}
        </button>
        <span className="sr-only" role="status">
          {status}
        </span>
      </>
    );
  }
  return (
    <a className={className} href={`https://wa.me/?text=${encodeURIComponent(teks)}`} target="_blank" rel="noopener noreferrer">
      {isi}
      <span className="sr-only">(membuka WhatsApp di tab baru)</span>
    </a>
  );
}
