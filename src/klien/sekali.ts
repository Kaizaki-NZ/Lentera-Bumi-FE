/**
 * Satu permintaan untuk banyak komponen: beberapa bagian beranda memakai data yang sama
 * (daftar gunung api, gempa terbaru). Janji disimpan 60 detik, sama dengan cache server.
 */
const simpanan = new Map<string, { waktu: number; janji: Promise<unknown> }>();
const UMUR_MS = 60_000;

export function sekali<T>(kunci: string, muat: () => Promise<T>): Promise<T> {
  const ada = simpanan.get(kunci);
  if (ada && Date.now() - ada.waktu < UMUR_MS) return ada.janji as Promise<T>;
  const janji = muat();
  janji.catch(() => simpanan.delete(kunci));
  simpanan.set(kunci, { waktu: Date.now(), janji });
  return janji;
}
