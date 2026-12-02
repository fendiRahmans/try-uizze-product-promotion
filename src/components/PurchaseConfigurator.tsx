import { useState } from 'react'
import {
  COLORWAYS,
  EDITIONS,
  formatRupiah,
  type ColorwayId,
  type EditionId,
} from '../data/kovaData'
import { Tws3DShowcase } from './Tws3DShowcase'
import { UizzeIcon } from './UizzeIcon'

interface PurchaseConfiguratorProps {
  selectedColorwayId: ColorwayId
  onSelectColorway: (id: ColorwayId) => void
  selectedEditionId: EditionId
  onSelectEdition: (id: EditionId) => void
  engravingText: string
  onChangeEngraving: (text: string) => void
  onAddToBag: (payload: {
    colorwayId: ColorwayId
    editionId: EditionId
    engravingText: string
    quantity: number
  }) => void
}

export function PurchaseConfigurator({
  selectedColorwayId,
  onSelectColorway,
  selectedEditionId,
  onSelectEdition,
  engravingText,
  onChangeEngraving,
  onAddToBag,
}: PurchaseConfiguratorProps) {
  const [quantity, setQuantity] = useState(1)
  const [caseOpen, setCaseOpen] = useState(true)

  const activeColorway = COLORWAYS.find((c) => c.id === selectedColorwayId) ?? COLORWAYS[0]
  const activeEdition = EDITIONS.find((e) => e.id === selectedEditionId) ?? EDITIONS[0]

  const hasCustomEngraving = engravingText.trim().length > 0
  const engravingFee =
    hasCustomEngraving && activeEdition.id === 'standard' ? 50000 : 0
  const unitPrice = activeEdition.price + engravingFee
  const totalPrice = unitPrice * quantity
  const totalSaved = (activeEdition.originalPrice - activeEdition.price) * quantity

  const handleEngravingInput = (value: string) => {
    // Allow clean alphanumeric + spaces/dashes up to 12 chars
    const sanitized = value.replace(/[^a-zA-Z0-9 .\-_]/g, '').slice(0, 12)
    onChangeEngraving(sanitized)
  }

  return (
    <section id="konfigurasi" className="scroll-mt-24 border-t border-white/10 bg-black py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0E0E10] px-3.5 py-1.5 font-tech text-[11px] uppercase tracking-wider text-[#EEFF00]">
              <UizzeIcon name="sparkles" size={14} />
              Konfigurator Pre-Order
            </span>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Rakit KOVA E-01 versi Anda.
            </h2>
            <p className="text-base leading-relaxed text-zinc-400">
              Pilih edisi, warna polikarbonat transparan, dan tambahkan ukiran laser nama Anda
              langsung pada casing. Gunakan kode promo{' '}
              <code className="rounded-full bg-[#18181B] px-2.5 py-0.5 font-tech text-xs text-[#EEFF00]">
                UIZZETRY
              </code>{' '}
              di keranjang untuk potongan peluncuran Rp150.000.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0E0E10] px-4 py-2 font-tech text-xs text-zinc-200">
            <span className="size-2 rounded-full bg-[#EEFF00]" />
            {activeEdition.deliveryEta}
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Sticky Live 3D Preview + Engraving Simulation */}
          <div className="lg:col-span-6">
            <div className="sticky top-24 overflow-hidden rounded-[14px] border border-white/15 bg-[#0E0E10]">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="font-tech text-xs font-semibold text-white">
                    {activeEdition.name}
                  </span>
                  <span className="rounded-full bg-[#EEFF00] px-2.5 py-0.5 font-tech text-[10px] font-bold uppercase text-black">
                    {activeColorway.badgeText}
                  </span>
                </div>
                <span className="font-tech text-xs text-zinc-400">{activeColorway.name}</span>
              </div>

              <div className="relative h-[360px] w-full bg-[radial-gradient(circle_at_50%_45%,rgba(238,255,0,0.08),transparent_68%)] sm:h-[430px]">
                <Tws3DShowcase
                  mode="hero"
                  colorway={activeColorway}
                  caseOpen={caseOpen}
                  engravingText={engravingText}
                  onToggleCase={() => setCaseOpen((prev) => !prev)}
                  className="h-full w-full"
                />
              </div>

              {/* Included in Box summary */}
              <div className="border-t border-white/10 bg-black/40 p-5">
                <p className="font-tech text-[11px] uppercase tracking-wider text-zinc-400">
                  Isi Dalam Kotak ({activeEdition.name})
                </p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {activeEdition.includes.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs text-zinc-300">
                      <UizzeIcon name="check" size={14} className="mt-0.5 text-[#EEFF00]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right Configuration Panel */}
          <div className="flex flex-col justify-between gap-6 rounded-[14px] border border-white/15 bg-[#0E0E10] p-6 sm:p-8 lg:col-span-6">
            <div className="space-y-7">
              {/* Step 1: Edition Toggle */}
              <div className="space-y-3">
                <p className="font-tech text-xs uppercase tracking-wider text-zinc-400">
                  01 · Pilih Edisi
                </p>
                <div className="grid gap-3">
                  {EDITIONS.map((edition) => {
                    const active = edition.id === selectedEditionId
                    return (
                      <button
                        key={edition.id}
                        type="button"
                        onClick={() => onSelectEdition(edition.id)}
                        aria-pressed={active}
                        className={`flex flex-col justify-between gap-3 rounded-[14px] border p-4 text-left transition sm:flex-row sm:items-center ${
                          active
                            ? 'border-[#EEFF00] bg-[#EEFF00]/10'
                            : 'border-white/12 bg-black/50 hover:border-white/35'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-display text-lg font-semibold text-white">
                              {edition.name}
                            </span>
                            {edition.id === 'studio' && (
                              <span className="rounded-full bg-[#EEFF00] px-2 py-0.5 font-tech text-[10px] font-bold text-black">
                                Paling Lengkap
                              </span>
                            )}
                          </div>
                          <p className="text-xs leading-relaxed text-zinc-400">
                            {edition.subtitle}
                          </p>
                        </div>
                        <div className="shrink-0 sm:text-right">
                          <p className="font-tech text-base font-semibold text-white">
                            {formatRupiah(edition.price)}
                          </p>
                          <p className="font-tech text-[11px] text-zinc-500 line-through">
                            {formatRupiah(edition.originalPrice)}
                          </p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Step 2: Colorway Selector */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-tech text-xs uppercase tracking-wider text-zinc-400">
                    02 · Pilih Warna Polikarbonat
                  </p>
                  <span className="font-tech text-xs text-[#EEFF00]">{activeColorway.name}</span>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {COLORWAYS.map((cw) => {
                    const active = cw.id === selectedColorwayId
                    return (
                      <button
                        key={cw.id}
                        type="button"
                        onClick={() => onSelectColorway(cw.id)}
                        aria-pressed={active}
                        className={`flex flex-col items-start gap-2 rounded-[14px] border p-3 text-left transition ${
                          active
                            ? 'border-[#EEFF00] bg-[#EEFF00]/10'
                            : 'border-white/12 bg-black/50 hover:border-white/35'
                        }`}
                      >
                        <span
                          className="size-6 rounded-full border border-white/25"
                          style={{ backgroundColor: cw.swatchHex }}
                        />
                        <span className="text-xs font-medium text-white">{cw.name}</span>
                      </button>
                    )
                  })}
                </div>
                <p className="text-xs text-zinc-400">{activeColorway.tagline}</p>
              </div>

              {/* Step 3: Live Laser Engraving Input */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="engraving-input"
                    className="font-tech text-xs uppercase tracking-wider text-zinc-400"
                  >
                    03 · Ukiran Laser Casing (Opsional)
                  </label>
                  <span className="font-tech text-xs text-[#EEFF00]">
                    {activeEdition.id === 'studio' ? 'Gratis' : '+Rp50.000 jika diisi'}
                  </span>
                </div>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    id="engraving-input"
                    type="text"
                    value={engravingText}
                    onChange={(e) => handleEngravingInput(e.target.value)}
                    placeholder="Contoh: RAKA AUDIO"
                    maxLength={12}
                    className="w-full rounded-[14px] border border-white/15 bg-black px-4 py-3 font-tech text-sm uppercase tracking-widest text-white placeholder:text-zinc-600 focus:border-[#EEFF00] focus:outline-none"
                  />
                  {engravingText && (
                    <button
                      type="button"
                      onClick={() => onChangeEngraving('')}
                      className="shrink-0 rounded-full border border-white/15 px-4 py-2.5 font-tech text-xs text-zinc-300 transition hover:border-white/40 hover:text-white"
                    >
                      Hapus Teks
                    </button>
                  )}
                </div>
                <p className="text-xs text-zinc-400">
                  Maksimal 12 karakter. Pratinjau langsung terlihat di bagian depan casing 3D.
                </p>
              </div>
            </div>

            {/* Purchase Summary & CTA */}
            <div className="space-y-4 border-t border-white/10 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-tech text-[11px] uppercase text-zinc-400">
                    Total Estimasi ({quantity} unit)
                  </p>
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-tech text-2xl font-bold text-white">
                      {formatRupiah(totalPrice)}
                    </span>
                    <span className="rounded-full bg-[#EEFF00]/15 px-2.5 py-0.5 font-tech text-[11px] text-[#EEFF00]">
                      Hemat {formatRupiah(totalSaved)}
                    </span>
                  </div>
                </div>

                {/* Quantity Stepper */}
                <div className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Kurangi jumlah unit"
                    disabled={quantity <= 1}
                    className="inline-flex size-8 items-center justify-center rounded-full text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <UizzeIcon name="minus" size={14} />
                  </button>
                  <span className="w-8 text-center font-tech text-xs font-semibold text-white">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(5, q + 1))}
                    aria-label="Tambah jumlah unit"
                    disabled={quantity >= 5}
                    className="inline-flex size-8 items-center justify-center rounded-full text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <UizzeIcon name="plus" size={14} />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onAddToBag({
                    colorwayId: selectedColorwayId,
                    editionId: selectedEditionId,
                    engravingText: engravingText.trim(),
                    quantity,
                  })
                }
                className="flex h-14 w-full items-center justify-center gap-3 rounded-full bg-[#EEFF00] px-6 font-tech text-sm font-bold uppercase tracking-wide text-black transition hover:brightness-95"
              >
                <UizzeIcon name="shopping-bag" size={18} />
                Tambah ke Tas — {formatRupiah(totalPrice)}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
