"""
Membuat aset merek dari logo asli (docs/merek/logo-lentera-asli.jpg).

Tanda (huruf L + gunung + pancaran) dipisahkan dari latar gelapnya lewat "warna ke alfa",
lalu ditempel di latar --surface-ink supaya serasi dengan palet situs. Tulisan "LENTERA"
di logo asli tidak dipakai; nama ditulis dengan huruf situs.

Jalankan dari akar repo:  python scripts/buat-ikon-merek.py   (butuh Pillow)
"""

from pathlib import Path

from PIL import Image, ImageDraw

AKAR = Path(__file__).resolve().parent.parent
ASLI = AKAR / "docs/merek/logo-lentera-asli.jpg"
TINTA = (0x2E, 0x1C, 0x14)  # --surface-ink


def pisahkan_tanda() -> Image.Image:
    im = Image.open(ASLI).convert("RGB")
    lebar, tinggi = im.size
    # Latar: rata-rata pojok kiri atas, bebas dari tanda.
    contoh = [im.getpixel((x, y)) for x in range(10, 60, 5) for y in range(10, 60, 5)]
    latar = tuple(sum(c[i] for c in contoh) / len(contoh) for i in range(3))

    # Hanya bagian tanda: tulisan "LENTERA" mulai sekitar 64% tinggi gambar.
    batas_bawah = int(tinggi * 0.645)
    keluar = Image.new("RGBA", (lebar, batas_bawah))
    px_asli = im.load()
    px = keluar.load()
    for y in range(batas_bawah):
        for x in range(lebar):
            c = px_asli[x, y]
            # Warna ke alfa terhadap latar gelap.
            a = max(max(0.0, (c[i] - latar[i]) / (255 - latar[i])) for i in range(3))
            a = 0.0 if a < 0.06 else min(1.0, (a - 0.06) / 0.94)
            if a <= 0:
                px[x, y] = (0, 0, 0, 0)
                continue
            warna = tuple(
                int(max(0, min(255, (c[i] - latar[i] * (1 - a)) / a))) for i in range(3)
            )
            px[x, y] = (*warna, int(a * 255))
    return keluar.crop(keluar.getbbox())


def lencana_putih(tanda: Image.Image) -> Image.Image:
    """Siluet putih untuk lencana notifikasi Android: hanya bagian putih dan merah (L + gunung)."""
    keluar = Image.new("RGBA", tanda.size, (0, 0, 0, 0))
    src, dst = tanda.load(), keluar.load()
    for y in range(tanda.size[1]):
        for x in range(tanda.size[0]):
            r, g, b, a = src[x, y]
            putih = min(r, g, b) > 170
            merah = r > 150 and g < 100
            # Pancaran di atas kawah tidak ikut: hanya piksel cukup pekat dan di bawah puncak huruf L.
            if a > 150 and y > tanda.size[1] * 0.38 and (putih or merah):
                dst[x, y] = (255, 255, 255, a)
    return keluar.crop(keluar.getbbox())


def tempel(tanda: Image.Image, sisi: int, porsi: float, latar, bulat: bool = False, geser_y: float = 0.0):
    kanvas = Image.new("RGBA", (sisi, sisi), (0, 0, 0, 0))
    if latar is not None:
        if bulat:
            ImageDraw.Draw(kanvas).ellipse((0, 0, sisi - 1, sisi - 1), fill=(*latar, 255))
        else:
            kanvas.paste((*latar, 255), (0, 0, sisi, sisi))
    skala = porsi * sisi / max(tanda.size)
    ukuran = (max(1, round(tanda.size[0] * skala)), max(1, round(tanda.size[1] * skala)))
    kecil = tanda.resize(ukuran, Image.LANCZOS)
    x = (sisi - ukuran[0]) // 2
    y = (sisi - ukuran[1]) // 2 + round(geser_y * sisi)
    kanvas.alpha_composite(kecil, (x, y))
    return kanvas


def tempel_bulat(tanda: Image.Image, sisi: int, latar, jari_jari: float = 0.47):
    """
    Tanda di dalam lingkaran, dipusatkan menurut bagian pekatnya (huruf L dan gunung), bukan kotak
    batas penuh: pancaran tipis di atas membuat kotak batas penuh tampak turun ke bawah. Skala dipilih
    sebesar mungkin selama sudut bawah bagian pekat tetap di dalam lingkaran.
    """
    kanvas = Image.new("RGBA", (sisi, sisi), (0, 0, 0, 0))
    ImageDraw.Draw(kanvas).ellipse((0, 0, sisi - 1, sisi - 1), fill=(*latar, 255))
    alfa = tanda.split()[3]
    kiri, atas, kanan, bawah = alfa.point(lambda v: 255 if v > 128 else 0).getbbox()
    # Titik pusat sedikit di atas tengah bagian pekat, supaya kaki gunung tidak terlihat turun.
    cx = (kiri + kanan) / 2
    cy = atas + (bawah - atas) * 0.66
    # Skala terbesar yang menjaga semua piksel pekat di dalam lingkaran berjari-jari `jari_jari`.
    px = alfa.load()
    terjauh = max(
        ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
        for y in range(atas, bawah, 2)
        for x in range(kiri, kanan, 2)
        if px[x, y] > 128
    )
    skala = jari_jari * sisi / terjauh
    kecil = tanda.resize((round(tanda.size[0] * skala), round(tanda.size[1] * skala)), Image.LANCZOS)
    pusat_x, pusat_y = cx * skala, cy * skala
    lapis = Image.new("RGBA", (sisi, sisi), (0, 0, 0, 0))
    lapis.alpha_composite(kecil, (round(sisi / 2 - pusat_x), round(sisi / 2 - pusat_y)))
    # Potong pancaran yang keluar lingkaran.
    topeng = Image.new("L", (sisi, sisi), 0)
    ImageDraw.Draw(topeng).ellipse((0, 0, sisi - 1, sisi - 1), fill=255)
    lapis.putalpha(Image.composite(lapis.split()[3], topeng, topeng).point(lambda v: v))
    kanvas.alpha_composite(lapis)
    return kanvas


def main():
    tanda = pisahkan_tanda()
    publik = AKAR / "public"

    # Tanda bulat untuk navbar (ditampilkan 36px; disimpan 3x untuk layar padat).
    tempel_bulat(tanda, 108, TINTA).save(publik / "gambar/merek-tanda.png", optimize=True)

    # Tanda tanpa lingkaran untuk latar gelap (footer): dipotong rapat supaya mengisi tingginya.
    # Pancaran paling tipis di ujung atas dibuang (alfa < 60) agar potongan tidak terlalu tinggi.
    rapat = tanda.crop(tanda.split()[3].point(lambda v: 255 if v > 60 else 0).getbbox())
    tinggi = 168  # ditampilkan 56px, 3x
    rapat.resize((round(rapat.size[0] * tinggi / rapat.size[1]), tinggi), Image.LANCZOS).save(
        publik / "gambar/merek-tanda-lepas.png", optimize=True
    )

    # Ikon aplikasi.
    tempel(tanda, 192, 0.66, TINTA).save(publik / "ikon/ikon-192.png", optimize=True)
    tempel(tanda, 512, 0.66, TINTA).save(publik / "ikon/ikon-512.png", optimize=True)
    # Maskable: tanda harus di dalam zona aman (lingkaran 80% di tengah).
    tempel(tanda, 512, 0.5, TINTA).save(publik / "ikon/ikon-maskable-512.png", optimize=True)
    tempel(tanda, 180, 0.66, TINTA).convert("RGB").save(AKAR / "src/app/apple-icon.png", optimize=True)

    # Favicon: tanda dibuat lebih besar supaya terbaca di 16px.
    favicon = tempel(tanda, 256, 0.84, TINTA)
    favicon.save(AKAR / "src/app/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])

    # Lencana notifikasi (siluet putih di latar transparan).
    tempel(lencana_putih(tanda), 96, 0.84, None).save(publik / "ikon/lencana-96.png", optimize=True)

    print("tanda", tanda.size, "- aset merek ditulis")


if __name__ == "__main__":
    main()
