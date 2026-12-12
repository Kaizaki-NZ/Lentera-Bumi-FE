# Deploy frontend ke Coolify

Panduan memasang frontend Lentera Bumi di Coolify, server yang sama dengan backend (`api.lenterabumi.web.id`). Repo sudah berisi `Dockerfile`, jadi Coolify tinggal membangunnya.

## Yang dibutuhkan

- Akses ke dasbor Coolify yang dipakai backend.
- Domain untuk frontend, yaitu `lenterabumi.web.id`, yang bisa diatur di DNS (Cloudflare).
- Alamat backend: `https://api.lenterabumi.web.id`.

Frontend tidak memegang rahasia apa pun. Kunci MAGMA, VAPID privat, dan kredensial Supabase tetap hanya di backend.

## 1. DNS

Di Cloudflare, tambahkan record untuk domain frontend, sama seperti record `api` milik backend:

| Type | Name | Content | Proxy |
| --- | --- | --- | --- |
| A | `@` (`lenterabumi.web.id`) | IP server Coolify | Sama dengan record `api` |

Bila proxy Cloudflare (awan oranye) menyala, pastikan mode SSL/TLS di Cloudflare **Full (strict)**. Mode Flexible membuat pengalihan HTTPS berputar tanpa henti.

## 2. Buat resource di Coolify

1. Buka project yang sama dengan backend, lalu pilih environment-nya (mis. `production`).
2. Klik **+ New**, lalu pilih **Public Repository**. Repo ini publik, jadi tidak perlu GitHub App.
3. Isi **Repository URL**: `https://github.com/Kaizaki-NZ/Lentera-Bumi-FE`, lalu klik **Check repository**.
4. Atur:
   - **Branch**: `main`
   - **Build Pack**: `Dockerfile`. Jangan pakai Nixpacks, karena Dockerfile sudah mengatur build dan pengguna non-root.
   - **Base Directory**: `/`
   - **Ports Exposes**: `3000`
5. Klik **Continue**.

## 3. Domain

Di tab **General**, isi **Domains** dengan `https://lenterabumi.web.id` (pakai `https://`). Coolify memasang sertifikat Let's Encrypt otomatis.

HTTPS wajib: GPS, notifikasi push, service worker (offline), dan pemasangan PWA tidak jalan di HTTP.

## 4. Environment variables

Di tab **Environment Variables**, tambahkan tiga variabel berikut. Dua yang pertama **harus dicentang sebagai build variable** (tergantung versi Coolify: *Build Variable?* atau *Available at Buildtime*), karena dibaca saat `npm run build`.

| Key | Value | Build variable |
| --- | --- | --- |
| `BACKEND_URL` | `https://api.lenterabumi.web.id` | Ya |
| `NEXT_PUBLIC_API_TIRUAN` | `0` | Ya |
| `INTERNAL_PROXY_SECRET` | nilai dari tim backend | **Tidak** (hanya runtime, centang *Is Literal* / *Secret* bila ada) |

Catatan:
- `BACKEND_URL` ditulis tanpa garis miring di akhir.
- Mengubah salah satu variabel ini butuh **Redeploy** (build ulang), bukan sekadar restart.
- `INTERNAL_PROXY_SECRET` sengaja bukan build variable agar tidak ikut tertanam di image. Nilainya harus sama persis dengan yang dipasang di backend.
- Jangan tambahkan kunci MAGMA atau rahasia backend lainnya di sini.

## 5. Deploy

Klik **Deploy**. Build pertama sekitar 2–5 menit. Di log, tunggu baris seperti:

```
✓ Compiled successfully
...
Ready in ...
```

Coolify menandai aplikasi sehat bila `HEALTHCHECK` di Dockerfile (`GET /offline`) berhasil.

**Deploy otomatis (opsional):** di tab **Webhooks**, salin URL deploy, lalu tambahkan sebagai webhook di GitHub (Settings → Webhooks, event *push*). Setiap push ke `main` lalu memicu deploy baru.

## 6. Cek setelah deploy

Di laptop:
- [ ] `https://lenterabumi.web.id` tampil dengan data asli, tanpa label "Data tiruan".
- [ ] `https://lenterabumi.web.id/api/kesehatan` membalas `{"status":"ok","mode":"live",...}`. Ini tanda frontend tersambung ke backend.
- [ ] Detail gunung api, Gempa, Gerakan Tanah, dan Peta Risiko terbuka tanpa galat.

Di HP (Chrome Android dan Safari iOS):
- [ ] Cek Lokasi dengan GPS memberi hasil.
- [ ] Pantau lokasi: izin notifikasi diminta dan langganan berhasil dibuat.
- [ ] Menu browser → *Tambahkan ke layar utama*. Di iOS, notifikasi push hanya jalan setelah aplikasi dipasang.
- [ ] Buka sekali saat online, lalu nyalakan mode pesawat dan buka lagi. Halaman tetap tampil dengan label "Data lama".

## Bila ada masalah

| Gejala | Penyebab dan perbaikan |
| --- | --- |
| Build gagal: `BACKEND_URL belum diisi` | Variabel belum ada atau belum dicentang sebagai build variable. |
| Build gagal: `Build production ditolak: NEXT_PUBLIC_API_TIRUAN=1` | Isi `NEXT_PUBLIC_API_TIRUAN=0` sebagai build variable. |
| Halaman tampil, tetapi semua data galat dan `/api/kesehatan` 500 | `BACKEND_URL` salah, atau backend mati. Perbaiki nilainya lalu **Redeploy**. |
| `ERR_TOO_MANY_REDIRECTS` | Cloudflare SSL/TLS masih Flexible. Ganti ke Full (strict). |
| Notifikasi atau GPS tidak muncul | Situs dibuka lewat `http://`. Pastikan domain memakai `https://`. |
| Data tidak berubah setelah backend diperbaiki | Respons API disimpan service worker sebagai cadangan offline. Muat ulang halaman saat online. |

## Rincian teknis

- `next.config.ts` memakai `output: "standalone"`. Image akhir hanya berisi `server.js`, `.next/static`, dan `public` (sekitar 32 MB di luar image dasar Node).
- Image memakai `node:22-alpine` dan berjalan sebagai pengguna `lentera` (bukan root) di port 3000.
- `/api/*` diteruskan ke `BACKEND_URL` oleh proxy di server Next.js (`src/app/api/[...path]/route.ts`), lengkap dengan `X-Internal-Proxy-Secret` dan IP warga di `X-Client-IP`. Browser tidak pernah memanggil backend langsung, jadi tidak perlu CORS.
- IP warga diambil dari `CF-Connecting-IP`, lalu `X-Real-IP`, lalu `X-Forwarded-For`. Urutan ini aman bila domain frontend lewat Cloudflare (header itu ditimpa Cloudflare). Bila tidak lewat Cloudflare, pastikan proxy di depan (Traefik) membuang `CF-Connecting-IP` dari klien.
- Header keamanan (CSP, HSTS, `X-Frame-Options`, `Permissions-Policy`) dikirim oleh Next.js dan tidak perlu diatur di Coolify.
- `.dockerignore` mencegah `.env*` (kecuali `.env.example`), `node_modules`, dan dokumen internal ikut ke image.
