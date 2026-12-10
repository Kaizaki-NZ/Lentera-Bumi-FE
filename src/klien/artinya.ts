/**
 * Penjelasan bahasa sehari-hari untuk butir rekomendasi PVMBG ("Artinya" di desain).
 * Teks resmi tidak pernah diubah; penjelasan ini disusun dari pola kalimat yang umum di
 * rekomendasi PVMBG. Bila tidak ada pola yang cocok, tidak ada penjelasan (null).
 */
export function artinya(butir: string, namaGunung: string): string | null {
  const t = butir.toLowerCase();
  const km = jarakKm(butir);
  const sungai = /\b(sungai|kali|lembah|alur)\b/.test(t);

  if (sungai && /\b(hujan|lahar)\b/.test(t))
    return `Saat hujan deras, menjauh dari sungai yang berhulu di ${namaGunung}, walau di hilir.`;
  if (sungai && km.length > 0)
    return "Jangan berada di sepanjang sungai-sungai ini. Kalau Anda tinggal di bantaran, siapkan rute keluar.";
  if (/\bradius\b/.test(t) && km.length > 0) {
    const r = Math.max(...km).toLocaleString("id-ID");
    return `Radius ${r} km dari puncak harus kosong dari aktivitas apa pun, termasuk pendakian.`;
  }
  if (/\babu\b/.test(t))
    return "Siapkan masker dan kacamata. Saat hujan abu, tetap di dalam rumah dan tutup penampung air.";
  if (/\bgas\b/.test(t)) return "Jangan mendekati kawah. Gas vulkanik bisa berbahaya walau tidak terlihat atau tercium.";
  if (/\bisu\b|\bhoaks?\b|\btenang\b/.test(t)) return "Cek kabar hanya dari PVMBG, BPBD, dan pemerintah setempat.";
  if (/perubahan|ditinjau|dievaluasi/.test(t)) return "Status bisa berubah. Pantau pembaruan dan ikuti arahan BPBD.";
  if (/pemerintah|bpbd/.test(t)) return "Ikuti arahan BPBD dan pemerintah daerah bila ada pengumuman.";
  if (/\bmendaki|pendakian|wisata\b/.test(t)) return "Tunda pendakian dan wisata ke gunung ini sampai status turun.";
  return null;
}

/** Semua jarak "N km" di dalam teks, mis. "sejauh maksimal 7 km" → [7]. */
export function jarakKm(teks: string): number[] {
  return [...teks.matchAll(/(\d+(?:[.,]\d+)?)\s*(?:km|kilometer)\b/gi)]
    .map((m) => Number(m[1].replace(",", ".")))
    .filter((n) => Number.isFinite(n) && n > 0 && n <= 30);
}

const ARAH: [string, number][] = [
  ["barat laut", 315],
  ["barat daya", 225],
  ["timur laut", 45],
  ["tenggara", 135],
  ["utara", 0],
  ["timur", 90],
  ["selatan", 180],
  ["barat", 270],
];

export type Sektor = { dari: number; ke: number; km: number };

/**
 * Sektor bahaya yang disebut teks, mis. "sektor selatan–barat daya … sejauh maksimal 7 km".
 * Satu arah = irisan 45°, dua arah yang disambung tanda pisah = rentang di antaranya.
 * Hanya untuk skema; bukan peta kawasan rawan bencana resmi.
 */
export function sektorDari(teks: string): Sektor[] {
  const km = jarakKm(teks);
  if (km.length === 0) return [];
  const t = teks.toLowerCase();
  const hasil: Sektor[] = [];
  const pola = /(?:sektor|arah|ke)\s+((?:barat laut|barat daya|timur laut|tenggara|utara|timur|selatan|barat)(?:\s*[-–—]\s*(?:barat laut|barat daya|timur laut|tenggara|utara|timur|selatan|barat))?)/g;
  for (const m of t.matchAll(pola)) {
    const bagian = m[1].split(/\s*[-–—]\s*/).map((a) => ARAH.find(([n]) => n === a.trim())?.[1]);
    if (bagian.some((b) => b === undefined)) continue;
    const [a, b = a] = bagian as number[];
    // Jarak terbesar dalam kalimat yang sama dengan arah ini.
    const kalimat = t.slice(m.index).split(/[.;]/)[0];
    const kmKalimat = jarakKm(kalimat);
    const r = kmKalimat.length ? Math.max(...kmKalimat) : Math.max(...km);
    let dari = Math.min(a, b) - 22.5;
    let ke = Math.max(a, b) + 22.5;
    if (Math.abs(a - b) > 180) [dari, ke] = [Math.max(a, b) - 22.5, Math.min(a, b) + 360 + 22.5];
    hasil.push({ dari, ke, km: r });
  }
  return hasil;
}
