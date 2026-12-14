# Lentera Bumi

Aplikasi web dan PWA yang mengubah data resmi MAGMA Indonesia (PVMBG) menjadi panduan berbahasa sehari-hari sesuai lokasi warga. Dibuat untuk MAGMA API Hackathon 2026.

**Coba langsung:** [lenterabumi.web.id](https://lenterabumi.web.id) · API backend: [api.lenterabumi.web.id](https://api.lenterabumi.web.id/api/kesehatan) · Umpan Atom: [`/api/feed/kabar.xml`](https://lenterabumi.web.id/api/feed/kabar.xml)

**Repositori:**
- Frontend (repo ini): [github.com/Kaizaki-NZ/Lentera-Bumi-FE](https://github.com/Kaizaki-NZ/Lentera-Bumi-FE)
- Backend (proxy MAGMA, cache, PostgreSQL di Supabase, pengiriman push): [github.com/masean24/Lentera-Bumi-BE](https://github.com/masean24/Lentera-Bumi-BE)

Frontend tidak pernah memanggil MAGMA langsung dan tidak menyimpan kredensial apa pun.

> Lentera Bumi **bukan kanal peringatan resmi PVMBG**. Status dan data ditampilkan sesuai sumber, tanpa ditafsir ulang atau diprakirakan. Saat bencana, ikuti arahan BPBD dan petugas setempat.

## Masalah yang diselesaikan

Saat status gunung api naik atau gempa terasa, warga biasanya tahu dari pesan berantai yang tidak jelas sumbernya. Data resmi MAGMA sebenarnya lengkap, tetapi ditulis untuk kalangan teknis: level, KRB, kajian, dan rekomendasi radius tidak langsung menjawab pertanyaan warga, yaitu *"Apakah rumah saya terdampak, dan apa yang harus saya lakukan?"*

Lentera Bumi menjawab pertanyaan itu dari satu titik lokasi:

- Mencocokkan lokasi warga dengan zona rawan PVMBG (KRB gunung api, kerentanan gerakan tanah, rawan gempa, tsunami).
- Menunjukkan arah dan jalur ke titik aman terdekat yang berada di luar zona bahaya resmi, menjauhi puncak gunung dan arah sebaran abu terbaru. Jalur ini alat bantu navigasi, bukan jalur evakuasi resmi BPBD/BNPB.
- Menampilkan status gunung api, kajian gempa, dan tanggapan gerakan tanah dengan bahasa sehari-hari, sambil tetap menyebut sumber dan waktu pembaruannya.
- Mengirim notifikasi saat level gunung api di sekitar lokasi yang dipantau berubah atau ada kajian gempa baru.
- Tetap bisa dibuka saat sinyal lemah atau hilang.

## Fitur

| Halaman | Isi |
| --- | --- |
| **Siaga Rumah (`/rumah`)** | Fitur utama: warga memilih lokasi rumah sekali (bisa menyimpan sampai 3 rumah di HP, mis. rumah sendiri dan rumah orang tua, tanpa menyimpan koordinat), lalu tampilan berubah otomatis mengikuti level resmi PVMBG dalam 4 mode (*Bersiap*, *Periksa*, *Siap mengungsi*, *Darurat*). Tanda mode tiap rumah tampil langsung di tombol pemilih rumah. Dilengkapi pemilihan titik kumpul keluarga, kontak BPBD kabupaten/provinsi, latihan evakuasi keluarga, tombol **Bacakan arahan** (`Web Speech API`, suara tenang `id-ID`), **kompas arah titik kumpul** (`DeviceOrientationEvent` dengan cadangan arah statis terhadap Utara), kabar gerakan tanah dan kartu BMKG terpisah, serta simulasi mode berlabel jelas. |
| **Beranda** | Ringkasan gunung api di atas Normal, gempa terbaru, tanggapan gerakan tanah, dan pintu masuk Siaga Rumah serta Cek Lokasi. Peta relief Indonesia (Natural Earth) menandai lokasi gunung api tanpa memanggil server peta. Di HP tampil padat: bento 2×2 dan kartu geser samping. |
| **Cek Lokasi** | Tiga cara menentukan lokasi: GPS, pilih titik di peta, atau pilih kecamatan. Hasil per titik menampilkan zona KRB, gerakan tanah, gempa, dan tsunami, gunung terdekat, rekomendasi PVMBG, tautan "Jadikan rumah saya", serta tombol "Pantau lokasi ini". Dari hasil itu warga bisa mencari **jalur ke titik aman** (kompas, rute jalan OpenStreetMap, titik tujuan yang dicek ulang ke MAGMA) dan menyalin atau membagikan **Kartu Siaga Keluarga** ke grup keluarga atau RT. |
| **Situasi (`/situasi`)** | Ringkasan kondisi gunung api, gempa, dan kontak darurat yang rapi dicetak (`@media print`) untuk papan informasi RT/posko. |
| **Cek Kabar (`/cek-kabar`)** | Mencocokkan isi pesan berantai dengan status resmi PVMBG langsung di perangkat warga (teks pesan tidak pernah dikirim ke server). |
| **Gunung Api** | Daftar per level dan halaman detail: level dan masa berlaku, rekomendasi, laporan aktivitas (VAR), VEN, VONA, foto visual, helicorder, kamera pengamatan, riwayat level, jumlah kejadian per hari, arah sebaran abu tercatat di VONA setahun terakhir (catatan sejarah, bukan prakiraan), dan laporan khusus. |
| **Gempa Bumi** | Daftar kajian gempa PVMBG dan detail tiap kejadian dengan rekomendasinya. |
| **Gerakan Tanah** | Cek kerentanan di lokasi saat ini, daftar tanggapan kejadian, dan detail tiap tanggapan. |
| **Peta Risiko** | Peta OpenStreetMap dengan penanda gunung api (warna per level), gempa (ukuran per magnitudo), dan tanggapan gerakan tanah. Tujuh lapisan **zona resmi PVMBG** dari GeoServer WMS (KRB gunung api, zona rekomendasi, kerentanan gerakan tanah, prakiraan gerakan tanah bulan berjalan, KRB gempa bumi, KRB dan potensi tsunami) dengan legenda resmi. Ketuk satu titik untuk membaca zonanya dan mencari jalur ke titik aman. Ada juga lapisan **peringatan hujan BMKG**, tiga pilihan peta dasar (**Jalan** OpenStreetMap, **Topografi** OpenTopoMap, **Satelit** Sentinel-2 Cloudless EOX), sakelar lapisan, filter level, pencarian, dan daftar penanda di bagian peta yang tampil. Kontrol mengambang di atas peta layar penuh, seperti aplikasi peta. |
| **Panduan Siaga** | Langkah sebelum, saat, dan sesudah erupsi, gempa, tsunami, dan longsor. Juga daftar periksa tas siaga dan nomor darurat. Bisa dibaca tanpa sinyal. |
| **Kabar & artikel** | Empat artikel strategi warga dan edukasi, masing-masing dengan sumber, ditambah umpan Atom `/api/feed/kabar.xml`. |
| **Tentang Data** | Jenis data, alur data, jumlah laporan resmi PVMBG (VAR, VEN, VONA) tujuh hari terakhir, daftar sumber dan seberapa sering diperbarui, janji privasi, dan batasan data. |

Berlaku di semua halaman:

- **Atribusi dan kesegaran.** Setiap tampilan data mencantumkan "MAGMA Indonesia, PVMBG", waktu pembaruan, dan label "Data lama" bila data diambil dari cache offline.
- **PWA dan offline.** Service worker menyimpan aset, halaman yang pernah dibuka, dan respons API terakhir. Halaman yang belum pernah dibuka menampilkan halaman offline.
- **Pantau lokasi dan push.** Warga bisa memantau titik atau kecamatan dan menerima notifikasi Web Push, sampai 3 langganan per perangkat (mis. 3 rumah). Notifikasi Siaga/Awas memakai ikon bahaya, nada peringatan (Web Audio), dan pola getar bertingkat per level. Tombol **Uji** di Siaga Rumah memunculkan contoh notifikasi langsung di perangkat tanpa menunggu kabar resmi.
- **Privasi.** Koordinat GPS atau titik peta hanya disimpan di memori, tidak pernah di URL atau penyimpanan browser. Koordinat dikirim sekali ke backend untuk mencocokkan zona.
- **Aksesibilitas.** Struktur heading berurutan, label untuk semua kontrol, fokus yang terlihat, target sentuh minimal 44 px, dan daftar sebagai padanan keyboard untuk penanda di peta.

## Pemanfaatan API MAGMA

Semua endpoint MAGMA dipanggil oleh **backend**, yang menyimpan kredensial, menerapkan cache, dan menjaga kuota. Frontend hanya memanggil `/api/*` milik backend; skema permintaan dan responsnya ada di [`src/kontrak/`](src/kontrak) dan [`docs/KONTRAK-API.md`](docs/KONTRAK-API.md).

| Endpoint MAGMA | Dipakai untuk | Masa cache di backend |
| --- | --- | --- |
| `POST /login/stakeholder` | Token akses (hanya bila token tidak ada atau ditolak) | Sepanjang masa token |
| `GET /v2/volcano/list/status` | Level gunung api di beranda, daftar, dan pemicu notifikasi | 2 menit |
| `GET /v2/volcano/list/status-date` | Sejak kapan level berlaku | 10 menit |
| `GET /v2/volcano/list` | Kode, wilayah, dan koordinat gunung (jarak ke lokasi warga) | 24 jam |
| `GET /v2/volcano/var/{code}` | Laporan aktivitas dan rekomendasi di detail gunung | 15 menit |
| `GET /v2/volcano/ven/latest` | Kejadian erupsi terbaru di detail gunung | 5 menit |
| `GET /v2/volcano/vona` | Peringatan penerbangan (kode warna) di detail gunung | 5 menit |
| `GET /v2/volcano/visual` | Foto visual di detail gunung | 15 menit |
| `GET /v2/volcano/helicorder` | Gambar seismogram di detail gunung | 3 menit |
| `GET /v2/press-release` | Laporan khusus per gunung | 30 menit |
| `GET /v2/earthquake-tsunami/latest` | Gempa terbaru di beranda dan pemicu notifikasi | 2 menit |
| `GET /v2/earthquake-tsunami` | Daftar dan detail kajian gempa | 5 menit |
| `GET /v2/ground-movement/latest` dan daftar | Daftar dan detail tanggapan gerakan tanah | 10 menit |
| `GET /v2/area/provinces`, `/cities`, `/districts` | Pilihan provinsi, kabupaten/kota, dan kecamatan | 7 hari |
| `GET /public/geohazard/my-location` | Zona rawan di titik warga (Cek Lokasi, Gerakan Tanah, klik Peta Risiko) dan pengecekan ulang titik tujuan jalur aman | Tidak di-cache, karena berisi koordinat |
| `GET /v2/volcano/vona/filter` | Arah sebaran abu tercatat setahun terakhir, dan arah abu terbaru untuk jalur aman | 24 jam |
| `GET /v2/geohazard-dashboard/statistics` | Jumlah laporan VAR, VEN, VONA di Tentang Data | 1 jam |
| Feed CAP publik `/api/public/cap/feed` (`/cap/vona`, `/cap/ven`) | Pemicu notifikasi abu vulkanik (VONA) dan informasi letusan (VEN) tanpa kuota `/api/v2` | Cek tiap 60 detik di Push Worker |
| WMS publik `public/geohazard/map-layer/wms` (workspace `pmbgi`) | Ubin zona resmi di Peta Risiko dan peta rute; legenda lewat proxy backend | Ubin diambil langsung browser warga, tidak memakai kuota `/api/v2`; legenda 24 jam |

Perkiraan pemakaian `/api/v2` paling banyak sekitar 3.600 permintaan per hari, di bawah kuota 5.000 per hari. Angka ini perkiraan batas atas, karena cache backend membuat banyak pengunjung berbagi satu permintaan ke MAGMA. Frontend tidak melakukan polling lebih cepat dari 3 detik; pembaruan data mengandalkan cache backend.

Ubin WMS sengaja dipanggil langsung dari browser (disetujui panitia), supaya beban tidak menumpuk di satu IP server dan tidak memicu blokir CSIRT ESDM. Leaflet diatur hemat: ubin baru dimuat hanya setelah peta diam, cadangan ubin di luar layar dibatasi, dan tidak ada ubin zona di zoom nasional (di bawah 6). Inspeksi titik memakai `POST /api/cek-lokasi`, bukan `GetFeatureInfo`, karena koordinat tidak boleh masuk URL.

Rute `/api/*` yang dipanggil frontend:

| Rute | Fungsi |
| --- | --- |
| `GET /api/gunung-api`, `GET /api/gunung-api/{kode}` | Daftar dan detail gunung api |
| `GET /api/gempa`, `GET /api/gempa/terbaru`, `GET /api/gempa/{id}` | Daftar, terbaru, dan detail kajian gempa |
| `GET /api/gerakan-tanah`, `GET /api/gerakan-tanah/{id}` | Daftar dan detail tanggapan gerakan tanah |
| `POST /api/cek-lokasi` | Zona di satu titik (koordinat di body, bukan di URL) |
| `GET /api/cek-lokasi/kecamatan/{id}` | Ringkasan tingkat kabupaten dari pilihan kecamatan |
| `GET /api/wilayah/provinsi`, `/kabupaten`, `/kecamatan` | Pilihan wilayah administratif |
| `GET /api/gunung-api/{kode}/tren-gempa`, `/kamera`, `/mawar-abu` | Riwayat level dan kejadian per hari, kamera pengamatan, arah sebaran abu tercatat |
| `GET /api/kabar-terbaru`, `GET /api/laporan-khusus`, `GET /api/laporan-khusus/{route}` | Kabar letusan dan laporan khusus PVMBG |
| `GET /api/statistik` | Jumlah laporan resmi dalam periode tertentu |
| `GET /api/peta/layer`, `GET /api/peta/wms` | Daftar tujuh lapisan zona resmi dan gambar legendanya |
| `POST /api/evakuasi/titik-aman` | Jalur dan kandidat titik kumpul ke titik aman (koordinat di body, tidak disimpan atau dicatat) |
| `GET /api/darurat/kontak` | Direktori nomor BPBD kabupaten/provinsi dan nomor darurat nasional |
| `GET /api/bmkg/peringatan-cuaca`, `/api/bmkg/gempa-terkini` | Peringatan dini cuaca (CAP nowcast) dan gempa terkini BMKG, terpisah dari atribusi PVMBG |
| `GET /api/feed/kabar.xml` | Umpan Atom kabar gunung api PVMBG |
| `GET /api/gambar` | Proxy foto visual dan helicorder (alamatnya diberikan backend di respons) |
| `GET /api/push/kunci-publik`, `POST /api/push/langganan`, `DELETE /api/push/langganan/{id}` | Langganan Web Push (4 jenis kabar: gunung api, gempa, abu vulkanik VONA/VEN, gerakan tanah) |

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Kerangka | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Validasi kontrak | Zod 4, diekspor ke JSON Schema untuk backend |
| Peta | Leaflet dengan ubin OpenStreetMap, OpenTopoMap, dan Sentinel-2 Cloudless (EOX), ditambah lapisan WMS resmi PVMBG |
| Rute jalur aman (di backend) | OSRM dan Overpass API di atas data OpenStreetMap; OSRM bisa di-host sendiri |
| Ikon | Lucide, ditambah satu ikon gerakan tanah buatan sendiri |
| Tampilan dan gerak | CSS Modules dengan token warna, jarak, dan gerak di `globals.css`, ditambah Motion (`motion`) |
| Aksesibilitas & sensor darurat | Web Speech API (`speechSynthesis`, `id-ID`) untuk Bacakan arahan dan `DeviceOrientationEvent` untuk kompas arah titik kumpul (Web Standard bawaan browser, 0 dependensi tambahan) |
| Offline dan push | Service worker tulisan sendiri (`public/sw.js`), Web App Manifest, Web Push API (VAPID standar) |
| Mutu | ESLint, pemeriksaan tipe `tsc`, build produksi |
| Basis data (di backend) | PostgreSQL di Supabase, dipakai hanya sebagai PostgreSQL agar bisa dipindah ke Supabase self-host atau PostgreSQL biasa |

Semua komponen runtime berlisensi open source (lihat [Atribusi dan lisensi](#atribusi-dan-lisensi)).

## Instalasi

Butuh Node.js 20.9 atau lebih baru dan npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Buka http://localhost:3000.

- **Tanpa backend:** biarkan `NEXT_PUBLIC_API_TIRUAN=1`. Data diambil dari `mocks/`, yang bentuknya persis sama dengan kontrak.
- **Dengan backend:** klon dan jalankan repo backend ([`masean24/Lentera-Bumi-BE`](https://github.com/masean24/Lentera-Bumi-BE): `npm install`, salin `.env.example` ke `.env`, isi kredensial MAGMA, `DATABASE_URL`, dan kunci VAPID, lalu `npm run dev` di port `4000`). Di repo frontend ini, isi `BACKEND_URL=http://localhost:4000` dan set `NEXT_PUBLIC_API_TIRUAN=0`. Semua permintaan `/api/*` diteruskan ke backend oleh proxy di server Next.js (`src/app/api/[...path]/route.ts`), jadi tidak perlu CORS. Bila backend memakai rahasia proxy, isi juga `INTERNAL_PROXY_SECRET`.

Build produksi untuk demo:

```bash
NEXT_PUBLIC_API_TIRUAN=0 BACKEND_URL=http://localhost:4000 npm run build
npm run start
```

`BACKEND_URL` wajib ada saat build dan dibaca proxy saat server berjalan. Build produksi sengaja ditolak bila data tiruan masih aktif. Service worker hanya dipasang di build produksi, jadi fitur offline dan push diuji lewat `npm run start`, bukan `npm run dev`.

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan |
| `npm run lint` | ESLint |
| `npm run typecheck` | Pemeriksaan tipe TypeScript |
| `npm run build` | Build produksi |
| `npm run start` | Menjalankan hasil build |
| `npm run kontrak:ekspor` | Ekspor skema kontrak ke `docs/kontrak/*.schema.json` untuk backend |

**Deploy.** Versi live berjalan di Coolify: frontend di `https://lenterabumi.web.id`, backend di `https://api.lenterabumi.web.id`, dan setiap push ke `main` dibangun ulang otomatis. Repo berisi `Dockerfile` (Next.js standalone, Node 22, pengguna non-root). Langkah memasangnya di Coolify, termasuk domain HTTPS dan build variable, ada di [`docs/DEPLOY-COOLIFY.md`](docs/DEPLOY-COOLIFY.md).

### Struktur

| Folder | Isi |
| --- | --- |
| `src/app/(situs)` | Halaman |
| `src/komponen` | Komponen UI bersama (`Atribusi`, `LabelLevel`, `BannerOffline`, …) |
| `src/klien` | Pemanggil `/api`, saklar data tiruan, GPS, dan offline |
| `src/kontrak` | Skema Zod semua permintaan dan respons |
| `public/sw.js` | Service worker (cache dan push) |
| `mocks/` | Data tiruan berbentuk persis kontrak |
| `docs/` | Kontrak API, atribusi, panduan deploy Coolify, dan JSON Schema hasil ekspor |

## Tim

Tim **bismillah kali ini menang**

| Nama | Peran |
| --- | --- |
| Khalil Amin Adillah | Frontend dan keamanan |
| Mgs. M. Fahim Rahmatullah | Desain |
| Raihan Daris Ramadhan | Backend |

## Atribusi dan lisensi

### Sumber data

| Data | Sumber |
| --- | --- |
| Status dan aktivitas gunung api, VAR, VEN, VONA, foto visual, helicorder, laporan khusus | MAGMA Indonesia, PVMBG (MAGMA Open API v2) |
| Kajian gempa bumi | MAGMA Indonesia, PVMBG |
| Tanggapan kejadian gerakan tanah | MAGMA Indonesia, PVMBG |
| Zona KRB, kerentanan gerakan tanah, rawan gempa, zona tsunami, pemodelan | MAGMA Indonesia, PVMBG (Geohazard Location Awareness) |
| Provinsi, kabupaten/kota, dan kecamatan | MAGMA Indonesia, PVMBG (Wilayah Administratif) |
| Peta zona resmi (tujuh lapisan WMS `pmbgi`) | MAGMA Indonesia, PVMBG (GeoServer publik) |
| Peta dasar Jalan (bawaan) | © kontributor OpenStreetMap (ODbL) |
| Peta dasar Topografi (opsional, Peta Risiko) | OpenTopoMap, data © kontributor OpenStreetMap dan SRTM (gaya peta CC-BY-SA 3.0) |
| Citra satelit (opsional, Peta Risiko) | Sentinel-2 Cloudless 2016 dan overlay label oleh EOX IT Services GmbH (CC BY 4.0, mengandung data Copernicus Sentinel termodifikasi) |
| Peta relief Indonesia di Beranda | Natural Earth 1:10m Shaded Relief dan Land (domain publik) |
| Jalan dan fasilitas umum untuk jalur aman dan titik kumpul | © kontributor OpenStreetMap (ODbL), lewat Overpass API, Nominatim, Photon (Apache-2.0), dan OSRM |
| Nomor BPBD kabupaten dan provinsi | Direktori publik situs resmi pemerintah daerah (`.go.id`) dan BNPB, dikelola backend (`GET /api/darurat/kontak`) |
| Peringatan dini cuaca dan gempa terkini | BMKG (Badan Meteorologi, Klimatologi, dan Geofisika), tampil di kartu terpisah dari PVMBG |

Data ditampilkan sesuai sumber resmi, tanpa ditafsir ulang atau diprakirakan. Data pemodelan (`volcano_advisory`) selalu ditandai sementara dan tidak disajikan sebagai KRB. Penggunaan API tidak memberi hak milik atas API, data, maupun sistem MAGMA.

Isi Panduan Siaga dan artikel ditulis sendiri dengan merujuk buku saku BNPB "Tanggap Tangkas Tangguh Menghadapi Bencana", rekomendasi PVMBG di MAGMA Indonesia, dan panduan gempa dan tsunami BMKG. Sumber dicantumkan di setiap halaman.

### Komponen pihak ketiga

| Komponen | Versi | Lisensi |
| --- | --- | --- |
| Next.js | 16.5.1 | MIT |
| React, React DOM | 19.3.1 | MIT |
| Leaflet | 1.9.4 | BSD-2-Clause |
| Lucide (lucide-react) | 1.89.0 | ISC |
| Zod | 4.6.7 | MIT |
| Motion (motion, framer-motion) | 15.0.2 | MIT |
| Plus Jakarta Sans (lewat `next/font`) | — | SIL Open Font License 1.1 |
| Ubin peta OpenStreetMap | — | Data ODbL; mengikuti kebijakan pemakaian ubin OSM |
| OSRM (dipanggil backend) | — | BSD-2-Clause |
| `caniuse-lite` (data browser, ikut lewat Next.js) | 1.0.30001832 | CC-BY-4.0 |

Alat pengembangan: TypeScript (Apache-2.0), ESLint (MIT), tsx (MIT), `@types/leaflet` (MIT).

Backend (repo terpisah):

| Komponen | Versi | Lisensi |
| --- | --- | --- |
| Node.js | >= 22.13.0 | MIT |
| PostgreSQL (Supabase Cloud, dipakai sebagai PostgreSQL biasa) | 17.12 | PostgreSQL License |
| Fastify, `@fastify/helmet` | 5.12.8, 13.2.1 | MIT |
| Zod | 4.6.7 | MIT |
| `pg` | 8.23.1 | MIT |
| `web-push` | 3.6.7 | MPL-2.0 (tidak dimodifikasi) |
| `sanitize-html` | 2.18.2 | MIT |
| `jimp` | 2.3.0 | MIT |
| `fast-xml-parser` | 5.12.1 | MIT |

Tidak ada komponen GPL atau AGPL dan tidak ada SDK proprietary. `npm audit --omit=dev` per **13 Des 2026** — frontend: **0 kerentanan** (termasuk setelah penambahan `motion`), backend: **0 kerentanan** (32/32 tes Vitest lolos). Daftar lengkap dengan sumber, peran, dan alat uji ada di [`docs/ATRIBUSI-DAN-LISENSI.md`](docs/ATRIBUSI-DAN-LISENSI.md).

### Karya sendiri

Dibuat tim untuk Lentera Bumi, tidak diambil dari template, kit UI, atau desain pihak lain:

- Konsep produk, arsitektur informasi, alur pengguna, dan teks antarmuka.
- Palet Warm Brown, token warna dan gerak, serta komponen antarmuka.
- Logo, ikon aplikasi, dan ikon gerakan tanah.
- Isi Panduan Siaga dan artikel.

### Penggunaan asisten kecerdasan artifisial

| Asisten | Dipakai untuk |
| --- | --- |
| Claude (Anthropic), model Claude Opus 5.5, lewat Claude Code dan konektor Figma (desain dan frontend) | Menyusun PRD, arsitektur informasi, dan teks antarmuka. Membangun layar dan komponen di Figma. Menulis dan meninjau kode frontend. Membaca dokumentasi API MAGMA dan peraturan lomba, lalu menyesuaikan desain dan kode dengan endpoint dan ketentuannya. Meninjau kepatuhan terhadap aturan atribusi, privasi, dan aksesibilitas. |
| Google Antigravity (Gemini) (backend dan finalisasi frontend) | Merancang arsitektur backend dan kerangka TypeScript/Fastify. Menormalkan keanehan data MAGMA API v2. Memperkuat kontrol keamanan (anti-SSRF, sanitasi HTML, anti-XXE, RLS, redaksi log). Menyusun uji otomatis (Vitest & Ajv) dan menulis dokumentasi teknis serta SBOM. Di tahap akhir frontend: menambahkan tanda mode pada pemilih multi-rumah, tombol Bacakan arahan (Web Speech API), kompas arah titik kumpul (`DeviceOrientationEvent`), dan sinkronisasi kepatuhan dokumentasi. |

Lentera Bumi tidak memanggil layanan AI atau LLM apa pun saat berjalan. Data, status, rekomendasi, dan isi notifikasi berasal dari MAGMA Open API v2 tanpa perubahan makna, prakiraan, atau skor buatan.

Semua keluaran AI ditinjau dan diputuskan oleh tim. Tim bertanggung jawab penuh atas kebenaran, keamanan, dan kepatuhan lisensi seluruh karya, termasuk bagian yang dibuat dengan bantuan AI, dan mampu menjelaskan setiap bagiannya.

### Hak kekayaan intelektual

Sesuai Peraturan Bagian 9, hak ekonomi atas desain, kode, dan dokumentasi Lentera Bumi dialihkan kepada PVMBG, Badan Geologi, Kementerian ESDM. Hak moral tetap pada tim. Komponen pihak ketiga tetap tunduk pada lisensinya masing-masing.
