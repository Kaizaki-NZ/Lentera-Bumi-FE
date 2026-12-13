import type { Gempa, GunungApiRingkas, Level } from "@/kontrak";

/**
 * Cek Kabar: mencocokkan pesan berantai dengan data resmi PVMBG secara deterministik, di browser.
 * Tidak ada AI, tidak ada skor, dan tidak pernah memberi cap "hoaks" atau "benar". Yang dicocokkan
 * hanya hal yang bisa dibandingkan langsung: nama gunung api + level yang disebut, dan magnitudo gempa.
 * Teks pesan tidak dikirim ke server mana pun.
 */

export type HasilGunung = {
  jenis: "gunung";
  gunung: GunungApiRingkas;
  /** Level yang disebut pesan; null bila pesan menyebut gunungnya tanpa level. */
  disebut: Level["angka"] | null;
  kutipan: string;
  hasil: "sama" | "berbeda" | "tanpa-level";
};

export type HasilGempa = {
  jenis: "gempa";
  disebut: number;
  kutipan: string;
  /** Kajian PVMBG terbaru dengan magnitudo yang sama (selisih ≤ 0,05). */
  cocok: Gempa[];
};

export type HasilCekKabar = {
  gunung: HasilGunung[];
  gempa: HasilGempa[];
  menyebutTsunami: boolean;
};

const ANGKA: Record<string, Level["angka"]> = { i: 1, "1": 1, ii: 2, "2": 2, iii: 3, "3": 3, iv: 4, "4": 4 };
const NAMA_LEVEL: [RegExp, Level["angka"]][] = [
  [/\bawas\b/, 4],
  [/\bsiaga\b/, 3],
  [/\bwaspada\b/, 2],
  [/\bnormal\b/, 1],
];

/** Huruf kecil, tanpa tanda baca kecuali titik/koma desimal dan tanda hubung. */
function rapikan(teks: string) {
  return teks.toLowerCase().replace(/[“”"'`*_~]/g, " ").replace(/\s+/g, " ");
}

/** Pecah ke kalimat; level dicocokkan dengan gunung yang disebut di kalimat yang sama. */
function kalimat(teks: string) {
  return teks
    .split(/(?<=[.!?])\s+|\n+/)
    .map((k) => k.trim())
    .filter(Boolean);
}

/** Level yang disebut di satu kalimat, atau null. Bila lebih dari satu level berbeda disebut, dianggap tidak jelas. */
export function levelDisebut(k: string): Level["angka"] | null {
  const t = rapikan(k);
  const ditemukan = new Set<Level["angka"]>();
  for (const m of t.matchAll(/\blevel\s*(iv|iii|ii|i|[1-4])\b/g)) ditemukan.add(ANGKA[m[1]]);
  for (const [pola, angka] of NAMA_LEVEL) if (pola.test(t)) ditemukan.add(angka);
  return ditemukan.size === 1 ? [...ditemukan][0] : null;
}

function polaNama(nama: string) {
  const inti = nama
    .toLowerCase()
    .replace(/^(gunung|g\.)\s+/, "")
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/[\s-]+/g, "[\\s-]+");
  return new RegExp(`(^|[^a-z])${inti}([^a-z]|$)`);
}

/** Magnitudo yang disebut: "M 5,2", "magnitudo 5.2", "5,2 SR", "M5.2", "magnitudo 6", "M6". */
export function magnitudoDisebut(k: string): number[] {
  const t = rapikan(k);
  const hasil = new Set<number>();
  const pola = [
    /\b(?:m|mag|magnitudo|magnitude|kekuatan)\s*[:=]?\s*(\d{1,2}[.,]\d)\b/g,
    // Bilangan bulat setelah kata magnitudo: "magnitudo 6".
    /\b(?:mag|magnitudo|magnitude|kekuatan)\s*[:=]?\s*(\d)(?![.,\d])/g,
    // Tanpa "m" di belakang angka: "2,5 m" di pesan longsor biasanya meter, bukan magnitudo.
    /\b(\d{1,2}[.,]\d)\s*(?:sr|skala richter)\b/g,
  ];
  const tambah = (s: string) => {
    const n = Number(s.replace(",", "."));
    if (n > 0 && n < 10) hasil.add(n);
  };
  for (const p of pola) {
    for (const m of t.matchAll(p)) tambah(m[1]);
  }
  // "M 6" / "M6" bilangan bulat: hanya huruf M kapital di teks asli, supaya "4 m 2 rumah" (meter) tidak terbaca.
  for (const m of k.matchAll(/\bM ?(\d)(?![.,\d])/g)) tambah(m[1]);
  return [...hasil];
}

export function cekKabar(teks: string, daftarGunung: GunungApiRingkas[], daftarGempa: Gempa[]): HasilCekKabar {
  const semua = kalimat(teks);
  const gunung: HasilGunung[] = [];
  const sudah = new Set<string>();

  for (const g of daftarGunung) {
    const pola = polaNama(g.nama);
    for (const k of semua) {
      if (!pola.test(rapikan(k))) continue;
      const disebut = levelDisebut(k);
      const kunci = `${g.nama}:${disebut ?? "-"}`;
      if (sudah.has(kunci)) continue;
      sudah.add(kunci);
      gunung.push({
        jenis: "gunung",
        gunung: g,
        disebut,
        kutipan: k.length > 220 ? `${k.slice(0, 217)}…` : k,
        hasil: disebut === null ? "tanpa-level" : disebut === g.level.angka ? "sama" : "berbeda",
      });
    }
  }

  const gempa: HasilGempa[] = [];
  const magSudah = new Set<number>();
  for (const k of semua) {
    for (const m of magnitudoDisebut(k)) {
      if (magSudah.has(m)) continue;
      magSudah.add(m);
      gempa.push({
        jenis: "gempa",
        disebut: m,
        kutipan: k.length > 220 ? `${k.slice(0, 217)}…` : k,
        cocok: daftarGempa.filter((e) => Math.abs(e.magnitudo - m) <= 0.05),
      });
    }
  }

  return { gunung, gempa, menyebutTsunami: /tsunami/i.test(teks) };
}
