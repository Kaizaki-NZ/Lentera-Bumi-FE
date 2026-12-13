"use client";

import { Radio } from "lucide-react";
import { api } from "@/klien/api";
import { ROMAWI } from "@/klien/format";
import { gabungMeta } from "@/klien/meta";
import { useData } from "@/klien/useData";
import { diAtasNormal, muatGunung } from "./beranda/data";
import { magnitudo, rapikanLokasi } from "./gempa/format-gempa";
import css from "./situs.module.css";

const formatJam = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZoneName: "short",
});

function waktu(iso: string | null | undefined) {
  if (!iso) return null;
  const t = new Date(iso);
  return Number.isNaN(t.getTime()) ? null : formatJam.format(t);
}

/**
 * Pita/Pembaruan di atas navigasi: waktu pembaruan, gempa terbaru, dan dua gunung dengan level tertinggi.
 * Data dari cache server (bukan polling klien). Bila cache basi, teksnya berubah dan ikon menjadi abu.
 */
export function PitaPembaruan() {
  const gunung = useData(muatGunung, "gunung:semua");
  const gempa = useData(() => api.gempa.terbaru(), "pita:gempa");

  const dataGunung = gunung.status === "berhasil" ? gunung.hasil : null;
  const dataGempa = gempa.status === "berhasil" ? gempa.hasil : null;
  // Satu sumber basi cukup untuk label "belum diperbarui" (Ketentuan Teknis 8.4).
  const meta = gabungMeta([dataGunung?.meta, dataGempa?.meta]) ?? undefined;
  const teratas = dataGunung ? diAtasNormal(dataGunung.data).slice(0, 2) : [];
  const jam = waktu(meta?.diperbaruiSumber ?? meta?.diambil);

  return (
    <div className={css.pita}>
      <div className={css.pitaIsi}>
        <p className={css.pitaWaktu} data-basi={meta?.basi || undefined}>
          <Radio size={16} aria-hidden="true" />
          {!meta ? "Memuat data MAGMA…" : meta.basi ? `Data terakhir ${jam}, belum diperbarui` : `Diperbarui ${jam}`}
        </p>
        {dataGempa && (
          <p className={css.pitaItem}>
            Gempa M {magnitudo(dataGempa.data.magnitudo)} · {rapikanLokasi(dataGempa.data.lokasi)}
          </p>
        )}
        {teratas.map((g) => (
          <p key={g.kode ?? g.nama} className={css.pitaItem}>
            {g.nama} · Level {ROMAWI[g.level.angka]} {g.level.label}
          </p>
        ))}
        {meta && <p className={css.pitaItem}>Sumber {meta.sumber}</p>}
      </div>
    </div>
  );
}
