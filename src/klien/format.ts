export const ROMAWI = { 1: "I", 2: "II", 3: "III", 4: "IV" } as const;

const TETAP_KAPITAL = new Set(["DI", "DKI", "KRB", "PVMBG", "BPBD"]);

/** "KABUPATEN SLEMAN" → "Kabupaten Sleman". Singkatan seperti "DI" tetap kapital. */
export function hurufJudul(teks: string) {
  return teks
    .toLowerCase()
    .split(/(\s+|-)/)
    .map((k) => (TETAP_KAPITAL.has(k.toUpperCase()) ? k.toUpperCase() : k.charAt(0).toUpperCase() + k.slice(1)))
    .join("");
}

/** 9.4 → "9,4 km"; di atas 10 km dibulatkan. */
export function jarak(km: number) {
  const angka = km >= 10 ? Math.round(km) : Math.round(km * 10) / 10;
  return `${angka.toLocaleString("id-ID")} km`;
}
