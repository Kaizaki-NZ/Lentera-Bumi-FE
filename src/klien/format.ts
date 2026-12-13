export const ROMAWI = { 1: "I", 2: "II", 3: "III", 4: "IV" } as const;

const TETAP_KAPITAL = new Set(["DI", "DKI", "KRB", "PVMBG", "BPBD"]);
/** Kata sambung tetap huruf kecil di tengah nama: "Daerah Istimewa Yogyakarta dan Jawa Tengah". */
const SAMBUNG = new Set(["dan", "atau"]);

/** "KABUPATEN SLEMAN" → "Kabupaten Sleman". Singkatan seperti "DI" tetap kapital. */
export function hurufJudul(teks: string) {
  return teks
    .toLowerCase()
    .split(/(\s+|-)/)
    .map((k, i) =>
      TETAP_KAPITAL.has(k.toUpperCase())
        ? k.toUpperCase()
        : i > 0 && SAMBUNG.has(k)
          ? k
          : k.charAt(0).toUpperCase() + k.slice(1),
    )
    .join("");
}

const ZONA_IANA = { WIB: "Asia/Jakarta", WITA: "Asia/Makassar", WIT: "Asia/Jayapura" } as const;
const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/**
 * Waktu resmi sumber dalam format Indonesia, mis. "13 Des 2026, 19.30 WIB", di zona waktu yang disebut
 * sumber (bukan zona perangkat). Bila `iso` kosong, `lokal` ("YYYY-MM-DD HH:MM:SS") diurai apa adanya.
 */
export function waktuResmi(w: { lokal: string; zona: keyof typeof ZONA_IANA; iso: string | null }): string {
  if (w.iso) {
    const t = new Date(w.iso);
    if (!Number.isNaN(t.getTime())) {
      const teks = new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: ZONA_IANA[w.zona],
      }).format(t);
      return `${teks} ${w.zona}`;
    }
  }
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(w.lokal);
  if (!m) return `${w.lokal} ${w.zona}`;
  return `${Number(m[3])} ${BULAN[Number(m[2]) - 1] ?? m[2]} ${m[1]}, ${m[4]}.${m[5]} ${w.zona}`;
}

/** "2026-12-07" → "7 Des 2026". Diurai sebagai tanggal kalender, jadi tidak bergeser hari. */
export function tanggalResmi(tanggal: string | null | undefined): string | null {
  if (!tanggal) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(tanggal);
  if (!m) return tanggal;
  return `${Number(m[3])} ${BULAN[Number(m[2]) - 1] ?? m[2]} ${m[1]}`;
}

/** 9.4 → "9,4 km"; di atas 10 km dibulatkan. */
export function jarak(km: number) {
  const angka = km >= 10 ? Math.round(km) : Math.round(km * 10) / 10;
  return `${angka.toLocaleString("id-ID")} km`;
}
