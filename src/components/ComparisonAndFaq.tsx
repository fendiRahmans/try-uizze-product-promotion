import { useState } from 'react'
import { COMPARISON_ROWS, FAQS, REVIEWS } from '../data/kovaData'
import { UizzeIcon } from './UizzeIcon'

export function ComparisonAndFaq() {
  const [openFaqId, setOpenFaqId] = useState<string>(FAQS[0].id)

  return (
    <>
      {/* Comparison + Social Proof */}
      <section id="ulasan" className="scroll-mt-24 border-t border-white/10 bg-black py-20 lg:py-28">
        <div className="mx-auto max-w-7xl space-y-20 px-4 sm:px-6 lg:px-8">
          {/* Spec Comparison Table */}
          <div className="space-y-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="font-tech text-xs uppercase tracking-wider text-[#EEFF00]">
                  Perbandingan Edisi
                </span>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  Standard vs Studio Edition.
                </h2>
              </div>
              <p className="max-w-md text-sm text-zinc-400">
                Keduanya memakai driver 11mm & ANC 52 dB yang identik. Studio Edition menambahkan
                dok pengisian nirkabel 15W, memory foam pro, dan garansi tukar baru 2 tahun.
              </p>
            </div>

            <div className="overflow-hidden rounded-[14px] border border-white/15 bg-[#0E0E10]">
              <div className="grid grid-cols-3 border-b border-white/15 bg-black/50 px-5 py-4 font-tech text-xs uppercase tracking-wider">
                <span className="text-zinc-400">Spesifikasi</span>
                <span className="text-white">Standard</span>
                <span className="text-[#EEFF00]">Studio Edition</span>
              </div>
              <div className="divide-y divide-white/10">
                {COMPARISON_ROWS.map((row) => (
                  <div
                    key={row.feature}
                    className="grid grid-cols-1 gap-2 px-5 py-4 text-sm sm:grid-cols-3 sm:items-center"
                  >
                    <span className="font-medium text-white">{row.feature}</span>
                    <span className="text-zinc-400">{row.standard}</span>
                    <span className="font-medium text-zinc-100">{row.studio}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Early Adopter Reviews */}
          <div className="space-y-8">
            <div className="flex items-end justify-between gap-4">
              <div>
                <span className="font-tech text-xs uppercase tracking-wider text-[#EEFF00]">
                  Uji Coba Pengguna Awal
                </span>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white">
                  Dipercaya kreator & komuter harian.
                </h2>
              </div>
              <span className="hidden rounded-full border border-white/15 bg-[#0E0E10] px-4 py-1.5 font-tech text-xs text-white sm:inline-block">
                Skor Rata-rata 4.9 / 5.0
              </span>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {REVIEWS.map((rev) => (
                <article
                  key={rev.id}
                  className="flex flex-col justify-between gap-5 rounded-[14px] border border-white/15 bg-[#0E0E10] p-6"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-[#EEFF00]/15 px-3 py-1 font-tech text-xs font-semibold text-[#EEFF00]">
                        {rev.rating}
                      </span>
                      <span className="font-tech text-[11px] text-zinc-400">{rev.colorway}</span>
                    </div>
                    <p className="text-sm leading-relaxed text-zinc-200">&ldquo;{rev.quote}&rdquo;</p>
                  </div>

                  <div className="border-t border-white/10 pt-4">
                    <p className="text-sm font-semibold text-white">{rev.author}</p>
                    <p className="text-xs text-zinc-400">{rev.role}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="font-tech text-xs uppercase tracking-wider text-[#EEFF00]">
                Pertanyaan Umum
              </span>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white">
                Semua yang perlu Anda ketahui.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Punya pertanyaan soal kecocokan telinga, garansi KOVA Care+, atau pengiriman cepat
                24 jam? Temukan jawabannya di sini.
              </p>
            </div>

            <div className="space-y-3 lg:col-span-7">
              {FAQS.map((item) => {
                const open = openFaqId === item.id
                return (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-[14px] border border-white/15 bg-[#0E0E10]"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(open ? '' : item.id)}
                      aria-expanded={open}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <span className="text-sm font-semibold text-white">{item.question}</span>
                      <span
                        className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full border transition ${
                          open
                            ? 'border-[#EEFF00] bg-[#EEFF00] text-black'
                            : 'border-white/15 text-zinc-300'
                        }`}
                      >
                        <UizzeIcon name={open ? 'minus' : 'plus'} size={14} />
                      </span>
                    </button>
                    {open && (
                      <div className="border-t border-white/10 px-5 py-4 text-sm leading-relaxed text-zinc-300">
                        {item.answer}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Footer with required Uizze reference attributions */}
      <footer className="border-t border-white/10 bg-black py-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 text-xs text-zinc-400 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="space-y-1.5">
            <p className="font-display text-sm font-semibold text-white">
              KOVA Audio — KOVA E-01 Showcase
            </p>
            <p>
              Dibangun menggunakan aset font, ikon, dan sistem desain dari{' '}
              <a
                href="https://uizze.com"
                target="_blank"
                rel="noreferrer"
                className="text-[#EEFF00] underline-offset-4 hover:underline"
              >
                Uizze
              </a>{' '}
              (Funnel Product, Trispace Technical, Lucide Icons).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>Referensi UI:</span>
            <a
              href="https://uizze.com/packs/1c61a6cf-34d9-4839-8e81-4f520a814106"
              target="_blank"
              rel="noreferrer"
              className="text-zinc-300 hover:text-[#EEFF00]"
            >
              Work Louder
            </a>
            <a
              href="https://uizze.com/packs/ea8c8b25-dee7-47c4-b386-5c7269bea786"
              target="_blank"
              rel="noreferrer"
              className="text-zinc-300 hover:text-[#EEFF00]"
            >
              Nothing
            </a>
            <a
              href="https://uizze.com/packs/4fabf6db-d2f7-4036-82cc-3c74cb56c1db"
              target="_blank"
              rel="noreferrer"
              className="text-zinc-300 hover:text-[#EEFF00]"
            >
              Cowboy
            </a>
            <a
              href="https://uizze.com/packs/d84bc445-66d1-411f-9648-11489ba0f940"
              target="_blank"
              rel="noreferrer"
              className="text-zinc-300 hover:text-[#EEFF00]"
            >
              Bang &amp; Olufsen
            </a>
          </div>
        </div>
      </footer>
    </>
  )
}
