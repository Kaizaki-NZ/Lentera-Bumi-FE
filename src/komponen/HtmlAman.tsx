"use client";

import { useMemo } from "react";

const TAG_BOLEH = new Set([
  "P",
  "BR",
  "OL",
  "UL",
  "LI",
  "STRONG",
  "EM",
  "B",
  "I",
  // Rilis resmi PVMBG memakai subjudul dan tabel sederhana; tetap tanpa atribut.
  "H2",
  "H3",
  "H4",
  "TABLE",
  "THEAD",
  "TBODY",
  "TR",
  "TH",
  "TD",
]);

/**
 * Lapisan kedua setelah sanitasi di backend: hanya tag daftar putih yang dipertahankan,
 * semua atribut dibuang. Teks di luar tag tetap tampil.
 */
function bersihkan(html: string) {
  const dok = new DOMParser().parseFromString(html, "text/html");
  const salin = (asal: Node, tujuan: Node) => {
    for (const anak of Array.from(asal.childNodes)) {
      if (anak.nodeType === Node.TEXT_NODE) {
        tujuan.appendChild(document.createTextNode(anak.textContent ?? ""));
      } else if (anak instanceof Element) {
        if (TAG_BOLEH.has(anak.tagName)) {
          const baru = document.createElement(anak.tagName.toLowerCase());
          salin(anak, baru);
          // Paragraf berisi spasi, nbsp, atau karakter rusak (U+FFFD) dari sumber hanya menyisakan celah.
          const kosong =
            anak.tagName === "P" &&
            !(baru.textContent ?? "").replace(/[\s\u00a0\ufffd]/g, "");
          if (!kosong) tujuan.appendChild(baru);
        } else if (
          !["SCRIPT", "STYLE", "IFRAME", "OBJECT", "TEMPLATE"].includes(
            anak.tagName,
          )
        ) {
          salin(anak, tujuan);
        }
      }
    }
  };
  const wadah = document.createElement("div");
  salin(dok.body, wadah);
  return wadah.innerHTML;
}

/** Hanya dirender di klien setelah data dimuat (DOMParser tidak ada di server). */
export function HtmlAman({
  html,
  className,
}: {
  html: string;
  className?: string;
}) {
  const aman = useMemo(
    () => (typeof window === "undefined" ? "" : bersihkan(html)),
    [html],
  );
  return (
    <div className={className} dangerouslySetInnerHTML={{ __html: aman }} />
  );
}
