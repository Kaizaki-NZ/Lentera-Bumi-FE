"use client";

import { Check } from "lucide-react";
import { useMemo, useSyncExternalStore } from "react";
import { ISI_TAS } from "./konten";
import css from "./panduan.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";

const KUNCI_SIMPAN = "lentera:tas-siaga";

const pendengar = new Set<() => void>();

function langganan(ubah: () => void) {
  pendengar.add(ubah);
  // Tab lain di perangkat yang sama ikut sinkron.
  window.addEventListener("storage", ubah);
  return () => {
    pendengar.delete(ubah);
    window.removeEventListener("storage", ubah);
  };
}

function bacaMentah() {
  try {
    return localStorage.getItem(KUNCI_SIMPAN) ?? "[]";
  } catch {
    return "[]";
  }
}

function urai(mentah: string): string[] {
  try {
    const v = JSON.parse(mentah);
    return Array.isArray(v) ? v.filter((x): x is string => (ISI_TAS as readonly string[]).includes(x)) : [];
  } catch {
    return [];
  }
}

/** Daftar isi tas siaga. Centang hanya disimpan di perangkat ini (localStorage). */
export function TasSiaga() {
  // Server selalu "[]"; nilai tersimpan dibaca setelah hydrate.
  const mentah = useSyncExternalStore(langganan, bacaMentah, () => "[]");
  const siap = useMemo(() => urai(mentah), [mentah]);

  function ubah(barang: string, centang: boolean) {
    const baru = centang ? [...siap, barang] : siap.filter((b) => b !== barang);
    try {
      localStorage.setItem(KUNCI_SIMPAN, JSON.stringify(baru));
    } catch {
      // Penyimpanan diblokir: centang tidak bisa disimpan.
    }
    pendengar.forEach((p) => p());
  }

  const jumlah = siap.length;
  const total = ISI_TAS.length;

  return (
    <section className={css.tas} aria-labelledby="judul-tas">
      <div className={css.tasKepala}>
        <JudulPerKata id="judul-tas" className={css.judulBagian}>
          {"Tas siaga, cukup untuk 3 hari"}
        </JudulPerKata>
        <div className={css.kemajuan}>
          <p aria-live="polite" className={css.kemajuanTeks}>
            {jumlah} dari {total} siap
          </p>
          <div className={css.kemajuanBatang} aria-hidden="true">
            <span style={{ inlineSize: `${(jumlah / total) * 100}%` }} />
          </div>
        </div>
      </div>

      <ul className={css.daftarTas} data-kartu-grup>
        {ISI_TAS.map((barang) => {
          const dicentang = siap.includes(barang);
          return (
            <li key={barang}>
              <label className={css.barang}>
                <input
                  type="checkbox"
                  className={css.kotakAsli}
                  checked={dicentang}
                  onChange={(e) => ubah(barang, e.target.checked)}
                />
                <span className={css.kotak} aria-hidden="true">
                  <Check size={14} strokeWidth={3} />
                </span>
                <span className={css.namaBarang}>{barang}</span>
              </label>
            </li>
          );
        })}
      </ul>
      <p className={css.alis}>Centang tersimpan di perangkat Anda saja.</p>
    </section>
  );
}
