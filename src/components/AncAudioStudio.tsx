import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ANC_MODES,
  ENVIRONMENTS,
  EQ_BANDS,
  EQ_PRESETS,
  type AncModeId,
  type EnvironmentId,
  type EqPresetId,
} from '../data/kovaData'
import { UizzeIcon } from './UizzeIcon'

interface AudioGraphNodes {
  ctx: AudioContext
  masterGain: GainNode
  noiseGain: GainNode
  noiseFilter: BiquadFilterNode
  musicGain: GainNode
  eqFilters: BiquadFilterNode[]
  schedulerId: number
  noiseSource: AudioBufferSourceNode
}

const EQ_FREQS = [60, 250, 1000, 4000, 12000]

export function AncAudioStudio() {
  const [selectedEnvId, setSelectedEnvId] = useState<EnvironmentId>('mrt')
  const [selectedModeId, setSelectedModeId] = useState<AncModeId>('anc')
  const [selectedPresetId, setSelectedPresetId] = useState<EqPresetId | 'custom'>('signature')
  const [eqBands, setEqBands] = useState<[number, number, number, number, number]>([
    ...EQ_PRESETS[0].bands,
  ])
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(0.72)
  const [audioStatus, setAudioStatus] = useState<'idle' | 'active' | 'error'>('idle')
  const [audioError, setAudioError] = useState<string | null>(null)

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const graphRef = useRef<AudioGraphNodes | null>(null)

  const activeEnv = useMemo(
    () => ENVIRONMENTS.find((e) => e.id === selectedEnvId) ?? ENVIRONMENTS[0],
    [selectedEnvId],
  )
  const activeMode = useMemo(
    () => ANC_MODES.find((m) => m.id === selectedModeId) ?? ANC_MODES[0],
    [selectedModeId],
  )

  const residualDb = Math.max(
    18,
    Math.round(activeEnv.noiseFloorDb - activeMode.attenuationDb * (activeEnv.noiseFloorDb > 60 ? 0.96 : 0.55)),
  )
  const reductionPct = Math.min(
    99,
    Math.max(8, Math.round((1 - residualDb / activeEnv.noiseFloorDb) * 100)),
  )

  // Synchronize Web Audio parameters whenever state changes
  useEffect(() => {
    const graph = graphRef.current
    if (!graph) return
    const now = graph.ctx.currentTime
    graph.masterGain.gain.setTargetAtTime(volume * 0.45, now, 0.04)
    graph.noiseGain.gain.setTargetAtTime(activeMode.ambientPass * (activeEnv.noiseFloorDb / 100) * 0.6, now, 0.08)
    graph.noiseFilter.frequency.setTargetAtTime(
      activeMode.id === 'anc' ? activeEnv.rumbleHz : activeMode.filterFreq,
      now,
      0.08,
    )
    graph.musicGain.gain.setTargetAtTime(0.32 * activeMode.clarityBoost, now, 0.06)
    eqBands.forEach((db, idx) => {
      const node = graph.eqFilters[idx]
      if (node) node.gain.setTargetAtTime(db, now, 0.05)
    })
  }, [activeEnv, activeMode, eqBands, volume])

  const stopAudio = () => {
    const graph = graphRef.current
    if (graph) {
      window.clearInterval(graph.schedulerId)
      try {
        graph.noiseSource.stop()
      } catch {
        // Ignore already stopped source
      }
      void graph.ctx.close()
      graphRef.current = null
    }
    setIsPlaying(false)
    setAudioStatus('idle')
  }

  const togglePlay = async () => {
    if (isPlaying) {
      stopAudio()
      return
    }

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AudioCtx) {
        setAudioStatus('error')
        setAudioError('Browser Anda belum mendukung Web Audio API.')
        return
      }

      const ctx = new AudioCtx()
      if (ctx.state === 'suspended') {
        await ctx.resume()
      }

      const masterGain = ctx.createGain()
      masterGain.gain.value = volume * 0.45
      masterGain.connect(ctx.destination)

      // Ambient Noise Buffer
      const bufferSize = ctx.sampleRate * 2
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const data = noiseBuffer.getChannelData(0)
      let lastOut = 0
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1
        data[i] = (lastOut + 0.04 * white) / 1.04
        lastOut = data[i]
        data[i] *= 2.4
      }
      const noiseSource = ctx.createBufferSource()
      noiseSource.buffer = noiseBuffer
      noiseSource.loop = true

      const noiseFilter = ctx.createBiquadFilter()
      noiseFilter.type = 'lowpass'
      noiseFilter.frequency.value = activeMode.id === 'anc' ? activeEnv.rumbleHz : activeMode.filterFreq

      const noiseGain = ctx.createGain()
      noiseGain.gain.value = activeMode.ambientPass * (activeEnv.noiseFloorDb / 100) * 0.6

      noiseSource.connect(noiseFilter)
      noiseFilter.connect(noiseGain)
      noiseGain.connect(masterGain)
      noiseSource.start()

      // 5-Band EQ Chain for Music Preview
      const musicGain = ctx.createGain()
      musicGain.gain.value = 0.32 * activeMode.clarityBoost

      const eqFilters = EQ_FREQS.map((freq, idx) => {
        const filter = ctx.createBiquadFilter()
        filter.type = idx === 0 ? 'lowshelf' : idx === EQ_FREQS.length - 1 ? 'highshelf' : 'peaking'
        filter.frequency.value = freq
        filter.Q.value = 1.1
        filter.gain.value = eqBands[idx]
        return filter
      })

      musicGain.connect(eqFilters[0])
      for (let i = 0; i < eqFilters.length - 1; i++) {
        eqFilters[i].connect(eqFilters[i + 1])
      }
      eqFilters[eqFilters.length - 1].connect(masterGain)

      // Gentle ambient lo-fi synth arpeggio pulse
      const chordNotes = [196.0, 246.94, 293.66, 369.99, 293.66, 246.94]
      let step = 0
      const triggerTone = () => {
        if (ctx.state !== 'running') return
        const now = ctx.currentTime
        const osc = ctx.createOscillator()
        const env = ctx.createGain()
        osc.type = step % 3 === 0 ? 'triangle' : 'sine'
        osc.frequency.setValueAtTime(chordNotes[step % chordNotes.length], now)
        env.gain.setValueAtTime(0.001, now)
        env.gain.exponentialRampToValueAtTime(0.28, now + 0.04)
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.52)
        osc.connect(env)
        env.connect(musicGain)
        osc.start(now)
        osc.stop(now + 0.55)
        step++
      }

      triggerTone()
      const schedulerId = window.setInterval(triggerTone, 460)

      graphRef.current = {
        ctx,
        masterGain,
        noiseGain,
        noiseFilter,
        musicGain,
        eqFilters,
        schedulerId,
        noiseSource,
      }
      setIsPlaying(true)
      setAudioStatus('active')
      setAudioError(null)
    } catch {
      setAudioStatus('error')
      setAudioError('Audio gagal diputar otomatis. Pastikan suara perangkat aktif.')
      setIsPlaying(false)
    }
  }

  useEffect(() => {
    return () => {
      if (graphRef.current) {
        window.clearInterval(graphRef.current.schedulerId)
        try {
          graphRef.current.noiseSource.stop()
        } catch {
          // ignore
        }
        void graphRef.current.ctx.close()
      }
    }
  }, [])

  // Real-time Dual-Wave Canvas Oscilloscope
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    let phase = 0

    const draw = () => {
      rafId = requestAnimationFrame(draw)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = canvas.clientWidth || 560
      const h = canvas.clientHeight || 190
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr)
        canvas.height = Math.floor(h * dpr)
      }

      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.clearRect(0, 0, w, h)

      // Grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)'
      ctx.lineWidth = 1
      for (let y = h * 0.25; y < h; y += h * 0.25) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }

      const speed = isPlaying ? 0.08 : 0.025
      phase += speed

      const noiseAmp = ((activeEnv.noiseFloorDb - 30) / 60) * (h * 0.34)
      const filteredAmp = noiseAmp * Math.max(0.08, activeMode.ambientPass)
      const eqEnergy =
        1 + eqBands.reduce((acc, v) => acc + Math.max(0, v), 0) * 0.015

      // 1. Ambient Raw Noise Wave (Muted Gray)
      ctx.beginPath()
      ctx.strokeStyle = 'rgba(161, 161, 170, 0.48)'
      ctx.lineWidth = 1.6
      ctx.setLineDash([4, 4])
      for (let x = 0; x <= w; x += 3) {
        const norm = x / w
        const y =
          h * 0.5 +
          Math.sin(norm * 14 + phase * 1.3) * noiseAmp * 0.65 +
          Math.cos(norm * 29 - phase * 1.9) * noiseAmp * 0.35
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
      ctx.setLineDash([])

      // 2. KOVA Processed Signal Wave (#EEFF00)
      ctx.beginPath()
      ctx.strokeStyle = '#EEFF00'
      ctx.lineWidth = 2.4
      const musicAmp = (isPlaying ? 26 : 14) * eqEnergy
      for (let x = 0; x <= w; x += 2) {
        const norm = x / w
        const envelope = Math.sin(norm * Math.PI)
        const signal =
          Math.sin(norm * 10 - phase * 1.6) * musicAmp * envelope +
          Math.sin(norm * 22 + phase * 2.1) * (filteredAmp * 0.45 + 6)
        const y = h * 0.5 + signal
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
      ctx.restore()
    }

    draw()
    return () => cancelAnimationFrame(rafId)
  }, [activeEnv.noiseFloorDb, activeMode.ambientPass, eqBands, isPlaying])

  const handleSelectPreset = (presetId: EqPresetId) => {
    const preset = EQ_PRESETS.find((p) => p.id === presetId)
    if (!preset) return
    setSelectedPresetId(presetId)
    setEqBands([...preset.bands])
  }

  const handleBandChange = (index: number, value: number) => {
    setSelectedPresetId('custom')
    setEqBands((prev) => {
      const next: [number, number, number, number, number] = [...prev]
      next[index] = value
      return next
    })
  }

  // SVG EQ Response Curve coordinates
  const eqCurvePath = useMemo(() => {
    const width = 360
    const height = 96
    const paddingX = 24
    const stepX = (width - paddingX * 2) / (eqBands.length - 1)
    const pts = eqBands.map((db, i) => {
      const x = paddingX + i * stepX
      const y = height / 2 - (db / 6) * (height * 0.36)
      return { x, y }
    })
    let d = `M ${pts[0].x} ${pts[0].y}`
    for (let i = 0; i < pts.length - 1; i++) {
      const midX = (pts[i].x + pts[i + 1].x) / 2
      d += ` C ${midX} ${pts[i].y}, ${midX} ${pts[i + 1].y}, ${pts[i + 1].x} ${pts[i + 1].y}`
    }
    return { d, pts, width, height }
  }, [eqBands])

  return (
    <section id="simulator" className="scroll-mt-24 border-t border-white/10 bg-black py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0E0E10] px-3.5 py-1.5 font-tech text-[11px] uppercase tracking-wider text-[#EEFF00]">
              <UizzeIcon name="waves" size={14} />
              Studio Akustik Interaktif
            </span>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Dengar bedanya sebelum membeli.
            </h2>
            <p className="text-base leading-relaxed text-zinc-400">
              Simulasikan skenario kebisingan nyata, uji peredaman Hybrid ANC hingga 52 dB, dan atur
              karakter suara 5-band Equalizer secara langsung melalui audio browser Anda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#EEFF00] px-6 font-tech text-xs font-semibold uppercase tracking-wide text-black transition hover:brightness-95"
            >
              <UizzeIcon name={isPlaying ? 'pause' : 'play'} size={16} />
              {isPlaying ? 'Jeda Pratinjau Audio' : 'Putar Simulasi Audio'}
            </button>
            <div className="flex items-center gap-2.5 rounded-full border border-white/15 bg-[#0E0E10] px-4 py-2.5">
              <UizzeIcon name="volume-2" size={16} className="text-zinc-300" />
              <label htmlFor="studio-volume" className="sr-only">
                Volume simulasi
              </label>
              <input
                id="studio-volume"
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="kova-slider w-24"
              />
            </div>
          </div>
        </div>

        {audioStatus === 'error' && audioError && (
          <div
            role="alert"
            className="mb-6 flex items-center justify-between gap-4 rounded-[14px] border border-[#FF4D4D]/40 bg-[#FF4D4D]/10 px-4 py-3 text-sm text-red-200"
          >
            <span>{audioError}</span>
            <button
              type="button"
              onClick={() => setAudioError(null)}
              className="rounded-full p-1 text-red-200 hover:bg-white/10"
              aria-label="Tutup peringatan audio"
            >
              <UizzeIcon name="x" size={16} />
            </button>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Panel: Environment + ANC Mode + Live Oscilloscope */}
          <div className="flex flex-col justify-between gap-6 rounded-[14px] border border-white/15 bg-[#0E0E10] p-6 lg:col-span-7">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-tech text-xs uppercase tracking-wider text-zinc-400">
                    01 · Pilih Skenario Lingkungan
                  </p>
                  <p className="mt-1 text-sm text-zinc-300">{activeEnv.summary}</p>
                </div>
                <span className="rounded-full border border-white/15 bg-black px-3 py-1 font-tech text-xs text-zinc-300">
                  Sumber: {activeEnv.noiseFloorDb} dB
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {ENVIRONMENTS.map((env) => {
                  const active = env.id === selectedEnvId
                  return (
                    <button
                      key={env.id}
                      type="button"
                      onClick={() => setSelectedEnvId(env.id)}
                      aria-pressed={active}
                      className={`flex flex-col items-start rounded-[14px] border px-3.5 py-3 text-left transition ${
                        active
                          ? 'border-[#EEFF00] bg-[#EEFF00]/10 text-white'
                          : 'border-white/10 bg-black/50 text-zinc-400 hover:border-white/30 hover:text-white'
                      }`}
                    >
                      <span className="font-tech text-[11px] text-[#EEFF00]">
                        {env.noiseFloorDb} dB
                      </span>
                      <span className="mt-1 text-sm font-medium">{env.label}</span>
                    </button>
                  )
                })}
              </div>

              {/* Oscilloscope Visualizer */}
              <div className="relative overflow-hidden rounded-[14px] border border-white/10 bg-black p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-4 font-tech text-[11px]">
                    <span className="inline-flex items-center gap-1.5 text-zinc-400">
                      <span className="inline-block h-0.5 w-3 border-t border-dashed border-zinc-400" />
                      Bising Asli ({activeEnv.noiseFloorDb} dB)
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#EEFF00]">
                      <span className="inline-block h-0.5 w-3 bg-[#EEFF00]" />
                      Output KOVA ({residualDb} dB)
                    </span>
                  </div>
                  <span className="rounded-full bg-[#18181B] px-2.5 py-1 font-tech text-[11px] text-[#EEFF00]">
                    -{reductionPct}% Kebisingan
                  </span>
                </div>

                <canvas
                  ref={canvasRef}
                  className="h-44 w-full"
                  aria-label="Grafik gelombang frekuensi aktif ANC secara real-time"
                />
              </div>

              {/* Mode Selector */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-tech text-xs uppercase tracking-wider text-zinc-400">
                    02 · Mode Kontrol Akustik
                  </p>
                  <span className="font-tech text-xs text-[#EEFF00]">
                    {audioStatus === 'active' ? 'Audio Live Aktif' : 'Visual Mode Siap'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {ANC_MODES.map((m) => {
                    const active = m.id === selectedModeId
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedModeId(m.id)}
                        aria-pressed={active}
                        className={`rounded-full border px-3.5 py-2.5 font-tech text-xs font-medium ${
                          active
                            ? 'border-[#EEFF00] bg-[#EEFF00] text-black'
                            : 'border-white/15 bg-black/70 text-zinc-300 hover:border-white/40 hover:text-white'
                        }`}
                      >
                        {m.shortLabel}
                      </button>
                    )
                  })}
                </div>
                <p className="text-sm text-zinc-300">{activeMode.description}</p>
              </div>
            </div>

            {/* Telemetry Readout Footer */}
            <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
              <div>
                <p className="font-tech text-[11px] uppercase text-zinc-500">Peredaman</p>
                <p className="font-tech text-xl font-semibold text-white">
                  -{activeMode.attenuationDb} dB
                </p>
              </div>
              <div>
                <p className="font-tech text-[11px] uppercase text-zinc-500">Sisa Suara</p>
                <p className="font-tech text-xl font-semibold text-[#EEFF00]">{residualDb} dB</p>
              </div>
              <div>
                <p className="font-tech text-[11px] uppercase text-zinc-500">Codec Stream</p>
                <p className="font-tech text-xl font-semibold text-white">990 kbps</p>
              </div>
            </div>
          </div>

          {/* Right Panel: 5-Band Parametric Equalizer */}
          <div className="flex flex-col justify-between gap-6 rounded-[14px] border border-white/15 bg-[#0E0E10] p-6 lg:col-span-5">
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-tech text-xs uppercase tracking-wider text-zinc-400">
                    03 · Custom 5-Band EQ
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-white">
                    Kalibrasi Karakter Suara
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectPreset('signature')}
                  className="rounded-full border border-white/15 px-3 py-1 font-tech text-[11px] text-zinc-300 transition hover:border-[#EEFF00] hover:text-[#EEFF00]"
                >
                  Reset
                </button>
              </div>

              {/* Preset Pills */}
              <div className="flex flex-wrap gap-2">
                {EQ_PRESETS.map((preset) => {
                  const active = selectedPresetId === preset.id
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset.id)}
                      aria-pressed={active}
                      className={`rounded-full border px-3.5 py-1.5 font-tech text-xs ${
                        active
                          ? 'border-[#EEFF00] bg-[#EEFF00] text-black font-semibold'
                          : 'border-white/15 bg-black/60 text-zinc-300 hover:border-white/40 hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  )
                })}
              </div>

              {/* SVG Frequency Curve */}
              <div className="rounded-[14px] border border-white/10 bg-black p-4">
                <svg
                  viewBox={`0 0 ${eqCurvePath.width} ${eqCurvePath.height}`}
                  className="h-24 w-full overflow-visible"
                  role="img"
                  aria-label="Kurva respons frekuensi equalizer"
                >
                  <line
                    x1="12"
                    y1={eqCurvePath.height / 2}
                    x2={eqCurvePath.width - 12}
                    y2={eqCurvePath.height / 2}
                    stroke="rgba(255,255,255,0.14)"
                    strokeDasharray="3 3"
                  />
                  <path
                    d={eqCurvePath.d}
                    fill="none"
                    stroke="#EEFF00"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  {eqCurvePath.pts.map((pt, i) => (
                    <g key={EQ_BANDS[i]}>
                      <circle cx={pt.x} cy={pt.y} r="5" fill="#000000" stroke="#EEFF00" strokeWidth="2.5" />
                    </g>
                  ))}
                </svg>
              </div>

              {/* 5 Interactive Sliders */}
              <div className="space-y-3.5">
                {EQ_BANDS.map((label, idx) => {
                  const val = eqBands[idx]
                  return (
                    <div key={label} className="grid grid-cols-[52px_1fr_52px] items-center gap-3">
                      <label
                        htmlFor={`eq-band-${label}`}
                        className="font-tech text-xs text-zinc-300"
                      >
                        {label}
                      </label>
                      <input
                        id={`eq-band-${label}`}
                        type="range"
                        min={-6}
                        max={6}
                        step={0.5}
                        value={val}
                        onChange={(e) => handleBandChange(idx, Number(e.target.value))}
                        className="kova-slider w-full"
                      />
                      <span className="text-right font-tech text-xs text-[#EEFF00]">
                        {val > 0 ? `+${val.toFixed(1)}` : val.toFixed(1)} dB
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="rounded-[14px] border border-white/10 bg-black/70 p-4">
              <div className="flex items-start gap-3">
                <UizzeIcon name="sliders-horizontal" size={18} className="mt-0.5 text-[#EEFF00]" />
                <p className="text-xs leading-relaxed text-zinc-300">
                  {selectedPresetId === 'custom'
                    ? 'Profil Custom aktif — pengaturan disimpan otomatis ke memori internal earbud via KOVA Companion App.'
                    : EQ_PRESETS.find((p) => p.id === selectedPresetId)?.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
