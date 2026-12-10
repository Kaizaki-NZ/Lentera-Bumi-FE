# Atribusi, lisensi, dan penggunaan AI — Lentera Bumi

> Draf untuk README. Belum dimasukkan. Bagian bertanda **[cek]** perlu diverifikasi tim, dan bagian bertanda **[isi]** diisi saat implementasi kode.

## 1. Sumber data

| Data | Sumber | Ketentuan |
| --- | --- | --- |
| Status dan tingkat aktivitas gunung api, VAR, VEN, VONA, laporan visual dan seismik | MAGMA Indonesia, PVMBG (MAGMA Open API v2) | Ditampilkan sesuai sumber resmi, tanpa ditafsir ulang atau diprakirakan. Penggunaan tidak memberi hak milik atas API, data, maupun sistem MAGMA. |
| Kajian gempa bumi dirasakan dan M>5 | MAGMA Indonesia, PVMBG | Sama seperti di atas |
| Tanggapan kejadian gerakan tanah | MAGMA Indonesia, PVMBG | Sama seperti di atas |
| Zona KRB, kerentanan gerakan tanah, rawan gempa, zona tsunami, pemodelan lahar | MAGMA Indonesia, PVMBG (Geohazard Location Awareness, WMS) | Data pemodelan (`volcano_advisory`) selalu ditandai sementara dan tidak disajikan sebagai KRB. |
| Daftar provinsi, kabupaten/kota, dan kecamatan | MAGMA Indonesia, PVMBG (Wilayah Administratif) | Sama seperti di atas |

Setiap tampilan data mencantumkan "MAGMA Indonesia, PVMBG", waktu terbit atau pembaruan, dan pernyataan bahwa Lentera Bumi **bukan kanal peringatan resmi PVMBG**. Data contoh pada desain ditandai "Data ilustrasi".

## 2. Komponen dan aset pihak ketiga

| Komponen | Versi | Sumber | Lisensi |
| --- | --- | --- | --- |
| Fraunces (huruf judul) | [isi] | https://fonts.google.com/specimen/Fraunces | SIL Open Font License 1.1 |
| Plus Jakarta Sans (huruf isi) | [isi] | https://fonts.google.com/specimen/Plus+Jakarta+Sans | SIL Open Font License 1.1 |
| IBM Plex Mono (huruf data) | [isi] | https://fonts.google.com/specimen/IBM+Plex+Mono | SIL Open Font License 1.1 |
| Lucide (ikon, 24 px, garis 1,75) | [isi] | https://lucide.dev | ISC |
| Natural Earth 1:110m (garis pantai peta Indonesia) | 1:110m | https://www.naturalearthdata.com, diambil lewat world.geo.json | Domain publik. Lisensi repositori world.geo.json: [cek] |

Pustaka kode (Next.js, Leaflet, Serwist, web-push, dan lainnya) ditambahkan ke tabel ini saat implementasi, lengkap dengan versinya. [isi]

## 3. Karya sendiri

Berikut dibuat oleh tim untuk Lentera Bumi dan tidak diambil dari template, kit UI, atau desain pihak lain:

- Konsep produk, arsitektur informasi, dan alur pengguna.
- Teks antarmuka.
- Palet Warm Brown, token warna dan gerak, serta komponen antarmuka.
- Logo Lentera Bumi.
- Ilustrasi peta titik.

Ikon gerakan tanah (`Icon/landslide`) digambar sendiri karena Lucide tidak menyediakan ikon longsor. [cek]

## 4. Penggunaan asisten kecerdasan artifisial

| Asisten | Dipakai untuk |
| --- | --- |
| Claude (Anthropic), model Claude Opus 5.5, lewat aplikasi Claude Code dan konektor Figma | Menyusun arsitektur informasi dan teks antarmuka. Membangun layar dan komponen di Figma lewat Plugin API. Menyusun spesifikasi keadaan interaksi dan gerak. Membaca dokumentasi API MAGMA dan peraturan lomba, lalu menyesuaikan desain dengan endpoint dan ketentuan yang ada. Meninjau kepatuhan desain terhadap aturan atribusi, privasi, dan aksesibilitas. |

Semua keluaran AI ditinjau dan diputuskan oleh tim. Tim bertanggung jawab penuh atas kebenaran, keamanan, dan kepatuhan lisensi seluruh karya, termasuk bagian yang dibuat dengan bantuan AI, dan mampu menjelaskan setiap bagiannya.

Asisten AI lain yang dipakai saat pengembangan kode dicatat di sini. [isi]

## 5. Alat bantu pengembangan

Alat-alat ini tidak termasuk kewajiban open source menurut Ketentuan Teknis angka 10.3:

- Figma, untuk desain dan prototipe.
- Claude Code, sebagai asisten AI.

## 6. Hak kekayaan intelektual

Sesuai Peraturan Bagian 9, hak ekonomi atas desain, kode, dan dokumentasi Lentera Bumi dialihkan kepada PVMBG, Badan Geologi, Kementerian ESDM. Hak moral tetap pada tim. Komponen pihak ketiga di atas tetap tunduk pada lisensinya masing-masing.
