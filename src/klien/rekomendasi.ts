/**
 * Pecah rekomendasi PVMBG jadi butir teks tanpa mengubah isinya. Sumber menulisnya dalam tiga bentuk:
 * - daftar <ol><li> (bentuk yang diminta kontrak);
 * - beberapa <p> yang masing-masing diawali nomor;
 * - satu teks biasa "1. … 2. … 3. …" (mis. laporan VAR yang belum dirapikan backend).
 * Bila tidak ada pola yang cocok, kembalikan null dan tampilkan HTML aslinya.
 * Hanya di browser: memakai DOMParser.
 */
export function butirRekomendasi(html: string): string[] | null {
  const doc = new DOMParser().parseFromString(html, "text/html");

  const li = [...doc.querySelectorAll("li")].map((e) => e.textContent?.trim() ?? "").filter(Boolean);
  if (li.length > 1) return li;

  const p = [...doc.querySelectorAll("p")].map((e) => e.textContent?.trim() ?? "").filter(Boolean);
  const pBernomor = p.filter((t) => /^\d+[.)]\s/.test(t));
  if (pBernomor.length > 1 && pBernomor.length === p.length) return pBernomor.map((t) => t.replace(/^\d+[.)]\s+/, ""));

  return pecahNomorBeruntun(doc.body.textContent?.trim() ?? "");
}

/**
 * Pecah teks yang diawali "1." pada nomor berikutnya yang berurutan (2., 3., …).
 * Syarat urut mencegah angka lain di kalimat, mis. "radius 3. Warga", ikut memecah.
 */
function pecahNomorBeruntun(teks: string): string[] | null {
  if (!/^1[.)]\s/.test(teks)) return null;
  const butir: string[] = [];
  let mulai = 0;
  for (let n = 2; ; n++) {
    const pola = new RegExp(`\\s${n}[.)]\\s`, "g");
    pola.lastIndex = mulai + 1;
    const cocok = pola.exec(teks);
    if (!cocok) break;
    butir.push(teks.slice(mulai, cocok.index));
    mulai = cocok.index + 1;
  }
  butir.push(teks.slice(mulai));
  const bersih = butir.map((b) => b.trim().replace(/^\d+[.)]\s+/, "")).filter(Boolean);
  return bersih.length > 1 ? bersih : null;
}
