# Atribusi, lisensi, dan penggunaan AI — Lentera Bumi

Daftar sumber data, komponen pihak ketiga (SBOM), karya sendiri, dan penggunaan asisten AI untuk frontend dan backend Lentera Bumi. Disusun untuk Peraturan 6.5 dan 9.6 serta Ketentuan Teknis 10.1–10.7 MAGMA API Hackathon 2026. Ringkasannya ada di README.

## 1. Sumber data

| Data | Sumber | Ketentuan |
| --- | --- | --- |
| Status dan tingkat aktivitas gunung api, VAR, VEN, VONA, foto visual, helicorder, laporan khusus | MAGMA Indonesia, PVMBG (MAGMA Open API v2) | Ditampilkan sesuai sumber resmi, tanpa ditafsir ulang atau diprakirakan. Penggunaan tidak memberi hak milik atas API, data, maupun sistem MAGMA. |
| Kajian gempa bumi | MAGMA Indonesia, PVMBG | Sama seperti di atas |
| Tanggapan kejadian gerakan tanah | MAGMA Indonesia, PVMBG | Sama seperti di atas |
| Zona KRB, kerentanan gerakan tanah, rawan gempa, zona tsunami, pemodelan | MAGMA Indonesia, PVMBG (Geohazard Location Awareness) | Data pemodelan (`volcano_advisory`) selalu ditandai sementara dan tidak disajikan sebagai KRB. |
| Provinsi, kabupaten/kota, dan kecamatan | MAGMA Indonesia, PVMBG (Wilayah Administratif) | Sama seperti di atas |
| Peta zona resmi (KRB gunung api, zona rekomendasi, kerentanan gerakan tanah, prakiraan gerakan tanah bulanan, KRB gempa bumi, KRB dan potensi tsunami) | MAGMA Indonesia, PVMBG (GeoServer WMS publik `vsi.esdm.go.id`, workspace `pmbgi`) | Ditampilkan apa adanya dengan legenda resmi. Ubin diambil langsung oleh browser warga dengan opsi hemat permintaan (lihat KONTRAK-API §3.9). |
| Peta dasar (mode Jalan, default) | © kontributor OpenStreetMap | Data ODbL; ubin mengikuti kebijakan pemakaian ubin OSM |
| Peta dasar Topografi (Peta Risiko, opsional) | OpenTopoMap (`tile.opentopomap.org`), data © kontributor OpenStreetMap & SRTM | CC-BY-SA 3.0 (gaya peta) dan ODbL (data OSM); tanpa kunci API, diizinkan khusus di `img-src` CSP |
| Citra satelit bebas awan & label (Peta Risiko, opsional) | Sentinel-2 Cloudless 2016 (`s2cloudless_3857`) dan overlay label OSM (`overlay_bright_3857`) oleh EOX IT Services GmbH (`tiles.maps.eox.at`, `s2maps.eu`) | CC BY 4.0 (mengandung data Copernicus Sentinel termodifikasi) dan data label © kontributor OpenStreetMap (ODbL); tanpa kunci API, diizinkan khusus di `img-src` CSP |
| Peta Indonesia statis di Beranda (`public/gambar/peta-indonesia.webp`) | Natural Earth 1:10m: Shaded Relief (`SR_HR`) dan Land (`ne_10m_land`), naturalearthdata.com | Domain publik. Dipotong ke 94,6–141,4° BT dan 6,4° LU–11,2° LS, diwarnai palet situs, laut dibuat transparan. Tanpa permintaan ke server peta saat dibuka. |
| Jalan dan fasilitas umum untuk jalur ke titik aman | © kontributor OpenStreetMap, lewat Overpass API dan OSRM (dipanggil backend) | Data ODbL. OSRM berlisensi BSD-2-Clause dan bisa di-host sendiri oleh PVMBG (`OSRM_BASE_URL` untuk kendaraan; sejak v0.6.1 `OSRM_FOOT_BASE_URL` untuk jalan kaki, instans FOSSGIS `routing.openstreetmap.de/routed-foot`). Jalur ini alat bantu, bukan jalur evakuasi resmi BPBD/BNPB. |
| Kandidat titik kumpul (balai desa, lapangan, fasilitas kesehatan) | © kontributor OpenStreetMap, lewat OSM Nominatim (`NOMINATIM_BASE_URL`) dengan cadangan Photon (`PHOTON_BASE_URL`, Apache-2.0) dan Overpass, dipanggil backend v0.4.1 | Data ODbL; ketiga mesin bisa di-host sendiri. Setiap kandidat dicek zonanya ke `my-location` MAGMA. Label di layar: dari kontributor OSM, bukan BPBD. |
| Nomor BPBD kabupaten dan provinsi | Direktori publik situs resmi pemerintah daerah (`.go.id`) dan BNPB, dikelola backend (`src/data/bpbdContacts.ts`, `GET /api/darurat/kontak`) | Frontend tidak menulis nomor BPBD sendiri. Bila kabupaten belum ada di direktori, tampil BPBD provinsi dan nomor nasional 112/117/115/119. |
| Peringatan dini cuaca dan gempa terkini | BMKG (Badan Meteorologi, Klimatologi, dan Geofisika): feed CAP v1.2 nowcast `bmkg.go.id/alerts/nowcast/id` dan data gempa terbuka BMKG, dipanggil backend v0.5.0 (`/api/bmkg/peringatan-cuaca`, `/api/bmkg/gempa-terkini`) | Data terbuka Pemerintah RI, tanpa kunci API; feed nowcast CAP mencantumkan `<copyright>public domain</copyright>` (dicek tim backend, `docs/SBOM-DAN-LISENSI-BACKEND.md`). Wajib menyebut BMKG sebagai sumber secara jelas, tidak mengubah makna, dan tidak mengakses secara masif (batas 60 permintaan/menit/IP; backend memakai cache 2–5 menit). Di layar tampil di kartu terpisah berlabel "Sumber: BMKG (Badan Meteorologi, Klimatologi, dan Geofisika)", tidak dicampur dengan atribusi PVMBG, dan tidak mengubah mode Siaga Rumah. |
| Umpan Atom kabar gunung api | MAGMA Indonesia, PVMBG, disusun backend v0.5.0 (`/api/feed/kabar.xml`) | Judul dan status verbatim PVMBG; setiap entri diakhiri "Sumber: MAGMA Indonesia, PVMBG. Bukan kanal peringatan resmi." |
| Foto latar hero Beranda (`public/gambar/hero-merapi-1600.jpg`, `-800.jpg`) | "Mount Merapi in 2014" oleh Crisco 1492, Wikimedia Commons (https://commons.wikimedia.org/w/index.php?curid=32208030) | CC BY-SA 3.0. Foto hanya diperkecil dan dikompres; lapisan krem dan cokelat ditambahkan lewat CSS. Kredit tampil di pojok hero dan di halaman Tentang Data. |
| Foto sampul artikel `hujan-abu-turun` (`public/gambar/sampul-sinabung.jpg`) | "Mount Sinabung from Jalan Lau Kawar 02" oleh Christian Advs Sltg, Wikimedia Commons (https://commons.wikimedia.org/w/index.php?curid=76003897) | CC BY-SA 4.0. Dipotong 3:2 dan diperkecil. Kredit di halaman Tentang Data. |
| Foto sampul artikel `arti-level-gunung-api` (`public/gambar/sampul-bromo.jpg`) | "Bromo and Semeru volcanoes, Java, Indonesia, 20220820 0755 9546" oleh Jakub Hałun, Wikimedia Commons | CC BY-SA 4.0. Dipotong 3:2 dan diperkecil. Kredit di halaman Tentang Data. Kabar resmi PVMBG sengaja tanpa foto. |
| Logo Lentera Bumi (`public/gambar/merek-lentera*.svg`, favicon, ikon PWA) | Dibuat tim untuk proyek ini (Figma, "Opsi 1 · Lentera", isi Gunung & laut) | Milik tim, dirilis bersama kode di bawah lisensi repo. Bukan logo PVMBG, ESDM, BNPB, atau BPBD. |

Setiap tampilan data mencantumkan "MAGMA Indonesia, PVMBG", waktu terbit atau pembaruan, dan pernyataan bahwa Lentera Bumi **bukan kanal peringatan resmi PVMBG**. Hanya backend yang memanggil MAGMA; frontend tidak pernah memanggilnya langsung.

Isi Panduan Siaga dan artikel ditulis sendiri dengan merujuk buku saku BNPB "Tanggap Tangkas Tangguh Menghadapi Bencana", rekomendasi PVMBG di MAGMA Indonesia, dan panduan gempa dan tsunami BMKG. Sumber dicantumkan di setiap halaman.

## 2. Ringkasan kepatuhan open source

- Semua komponen runtime, frontend dan backend, berlisensi open source dengan lisensi yang jelas.
- Tidak ada SDK proprietary. Backend memakai Supabase hanya sebagai PostgreSQL lewat driver `pg` standar, dan bisa dipindah ke PostgreSQL self-host (`postgres:16-alpine`) tanpa mengubah kode.
- Tidak ada komponen GPL atau AGPL, tidak ada layanan AI/LLM saat aplikasi berjalan, dan tidak ada SDK Firebase/FCM. Push memakai Web Push VAPID standar.
- `npm audit --omit=dev` frontend: 0 kerentanan (diverifikasi ulang 13 Des 2026, setelah penambahan `motion`).
- Backend v0.6.3 (commit `8233796`): `npm audit` (produksi dan pengembangan) 0 kerentanan, `npm run typecheck` dan `npm run build` lulus, 10 suite / 45 tes Vitest lolos (laporan tim backend, 13 Des 2026). 177 paket produksi (langsung dan transitif) berlisensi open source permisif atau lemah (MIT, BSD-2/3-Clause, Apache-2.0, ISC, Zlib, BlueOak-1.0.0, MPL-2.0 tanpa modifikasi).

## 3. Frontend

### Runtime dan dependensi produksi

| Komponen | Versi | Sumber | Lisensi | Peran |
| --- | --- | --- | --- | --- |
| Node.js | 22 (image `node:22-alpine`) | https://nodejs.org | MIT | Runtime server Next.js |
| Next.js | 16.5.1 | https://nextjs.org | MIT | Kerangka aplikasi, proxy `/api/*` ke backend, header keamanan |
| React, React DOM | 19.3.1 | https://react.dev | MIT | Antarmuka |
| Leaflet | 1.9.4 | https://leafletjs.com | BSD-2-Clause | Peta Risiko, lapisan WMS zona resmi, peta rute titik aman, dan pilih titik di peta |
| Lucide (`lucide-react`) | 1.89.0 | https://lucide.dev | ISC | Ikon |
| Zod | 4.6.7 | https://zod.dev | MIT | Skema kontrak API dan validasi respons |
| Motion (`motion`, beserta `framer-motion`, `motion-dom`, `motion-utils`) | 15.0.2 | https://motion.dev | MIT | Animasi judul yang muncul per kata, serta kartu yang muncul saat di-scroll dan terangkat saat disorot, di semua halaman |
| `tslib` | 2.9.1 | https://github.com/microsoft/tslib | 0BSD | Pembantu runtime TypeScript, dependensi tidak langsung Motion |
| Plus Jakarta Sans | lewat `next/font` | https://fonts.google.com | SIL Open Font License 1.1 | Satu-satunya huruf (judul, isi, dan data); di-host sendiri saat build |
| `caniuse-lite` | 1.0.30001832 | https://github.com/browserslist/caniuse-lite | CC-BY-4.0 | Data dukungan browser, dependensi tidak langsung Next.js (lewat browserslist); dipakai saat build |

### Alat pengembangan

| Komponen | Versi | Lisensi |
| --- | --- | --- |
| TypeScript | 5.9.3 | Apache-2.0 |
| ESLint, `eslint-config-next` | 10.16.0, 16.5.1 | MIT |
| tsx | 4.23.15 | MIT |
| `@types/leaflet`, `@types/node`, `@types/react`, `@types/react-dom` | 1.9.23, 20, 19, 19 | MIT |

## 4. Backend

Disalin dari SBOM repo backend.

### Runtime dan infrastruktur

| Komponen | Versi | Sumber | Lisensi | Peran |
| --- | --- | --- | --- | --- |
| Node.js (termasuk `node:sqlite`) | >= 22.13.0 (image `node:24-alpine`, uji lokal 26.13.1) | https://nodejs.org | MIT | Runtime dan cadangan SQLite bawaan |
| PostgreSQL | 17.12 (Supabase Cloud, Singapura) / 16-alpine (self-host) | https://www.postgresql.org | PostgreSQL License | Cache, token terenkripsi, langganan push, status worker |
| Caddy (templat reverse proxy) | 2.x | https://caddyserver.com | Apache-2.0 | Terminasi HTTPS dan penimpaan `X-Forwarded-For` |

### Dependensi produksi

| Paket | Versi | Sumber | Lisensi | Peran |
| --- | --- | --- | --- | --- |
| `fastify` | 5.12.9 | https://fastify.dev | MIT | Server HTTP dan logging terstruktur |
| `@fastify/helmet` | 13.2.1 | https://github.com/fastify/fastify-helmet | MIT | Header keamanan HTTP |
| `zod` | 4.6.7 | https://zod.dev | MIT | Validasi query, body, dan env |
| `pg` | 8.23.1 | https://github.com/brianc/node-postgres | MIT | Driver PostgreSQL |
| `web-push` | 3.6.7 | https://github.com/web-push-libs/web-push | MPL-2.0 (tidak dimodifikasi) | Pengiriman Web Push VAPID |
| `sanitize-html` | 2.18.2 | https://github.com/apostrophecms/sanitize-html | MIT | Sanitasi HTML dengan daftar putih tag |
| `jimp` | 2.3.0 | https://jimp-dev.github.io/jimp/ | MIT | Kompresi dan resize gambar besar (> 250 KB) ke JPEG maks. 1200 px di proxy `/api/gambar`, murni JavaScript tanpa binari native |
| `fast-xml-parser` | 5.12.1 | https://github.com/NaturalIntelligence/fast-xml-parser | MIT | Parser XML CAP dan Atom, `processEntities: false` |

### Alat pengembangan dan pengujian

| Paket | Versi | Lisensi |
| --- | --- | --- |
| `typescript` | 5.9.3 | Apache-2.0 |
| `tsx` | 4.23.16 | MIT |
| `vitest` | 5.1.2 | MIT |
| `ajv`, `ajv-formats` | 8.20.0, 3.0.1 | MIT |
| `@types/node`, `@types/pg`, `@types/sanitize-html`, `@types/web-push` | 22.20.8, 8.23.1, 2.16.2, 3.6.4 | MIT |

## 5. Karya sendiri

Dibuat tim untuk Lentera Bumi, tidak diambil dari template, kit UI, atau desain pihak lain:

- Konsep produk, arsitektur informasi, alur pengguna, dan teks antarmuka.
- Palet Warm Brown, token warna dan gerak, serta komponen antarmuka.
- Logo, ikon aplikasi, dan ikon gerakan tanah (Lucide tidak menyediakan ikon longsor).
- Isi Panduan Siaga dan artikel.
- Kode frontend dan backend.

Ilustrasi peta titik di desain Figma memakai garis pantai Natural Earth 1:110m (domain publik, https://www.naturalearthdata.com), diambil lewat world.geo.json. Ilustrasi ini tidak dipakai di aplikasi.

## 6. Penggunaan asisten kecerdasan artifisial

| Asisten | Bagian | Dipakai untuk |
| --- | --- | --- |
| Claude (Anthropic), model Claude Opus 5.5, lewat Claude Code dan konektor Figma | Desain dan frontend | Menyusun PRD, arsitektur informasi, dan teks antarmuka. Membangun layar dan komponen di Figma. Menulis dan meninjau kode frontend. Membaca dokumentasi API MAGMA dan peraturan lomba, lalu menyesuaikan desain dan kode dengan endpoint dan ketentuannya. Meninjau kepatuhan terhadap aturan atribusi, privasi, keamanan, dan aksesibilitas. |
| Google Antigravity (Gemini) | Backend dan finalisasi frontend | Merancang arsitektur backend dan kerangka TypeScript/Fastify. Menormalkan keanehan data MAGMA API v2. Memperkuat kontrol keamanan (anti-SSRF, sanitasi HTML, anti-XXE, RLS, redaksi log). Menyusun uji Vitest dan Ajv. Menulis dokumentasi teknis dan SBOM. Di tahap akhir frontend: menambahkan tanda mode pada pemilih multi-rumah, tombol Bacakan arahan (Web Speech API), kompas arah titik kumpul (`DeviceOrientationEvent`), dan sinkronisasi kepatuhan dokumentasi. |

Lentera Bumi **tidak memanggil layanan AI atau LLM apa pun saat berjalan**. Data, status, rekomendasi, dan isi notifikasi berasal dari MAGMA Open API v2 secara deterministik, tanpa perubahan makna, prakiraan, atau skor buatan.

Semua keluaran AI ditinjau dan diputuskan oleh tim, lalu diuji (lint, typecheck, uji otomatis, `npm audit`, dan uji langsung). Tim bertanggung jawab penuh atas kebenaran, keamanan, dan kepatuhan lisensi seluruh karya, termasuk bagian yang dibuat dengan bantuan AI, dan mampu menjelaskan setiap bagiannya. Tidak ada kredensial MAGMA atau dokumen NDA di kode sumber, repositori, maupun image Docker.

## 7. Alat bantu pengembangan

Alat ini tidak termasuk kewajiban open source menurut Ketentuan Teknis angka 10.3: Figma (desain dan prototipe), Claude Code, dan Google Antigravity (asisten AI).

## 8. Hak kekayaan intelektual

Sesuai Peraturan Bagian 9, hak ekonomi atas desain, kode, dan dokumentasi Lentera Bumi dialihkan kepada PVMBG, Badan Geologi, Kementerian ESDM. Hak moral tetap pada tim. Komponen pihak ketiga tetap tunduk pada lisensinya masing-masing.
