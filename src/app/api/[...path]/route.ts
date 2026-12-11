import type { NextRequest } from "next/server";

/**
 * Proxy /api/* ke backend, dijalankan di server Next.js.
 *
 * Menggantikan `rewrites()` karena rewrites tidak bisa menambah header. Proxy ini:
 * - menyisipkan `X-Internal-Proxy-Secret` (env INTERNAL_PROXY_SECRET). Nilainya hanya ada di server,
 *   tidak pernah sampai ke browser. Bila backend sudah mengaktifkannya, permintaan ke backend tanpa
 *   header ini ditolak 403, jadi backend tidak bisa dipakai langsung dari luar;
 * - meneruskan IP warga di `X-Client-IP` agar rate limit backend dihitung per warga, bukan per server FE.
 *   Backend hanya memercayai header ini bila rahasianya cocok.
 *
 * BACKEND_URL dan INTERNAL_PROXY_SECRET dibaca saat server berjalan.
 */

const HEADER_PERMINTAAN = [
  "content-type",
  "accept",
  "if-none-match",
  "x-forwarded-for",
  "x-real-ip",
];
const HEADER_RESPONS = [
  "content-type",
  "cache-control",
  "etag",
  "location",
  "retry-after",
  "x-content-type-options",
  "content-security-policy",
  "referrer-policy",
  "cross-origin-resource-policy",
  // Waktu terbit lapisan peta PVMBG pada gambar legenda WMS (kontrak v0.4).
  "x-diperbarui-sumber",
];

/** Body terbesar yang dikirim FE (cek lokasi, langganan push) jauh di bawah ini. */
const BATAS_BODY = 16 * 1024;
const BATAS_WAKTU_MS = 25_000;

// Hanya huruf, angka, dan tanda yang dipakai alamat backend. Menolak "..", garis miring, dan karakter kendali.
const SEGMEN_SAH = /^[A-Za-z0-9._~-]+$/;

function galat(status: number, kode: string, pesan: string) {
  return Response.json(
    { galat: { kode, pesan } },
    { status, headers: { "cache-control": "no-store" } },
  );
}

function ipWarga(req: NextRequest) {
  return (
    req.headers.get("cf-connecting-ip") ??
    req.headers.get("x-real-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    null
  );
}

async function teruskan(
  req: NextRequest,
  ctx: RouteContext<"/api/[...path]">,
): Promise<Response> {
  const backend = process.env.BACKEND_URL?.replace(/\/+$/, "");
  if (!backend)
    return galat(
      503,
      "BACKEND_BELUM_DIATUR",
      "Alamat backend belum diatur di server.",
    );

  const { path } = await ctx.params;
  const segmenSah = path.every(
    (s) => SEGMEN_SAH.test(s) && s !== "." && s !== "..",
  );
  if (!segmenSah)
    return galat(400, "ALAMAT_TIDAK_SAH", "Alamat API tidak sah.");
  const tujuan = `${backend}/api/${path.join("/")}${req.nextUrl.search}`;

  const headers = new Headers();
  for (const nama of HEADER_PERMINTAAN) {
    const nilai = req.headers.get(nama);
    if (nilai) headers.set(nama, nilai);
  }
  const ip = ipWarga(req);
  if (ip) headers.set("x-client-ip", ip);
  const rahasia = process.env.INTERNAL_PROXY_SECRET;
  if (rahasia) headers.set("x-internal-proxy-secret", rahasia);

  let body: ArrayBuffer | undefined;
  if (req.method !== "GET" && req.method !== "HEAD") {
    if (Number(req.headers.get("content-length") ?? 0) > BATAS_BODY)
      return galat(413, "BODY_TERLALU_BESAR", "Isi permintaan terlalu besar.");
    body = await req.arrayBuffer();
    if (body.byteLength > BATAS_BODY)
      return galat(413, "BODY_TERLALU_BESAR", "Isi permintaan terlalu besar.");
  }

  let hulu: Response;
  try {
    // Satu-satunya fetch langsung di src/app: inilah proxy yang dipakai api.ts.
    // eslint-disable-next-line no-restricted-globals
    hulu = await fetch(tujuan, {
      method: req.method,
      headers,
      body,
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(BATAS_WAKTU_MS),
    });
  } catch {
    return galat(
      502,
      "BACKEND_TIDAK_TERJANGKAU",
      "Server data sedang tidak bisa dihubungi. Coba lagi sebentar.",
    );
  }

  const keluar = new Headers();
  for (const nama of HEADER_RESPONS) {
    const nilai = hulu.headers.get(nama);
    if (nilai) keluar.set(nama, nilai);
  }
  const tanpaIsi =
    hulu.status === 204 || hulu.status === 304 || req.method === "HEAD";
  return new Response(tanpaIsi ? null : hulu.body, {
    status: hulu.status,
    headers: keluar,
  });
}

export const GET = teruskan;
export const HEAD = teruskan;
export const POST = teruskan;
export const PATCH = teruskan;
export const DELETE = teruskan;
