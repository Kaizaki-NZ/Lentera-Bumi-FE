import { SUMBER, type Meta } from "@/kontrak";

/**
 * Gabungkan meta dari beberapa respons MAGMA untuk satu bar atribusi (Ketentuan Teknis 8.1 dan 8.4).
 * - `basi` benar bila SALAH SATU sumber basi: satu data lama cukup untuk label "Data lama".
 * - Waktu dan tautan diambil dari respons PERTAMA yang ada (sumber utama bar itu). `diperbaruiSumber`
 *   tiap endpoint berbeda artinya (mis. di gempa = waktu kejadian terakhir), jadi tidak boleh dicampur.
 * - Respons yang belum dimuat atau gagal (null/undefined) dilewati. Tanpa satu pun meta, hasilnya null.
 */
export function gabungMeta(daftar: ReadonlyArray<Meta | null | undefined>): Meta | null {
  const ada = daftar.filter((m): m is Meta => Boolean(m));
  if (ada.length === 0) return null;
  const utama = ada[0];
  return {
    sumber: SUMBER,
    diperbaruiSumber: utama.diperbaruiSumber,
    diambil: utama.diambil,
    basi: ada.some((m) => m.basi),
    tautanSumber: utama.tautanSumber ?? ada.find((m) => m.tautanSumber)?.tautanSumber ?? null,
  };
}

/** `meta` dari keadaan useData yang berhasil, atau null. */
export function metaDari(k: { status: string; hasil?: unknown }): Meta | null {
  if (k.status !== "berhasil" || !k.hasil || typeof k.hasil !== "object" || !("meta" in k.hasil)) return null;
  return (k.hasil as { meta: Meta }).meta;
}
