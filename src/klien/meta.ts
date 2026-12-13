import { SUMBER, type Meta } from "@/kontrak";

/**
 * Gabungkan meta dari beberapa respons MAGMA untuk satu bar atribusi (Ketentuan Teknis 8.1 dan 8.4).
 * - `basi` benar bila SALAH SATU sumber basi: satu data lama cukup untuk label "Data lama".
 * - Waktu pembaruan memakai yang PALING LAMA, supaya warga tidak mengira semua data sesegar yang terbaru.
 * - Respons yang belum dimuat atau gagal (null/undefined) dilewati. Tanpa satu pun meta, hasilnya null.
 */
export function gabungMeta(daftar: ReadonlyArray<Meta | null | undefined>): Meta | null {
  const ada = daftar.filter((m): m is Meta => Boolean(m));
  if (ada.length === 0) return null;
  const waktu = (iso: string | null) => (iso ? new Date(iso).getTime() : Number.NaN);
  const palingLama = (nilai: (string | null)[]) =>
    nilai
      .filter((v): v is string => Boolean(v) && !Number.isNaN(waktu(v)))
      .sort((a, b) => waktu(a) - waktu(b))[0] ?? null;
  return {
    sumber: SUMBER,
    diperbaruiSumber: palingLama(ada.map((m) => m.diperbaruiSumber)),
    diambil: palingLama(ada.map((m) => m.diambil)) ?? ada[0].diambil,
    basi: ada.some((m) => m.basi),
    tautanSumber: ada.find((m) => m.tautanSumber)?.tautanSumber ?? null,
  };
}

/** `meta` dari keadaan useData yang berhasil, atau null. */
export function metaDari(k: { status: string; hasil?: unknown }): Meta | null {
  if (k.status !== "berhasil" || !k.hasil || typeof k.hasil !== "object" || !("meta" in k.hasil)) return null;
  return (k.hasil as { meta: Meta }).meta;
}
