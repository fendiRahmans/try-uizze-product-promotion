import { useMemo, useState } from 'react'
import { AnatomySection } from './components/AnatomySection'
import { AncAudioStudio } from './components/AncAudioStudio'
import { BagDrawer, type BagItem } from './components/BagDrawer'
import { ComparisonAndFaq } from './components/ComparisonAndFaq'
import { Navbar } from './components/Navbar'
import { PurchaseConfigurator } from './components/PurchaseConfigurator'
import { Tws3DShowcase } from './components/Tws3DShowcase'
import { UizzeIcon } from './components/UizzeIcon'
import {
  COLORWAYS,
  EDITIONS,
  formatRupiah,
  type ColorwayId,
  type EditionId,
} from './data/kovaData'

const MARQUEE_ITEMS = [
  '52 dB HYBRID ANC',
  '11MM PLANER-DINAMIS',
  '44 JAM TOTAL BATERAI',
  'BLUETOOTH 5.4 LDAC',
  'LATENSI 35MS GAMING',
  'CASING POLIKARBONAT OPTIK',
  '10 MENIT CAS = 6 JAM',
]

export default function App() {
  const [selectedColorwayId, setSelectedColorwayId] = useState<ColorwayId>('obsidian')
  const [selectedEditionId, setSelectedEditionId] = useState<EditionId>('standard')
  const [engravingText, setEngravingText] = useState('')
  const [heroCaseOpen, setHeroCaseOpen] = useState(true)

  const [bagItems, setBagItems] = useState<BagItem[]>([])
  const [isBagOpen, setIsBagOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const activeColorway = useMemo(
    () => COLORWAYS.find((c) => c.id === selectedColorwayId) ?? COLORWAYS[0],
    [selectedColorwayId],
  )
  const activeEdition = useMemo(
    () => EDITIONS.find((e) => e.id === selectedEditionId) ?? EDITIONS[0],
    [selectedEditionId],
  )

  const bagCount = useMemo(
    () => bagItems.reduce((sum, item) => sum + item.quantity, 0),
    [bagItems],
  )

  const showToast = (msg: string) => {
    setToastMessage(msg)
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev))
    }, 2800)
  }

  const handleAddToBag = ({
    colorwayId,
    editionId,
    engravingText: engraving,
    quantity,
  }: {
    colorwayId: ColorwayId
    editionId: EditionId
    engravingText: string
    quantity: number
  }) => {
    const edition = EDITIONS.find((e) => e.id === editionId) ?? EDITIONS[0]
    const colorway = COLORWAYS.find((c) => c.id === colorwayId) ?? COLORWAYS[0]
    const engravingFee = engraving && edition.id === 'standard' ? 50000 : 0
    const unitPrice = edition.price + engravingFee
    const itemId = `${editionId}-${colorwayId}-${engraving.toUpperCase() || 'NONE'}`

    setBagItems((prev) => {
      const existing = prev.find((item) => item.id === itemId)
      if (existing) {
        return prev.map((item) =>
          item.id === itemId ? { ...item, quantity: Math.min(10, item.quantity + quantity) } : item,
        )
      }
      return [
        ...prev,
        {
          id: itemId,
          colorwayId,
          editionId,
          engravingText: engraving,
          quantity,
          unitPrice,
        },
      ]
    })

    setIsBagOpen(true)
    showToast(`${edition.name} (${colorway.name}) ditambahkan ke tas.`)
  }

  const handleUpdateQty = (id: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }

  const handleRemoveItem = (id: string) => {
    setBagItems((prev) => prev.filter((item) => item.id !== id))
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar bagCount={bagCount} onOpenBag={() => setIsBagOpen(true)} />

      <main>
        {/* Hero Section */}
        <section
          id="hero"
          className="relative overflow-hidden bg-black pt-24 pb-14 sm:pt-28 lg:pt-32 lg:pb-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
              {/* Left Copy & Quick Controls */}
              <div className="space-y-6 lg:col-span-5">
                <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#0E0E10] px-3.5 py-1.5">
                  <span className="size-2 rounded-full bg-[#EEFF00]" />
                  <span className="font-tech text-[11px] uppercase tracking-wider text-zinc-200">
                    KOVA E-01 · Flagship TWS 2026
                  </span>
                </div>

                <h1 className="font-display text-4xl leading-[1.02] font-semibold tracking-tight text-white sm:text-6xl">
                  Suara Studio.
                  <br />
                  <span className="text-[#EEFF00]">Dalam Hening.</span>
                </h1>

                <p className="max-w-lg text-base leading-relaxed text-zinc-400 sm:text-lg">
                  TWS berdesain cangkang polikarbonat transparan dengan driver planer-dinamis 11mm
                  dan Hybrid ANC hingga 52 dB. Putar model 3D atau uji kualitas audionya langsung.
                </p>

                {/* Live Hero Finish Switcher */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-tech uppercase tracking-wider text-zinc-400">
                      Varian Warna
                    </span>
                    <span className="font-tech text-[#EEFF00]">{activeColorway.name}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {COLORWAYS.map((cw) => {
                      const active = cw.id === selectedColorwayId
                      return (
                        <button
                          key={cw.id}
                          type="button"
                          onClick={() => setSelectedColorwayId(cw.id)}
                          aria-pressed={active}
                          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition ${
                            active
                              ? 'border-[#EEFF00] bg-[#EEFF00]/12 text-white'
                              : 'border-white/15 bg-[#0E0E10] text-zinc-300 hover:border-white/35 hover:text-white'
                          }`}
                        >
                          <span
                            className="size-3.5 rounded-full border border-white/25"
                            style={{ backgroundColor: cw.swatchHex }}
                          />
                          {cw.name}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Primary & Secondary CTAs */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="#konfigurasi"
                    className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#EEFF00] px-6 font-tech text-xs font-bold uppercase tracking-wide text-black transition hover:brightness-95"
                  >
                    Pesan — {formatRupiah(activeEdition.price)}
                    <UizzeIcon name="arrow-right" size={16} />
                  </a>
                  <a
                    href="#simulator"
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 bg-[#0E0E10] px-5 font-tech text-xs font-medium uppercase tracking-wide text-white transition hover:border-[#EEFF00] hover:text-[#EEFF00]"
                  >
                    <UizzeIcon name="audio-lines" size={15} />
                    Uji Simulator ANC
                  </a>
                </div>

                {/* Key Telemetry Metrics */}
                <div className="grid grid-cols-3 gap-4 border-t border-white/12 pt-5">
                  <div>
                    <p className="font-tech text-xl font-semibold text-white sm:text-2xl">52 dB</p>
                    <p className="text-xs text-zinc-400">Hybrid ANC AI</p>
                  </div>
                  <div>
                    <p className="font-tech text-xl font-semibold text-white sm:text-2xl">44 Jam</p>
                    <p className="text-xs text-zinc-400">Total Pemutaran</p>
                  </div>
                  <div>
                    <p className="font-tech text-xl font-semibold text-[#EEFF00] sm:text-2xl">
                      35 ms
                    </p>
                    <p className="text-xs text-zinc-400">Mode Gaming</p>
                  </div>
                </div>
              </div>

              {/* Right 3D Interactive Hardware Stage */}
              <div className="lg:col-span-7">
                <div className="relative overflow-hidden rounded-[14px] border border-white/15 bg-[#0E0E10]">
                  {/* Top Stage Telemetry Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-3.5">
                    <div className="flex items-center gap-2 font-tech text-[11px] text-zinc-300">
                      <UizzeIcon name="bluetooth" size={14} className="text-[#EEFF00]" />
                      <span>BT 5.4 · LDAC HI-RES AUDIO</span>
                    </div>
                    <div className="flex items-center gap-2 font-tech text-[11px] text-zinc-400">
                      <UizzeIcon name="battery" size={14} className="text-[#EEFF00]" />
                      <span>10 MENIT = 6 JAM</span>
                    </div>
                  </div>

                  {/* Interactive 3D Viewport */}
                  <div className="relative h-[380px] w-full bg-[radial-gradient(circle_at_52%_44%,rgba(238,255,0,0.10),transparent_66%)] sm:h-[490px]">
                    <Tws3DShowcase
                      mode="hero"
                      colorway={activeColorway}
                      caseOpen={heroCaseOpen}
                      engravingText={engravingText}
                      onToggleCase={() => setHeroCaseOpen((prev) => !prev)}
                      className="h-full w-full"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Kinetic Spec Marquee Strip (Work Louder pattern) */}
        <div
          aria-label="Ringkasan spesifikasi unggulan"
          className="overflow-hidden border-y border-white/10 bg-[#0E0E10] py-3.5"
        >
          <div className="animate-kova-marquee flex items-center gap-8 font-tech text-xs tracking-widest text-zinc-300">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span key={`${item}-${idx}`} className="inline-flex items-center gap-3 whitespace-nowrap">
                <span className="size-1.5 rounded-full bg-[#EEFF00]" />
                <span>{item}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Interactive Acoustic & 5-Band EQ Lab */}
        <AncAudioStudio />

        {/* High-Contrast Light Stage 3D Exploded Anatomy */}
        <AnatomySection colorway={activeColorway} />

        {/* Interactive Pre-Order Configurator */}
        <PurchaseConfigurator
          selectedColorwayId={selectedColorwayId}
          onSelectColorway={setSelectedColorwayId}
          selectedEditionId={selectedEditionId}
          onSelectEdition={setSelectedEditionId}
          engravingText={engravingText}
          onChangeEngraving={setEngravingText}
          onAddToBag={handleAddToBag}
        />

        {/* Comparison, Social Proof, FAQ & Footer */}
        <ComparisonAndFaq />
      </main>

      <BagDrawer
        isOpen={isBagOpen}
        items={bagItems}
        onClose={() => setIsBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setBagItems([])}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-[#EEFF00]/40 bg-black/90 px-5 py-2.5 text-xs font-medium text-white backdrop-blur-md"
        >
          <span className="inline-flex size-4 items-center justify-center rounded-full bg-[#EEFF00] text-black">
            <UizzeIcon name="check" size={11} />
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  )
}
