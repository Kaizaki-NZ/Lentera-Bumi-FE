# Lentera Bumi

Aplikasi web dan PWA yang mengubah data resmi MAGMA Indonesia (PVMBG) menjadi panduan berbahasa sehari-hari sesuai lokasi warga. Dibuat untuk MAGMA API Hackathon 2026.

Repo ini berisi **frontend**. Backend (API, klien MAGMA, PostgreSQL, push) ada di repo terpisah.

## Menjalankan

```bash
npm install
cp .env.example .env.local
npm run dev
```

Buka http://localhost:3000.

- **Tanpa backend:** biarkan `NEXT_PUBLIC_API_TIRUAN=1`. Data diambil dari `mocks/`.
- **Dengan backend:** jalankan backend, isi `BACKEND_URL` (mis. `http://localhost:4000`), lalu set `NEXT_PUBLIC_API_TIRUAN=0`. Semua permintaan `/api/*` diteruskan ke backend.

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan |
| `npm run lint` | ESLint |
| `npm run typecheck` | Pemeriksaan tipe TypeScript |
| `npm run build` | Build produksi (`BACKEND_URL` dibaca saat build) |
| `npm run kontrak:ekspor` | Ekspor skema kontrak ke `docs/kontrak/*.schema.json` untuk backend |

## Struktur

| Folder | Isi |
| --- | --- |
| `src/app/(situs)` | Halaman |
| `src/komponen` | Komponen UI (`Atribusi`, `LabelLevel`, …) |
| `src/klien` | Pemanggil `/api` dan saklar data tiruan |
| `src/kontrak` | Skema Zod semua permintaan dan respons |
| `mocks/` | Data tiruan berbentuk persis kontrak |
| `docs/kontrak/` | JSON Schema hasil ekspor |

Dokumen: [`docs/PRD.md`](docs/PRD.md), [`docs/KONTRAK-API.md`](docs/KONTRAK-API.md).
