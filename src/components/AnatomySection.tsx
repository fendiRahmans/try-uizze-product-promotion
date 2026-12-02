import { useMemo, useState } from 'react'
import { ANATOMY_HOTSPOTS, type ColorwayOption } from '../data/kovaData'
import { Tws3DShowcase } from './Tws3DShowcase'
import { UizzeIcon } from './UizzeIcon'

interface AnatomySectionProps {
  colorway: ColorwayOption
}

export function AnatomySection({ colorway }: AnatomySectionProps) {
  const [activeHotspotId, setActiveHotspotId] = useState<string>(ANATOMY_HOTSPOTS[0].id)
  const [explodeAmount, setExplodeAmount] = useState<number>(0.88)

  const activeSpot = useMemo(
    () => ANATOMY_HOTSPOTS.find((h) => h.id === activeHotspotId) ?? ANATOMY_HOTSPOTS[0],
    [activeHotspotId],
  )

  return (
    <section id="arsitektur" className="scroll-mt-24 bg-black py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Light-Contrast Architectural Stage Card (Work Louder + Nothing contrast stage) */}
        <div className="overflow-hidden rounded-[14px] border border-black/10 bg-[#F4F4F4] text-[#0A0A0B]">
          <div className="grid lg:grid-cols-12">
            {/* Left / Top: 3D Exploded Stage with live hotspot tracking */}
            <div className="relative flex flex-col justify-between border-b border-black/10 p-6 sm:p-8 lg:col-span-7 lg:border-r lg:border-b-0">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-3 py-1 font-tech text-[11px] uppercase tracking-wider text-black">
                    <span className="size-2 rounded-full bg-[#EEFF00] ring-1 ring-black" />
                    Arsitektur Terurai 3D
                  </span>
                  <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-black sm:text-4xl">
                    Presisi akustik di dalam 4.3 gram.
                  </h2>
                </div>
                <p className="max-w-xs text-xs leading-relaxed text-[#444444]">
                  Klik pin nomor pada model 3D atau geser tuas untuk membongkar seluruh lapisan
                  komponen internal KOVA E-01.
                </p>
              </div>

              <div className="relative my-4 h-[340px] w-full sm:h-[420px]">
                <Tws3DShowcase
                  mode="exploded"
                  colorway={colorway}
                  explodeAmount={explodeAmount}
                  hotspots={ANATOMY_HOTSPOTS}
                  activeHotspotId={activeHotspotId}
                  onSelectHotspot={setActiveHotspotId}
                  className="h-full w-full"
                />
              </div>

              {/* Explode Slider Control */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-black/10 bg-white px-4 py-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setExplodeAmount(0)}
                    className={`rounded-full px-3 py-1 font-tech text-[11px] font-medium transition ${
                      explodeAmount <= 0.15
                        ? 'bg-black text-[#EEFF00]'
                        : 'bg-black/5 text-black hover:bg-black/10'
                    }`}
                  >
                    Terakit
                  </button>
                  <button
                    type="button"
                    onClick={() => setExplodeAmount(0.88)}
                    className={`rounded-full px-3 py-1 font-tech text-[11px] font-medium transition ${
                      explodeAmount >= 0.75
                        ? 'bg-black text-[#EEFF00]'
                        : 'bg-black/5 text-black hover:bg-black/10'
                    }`}
                  >
                    Terbongkar
                  </button>
                </div>

                <div className="flex flex-1 items-center gap-3 sm:max-w-xs">
                  <label
                    htmlFor="explode-range"
                    className="whitespace-nowrap font-tech text-[11px] text-[#444444]"
                  >
                    Ekspansi {Math.round(explodeAmount * 100)}%
                  </label>
                  <input
                    id="explode-range"
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={explodeAmount}
                    onChange={(e) => setExplodeAmount(Number(e.target.value))}
                    className="kova-slider-light w-full"
                  />
                </div>
              </div>
            </div>

            {/* Right: Component Selector List & Engineering Spec Card */}
            <div className="flex flex-col justify-between gap-6 bg-white p-6 sm:p-8 lg:col-span-5">
              <div className="space-y-4">
                <p className="font-tech text-xs uppercase tracking-wider text-[#444444]">
                  Komponen Internal ({ANATOMY_HOTSPOTS.length} Modul)
                </p>

                <div className="space-y-2">
                  {ANATOMY_HOTSPOTS.map((spot) => {
                    const active = spot.id === activeSpot.id
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        onClick={() => {
                          setActiveHotspotId(spot.id)
                          if (explodeAmount < 0.45) setExplodeAmount(0.88)
                        }}
                        aria-pressed={active}
                        className={`flex w-full items-center justify-between gap-3 rounded-[14px] border px-4 py-3 text-left ${
                          active
                            ? 'border-black bg-black text-white'
                            : 'border-black/10 bg-[#F4F4F4] text-black hover:border-black/40'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full font-tech text-xs font-bold ${
                              active ? 'bg-[#EEFF00] text-black' : 'bg-white text-black'
                            }`}
                          >
                            0{spot.index}
                          </span>
                          <div>
                            <p className="text-sm font-semibold">{spot.title}</p>
                            <p
                              className={`font-tech text-[11px] ${
                                active ? 'text-[#EEFF00]' : 'text-[#444444]'
                              }`}
                            >
                              {spot.metric}
                            </p>
                          </div>
                        </div>
                        <UizzeIcon name="arrow-right" size={16} />
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Active Component Deep Spec Box */}
              <div className="rounded-[14px] border border-black/10 bg-[#F4F4F4] p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-black px-3 py-1 font-tech text-[11px] text-[#EEFF00]">
                    <UizzeIcon name={activeSpot.icon} size={14} />
                    {activeSpot.code}
                  </span>
                  <span className="font-tech text-xs font-semibold text-black">
                    {activeSpot.metric}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-xl font-semibold text-black">
                  {activeSpot.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#444444]">
                  {activeSpot.summary}
                </p>

                <ul className="mt-4 grid gap-2">
                  {activeSpot.specs.map((spec) => (
                    <li key={spec} className="flex items-center gap-2 text-xs font-medium text-black">
                      <span className="inline-flex size-4 items-center justify-center rounded-full bg-[#EEFF00] text-black">
                        <UizzeIcon name="check" size={11} />
                      </span>
                      {spec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
