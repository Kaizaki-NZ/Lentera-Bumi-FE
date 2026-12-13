import {
  ArrowRight,
  Check,
  ExternalLink,
  TriangleAlert,
  WifiOff,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ARTIKEL, cariArtikel, tanggal } from "../konten";
import { Sampul } from "../Sampul";
import css from "../artikel.module.css";
import { JudulPerKata } from "@/komponen/JudulPerKata";

/*
 * Semua slug dikenal saat build (generateStaticParams), jadi halaman ini statis penuh.
 * Membaca params di luar <Suspense> boleh menahan navigasi sebentar; tidak perlu placeholder.
 */
export const instant = false;

export function generateStaticParams() {
  return ARTIKEL.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/artikel/[slug]">): Promise<Metadata> {
  const a = cariArtikel((await params).slug);
  return a ? { title: a.judul, description: a.ringkas } : {};
}

export default async function HalamanBacaArtikel({
  params,
}: PageProps<"/artikel/[slug]">) {
  const a = cariArtikel((await params).slug);
  if (!a) notFound();
  const urutan = ARTIKEL.indexOf(a);
  const bacaJuga = ARTIKEL.filter((x) => x !== a)
    .sort(
      (x, y) => Number(y.bahaya === a.bahaya) - Number(x.bahaya === a.bahaya),
    )
    .slice(0, 3);

  return (
    <article className={css.halaman} data-penuh>
      <nav aria-label="Lokasi halaman" className={css.remah}>
        <Link href="/">Beranda</Link>
        <span aria-hidden="true">/</span>
        <Link href="/artikel">Kabar &amp; artikel</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{a.kategori}</span>
      </nav>

      <header className={css.kepalaBaca}>
        <p className={css.alisAksen}>{a.kategori}</p>
        <JudulPerKata as="h1" saatMuat className={css.judulBaca}>
          {a.judul}
        </JudulPerKata>
        <p className={css.lead}>{a.ringkas}</p>
        <dl className={css.meta}>
          <div>
            <dt>Ditulis</dt>
            <dd>Tim Lentera Bumi</dd>
          </div>
          <div>
            <dt>Ditinjau dari</dt>
            <dd>{a.ditinjauDari}</dd>
          </div>
          <div>
            <dt>Terbit</dt>
            <dd>
              <time dateTime={a.terbit}>{tanggal(a.terbit)}</time>
            </dd>
          </div>
          <div>
            <dt>Waktu baca</dt>
            <dd>{a.menit} menit</dd>
          </div>
        </dl>
      </header>

      <Sampul bahaya={a.bahaya} nada={urutan} besar kunci={a.slug} />

      <div className={css.tataBaca}>
        <nav className={css.dafIsi} aria-labelledby="judul-dafisi">
          <p id="judul-dafisi" className={css.alis}>
            Di artikel ini
          </p>
          <ol>
            <li>
              <a href="#ringkasan">Ringkasan 30 detik</a>
            </li>
            {a.bagian.map((b) => (
              <li key={b.id}>
                <a href={`#${b.id}`}>{b.judul}</a>
              </li>
            ))}
            <li>
              <a href="#sumber">Sumber</a>
            </li>
          </ol>
        </nav>

        <div className={css.isiBaca}>
          <section
            id="ringkasan"
            className={css.intisari}
            aria-labelledby="judul-ringkasan"
          >
            <JudulPerKata id="judul-ringkasan" className={css.alis}>
              {"Ringkasan 30 detik"}
            </JudulPerKata>
            <ul>
              {a.intisari.map((t) => (
                <li key={t}>
                  <Check size={18} aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
          </section>

          {a.bagian.map((b) => (
            <section
              key={b.id}
              id={b.id}
              className={css.bagian}
              aria-labelledby={`judul-${b.id}`}
            >
              <p className={css.alis}>{b.alis}</p>
              <JudulPerKata id={`judul-${b.id}`} className={css.bagianJudul}>
                {b.judul}
              </JudulPerKata>
              {b.pengantar && <p className={css.paragraf}>{b.pengantar}</p>}
              {b.langkah && (
                <ol className={css.langkah}>
                  {b.langkah.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ol>
              )}
              {b.catatan && (
                <aside className={css.catatan}>
                  <TriangleAlert size={20} aria-hidden="true" />
                  <div>
                    <p className={css.catatanJudul}>{b.catatan.judul}</p>
                    <p>{b.catatan.isi}</p>
                  </div>
                </aside>
              )}
            </section>
          ))}

          {a.lanjut && (
            <Link href={a.lanjut.href} className={css.lanjut}>
              {a.lanjut.label}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          )}

          <section
            id="sumber"
            className={css.sumber}
            aria-labelledby="judul-sumber-artikel"
          >
            <JudulPerKata id="judul-sumber-artikel" className={css.alis}>
              {"Sumber"}
            </JudulPerKata>
            <ul>
              {a.sumber.map((s) => (
                <li key={s.nama}>
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      {s.nama}
                      <ExternalLink size={14} aria-hidden="true" />
                      <span className="sr-only">(membuka situs lain)</span>
                    </a>
                  ) : (
                    s.nama
                  )}
                </li>
              ))}
            </ul>
            <p className={css.penafian}>
              Artikel ini panduan umum, bukan kanal peringatan resmi PVMBG. Saat
              bencana, ikuti arahan BPBD dan petugas setempat.
            </p>
          </section>
        </div>

        <aside className={css.sampingBaca}>
          <div className={css.kotakPasir}>
            <WifiOff size={20} aria-hidden="true" />
            <p className={css.catatanJudul}>Bisa dibaca tanpa sinyal</p>
            <p>
              Artikel yang pernah Anda buka di aplikasi terpasang tetap bisa
              dibaca saat sinyal hilang.
            </p>
          </div>
        </aside>
      </div>

      <section className={css.pitaBacaJuga} aria-labelledby="judul-baca-juga">
        <JudulPerKata id="judul-baca-juga" className={css.bagianJudul}>
          {"Baca juga"}
        </JudulPerKata>
        <ul className={css.kisi} data-kartu-grup>
          {bacaJuga.map((x) => (
            <li key={x.slug}>
              <Link href={`/artikel/${x.slug}`} className={css.kartu} data-kartu-hover>
                <Sampul bahaya={x.bahaya} nada={ARTIKEL.indexOf(x)} kunci={x.slug} />
                <span className={css.kartuIsi}>
                  <span className={css.alisAksen}>
                    {x.kategori} · {x.menit} menit
                  </span>
                  <span className={css.kartuJudul}>{x.judul}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
