import type { UizzeIconName } from '../components/UizzeIcon'

export type ColorwayId = 'obsidian' | 'volt' | 'glacier'
export type EditionId = 'standard' | 'studio'
export type AncModeId = 'anc' | 'adaptive' | 'transparency' | 'normal'
export type EnvironmentId = 'cafe' | 'mrt' | 'studio' | 'gym'
export type EqPresetId = 'signature' | 'bass' | 'vocal' | 'gaming'

export interface ColorwayOption {
  id: ColorwayId
  name: string
  tagline: string
  swatchHex: string
  accentHex: string
  shellHex: string
  metalHex: string
  transmission: number
  badgeText: string
}

export interface EditionOption {
  id: EditionId
  name: string
  subtitle: string
  price: number
  originalPrice: number
  deliveryEta: string
  highlights: string[]
  includes: string[]
}

export interface AncModeOption {
  id: AncModeId
  label: string
  shortLabel: string
  attenuationDb: number
  description: string
  ambientPass: number // 0 = near silent ambient, 1 = full ambient
  filterFreq: number
  clarityBoost: number
}

export interface EnvironmentOption {
  id: EnvironmentId
  label: string
  noiseFloorDb: number
  summary: string
  rumbleHz: number
  accentWaveColor: string
}

export interface EqPreset {
  id: EqPresetId
  label: string
  bands: [number, number, number, number, number] // -6 to +6 dB for 60Hz, 250Hz, 1kHz, 4kHz, 12kHz
  description: string
}

export interface AnatomyHotspot {
  id: string
  index: number
  partKey: 'eartip' | 'driver' | 'dsp' | 'battery' | 'shell'
  title: string
  code: string
  metric: string
  summary: string
  specs: string[]
  icon: UizzeIconName
}

export interface SpecComparisonRow {
  feature: string
  standard: string
  studio: string
}

export interface FaqItem {
  id: string
  question: string
  answer: string
}

export interface ReviewItem {
  id: string
  author: string
  role: string
  rating: string
  colorway: string
  quote: string
}

export const COLORWAYS: ColorwayOption[] = [
  {
    id: 'obsidian',
    name: 'Obsidian Smoke',
    tagline: 'Polikarbonat gelap transparan + ring titanium hitam',
    swatchHex: '#1F2024',
    accentHex: '#EEFF00',
    shellHex: '#18181D',
    metalHex: '#3F424A',
    transmission: 0.58,
    badgeText: 'Edisi Favorit',
  },
  {
    id: 'volt',
    name: 'Volt Acid',
    tagline: 'Aksen elektrik neon #EEFF00 + sasis karbon matte',
    swatchHex: '#EEFF00',
    accentHex: '#EEFF00',
    shellHex: '#121310',
    metalHex: '#C8D800',
    transmission: 0.45,
    badgeText: 'Edisi Terbatas',
  },
  {
    id: 'glacier',
    name: 'Glacier Frost',
    tagline: 'Kristal bening satin + aluminium perak anodized',
    swatchHex: '#E5E7EB',
    accentHex: '#EEFF00',
    shellHex: '#DCE2E8',
    metalHex: '#B8C0CC',
    transmission: 0.72,
    badgeText: 'Baru',
  },
]

export const EDITIONS: EditionOption[] = [
  {
    id: 'standard',
    name: 'KOVA E-01 Standard',
    subtitle: 'Flagship harian dengan ANC 52dB & pengisian kilat USB-C.',
    price: 1499000,
    originalPrice: 1799000,
    deliveryEta: 'Kirim dalam 24 jam · Gratis Ongkir',
    highlights: ['52 dB Hybrid ANC', 'Driver 11mm Planer-Dinamis', '44 Jam Total Baterai'],
    includes: [
      'Earbuds KOVA E-01 + Casing Transparan',
      '3 pasang Ear Tips Silikon Medis (S/M/L)',
      'Kabel USB-C Braided 1.2m',
      'Garansi Resmi 12 Bulan',
    ],
  },
  {
    id: 'studio',
    name: 'KOVA E-01 Studio Edition',
    subtitle: 'Paket lengkap audiophile dengan wireless dock & garansi 2 tahun.',
    price: 1899000,
    originalPrice: 2299000,
    deliveryEta: 'Prioritas Kirim Hari Ini · Gratis Ongkir',
    highlights: ['Semua fitur Standard + LDAC Pro', 'Wireless Charging Pad Included', 'Gratis Ukiran Laser + Care+ 2 Thn'],
    includes: [
      'Earbuds KOVA E-01 + Casing Transparan',
      'KOVA MagDock Wireless Charging Pad 15W',
      '3 pasang Ear Tips Silikon + 2 pasang Memory Foam Pro',
      'Kabel USB-C Braided + Pouch Neoprene',
      'KOVA Care+ Garansi Tukar Baru 24 Bulan',
    ],
  },
]

export const ANC_MODES: AncModeOption[] = [
  {
    id: 'anc',
    label: 'ANC Pro (-52 dB)',
    shortLabel: 'ANC -52dB',
    attenuationDb: 52,
    description: 'Menyaring kebisingan mesin, AC, dan keramaian hingga 98.4% secara real-time.',
    ambientPass: 0.06,
    filterFreq: 280,
    clarityBoost: 1.12,
  },
  {
    id: 'adaptive',
    label: 'Adaptive AI',
    shortLabel: 'Adaptive',
    attenuationDb: 38,
    description: 'Menyesuaikan intensitas peredaman otomatis saat berpindah dari jalan ke kantor.',
    ambientPass: 0.28,
    filterFreq: 720,
    clarityBoost: 1.05,
  },
  {
    id: 'transparency',
    label: 'Transparency Voice',
    shortLabel: 'Transparency',
    attenuationDb: 4,
    description: 'Memperjelas suara percakapan di sekitar tanpa perlu melepas earbud.',
    ambientPass: 0.85,
    filterFreq: 3800,
    clarityBoost: 0.96,
  },
  {
    id: 'normal',
    label: 'Isolasi Pasif',
    shortLabel: 'Normal',
    attenuationDb: 18,
    description: 'Mode hemat baterai dengan segel silikon ergonomis tanpa pemrosesan ANC aktif.',
    ambientPass: 0.52,
    filterFreq: 1600,
    clarityBoost: 1.0,
  },
]

export const ENVIRONMENTS: EnvironmentOption[] = [
  {
    id: 'mrt',
    label: 'Kabut Kereta MRT',
    noiseFloorDb: 84,
    summary: 'Gemuruh rel frekuensi rendah 60–240 Hz & dengung kabin.',
    rumbleHz: 95,
    accentWaveColor: '#EEFF00',
  },
  {
    id: 'cafe',
    label: 'Kafe Ramai',
    noiseFloorDb: 76,
    summary: 'Percakapan latar, mesin espresso, dan musik ruangan.',
    rumbleHz: 210,
    accentWaveColor: '#EEFF00',
  },
  {
    id: 'gym',
    label: 'Gym & Lari',
    noiseFloorDb: 81,
    summary: 'Dentuman alat beban, langkah cepat, dan suara kipas angin.',
    rumbleHz: 130,
    accentWaveColor: '#EEFF00',
  },
  {
    id: 'studio',
    label: 'Studio Fokus',
    noiseFloorDb: 46,
    summary: 'Dengung AC halus dan suara ketikan mekanikal.',
    rumbleHz: 165,
    accentWaveColor: '#EEFF00',
  },
]

export const EQ_BANDS = ['60Hz', '250Hz', '1kHz', '4kHz', '12kHz'] as const

export const EQ_PRESETS: EqPreset[] = [
  {
    id: 'signature',
    label: 'KOVA Signature',
    bands: [2.5, 0.5, 1.0, 2.5, 3.0],
    description: 'Sub-bass bertenaga dengan detail vokal dan instrumen yang lapang.',
  },
  {
    id: 'bass',
    label: 'Deep Bass',
    bands: [5.5, 3.0, -0.5, 1.0, 1.5],
    description: 'Dorongan frekuensi rendah untuk EDM, hip-hop, dan sesi olahraga.',
  },
  {
    id: 'vocal',
    label: 'Vocal Studio',
    bands: [-1.0, 0.0, 4.0, 3.5, 2.0],
    description: 'Kejelasan mid-range tinggi untuk podcast, akustik, dan panggilan kerja.',
  },
  {
    id: 'gaming',
    label: 'Gaming 35ms',
    bands: [1.5, -1.5, 2.0, 4.5, 4.0],
    description: 'Latensi ultra-rendah 35ms dengan separasi langkah kaki presisi.',
  },
]

export const ANATOMY_HOTSPOTS: AnatomyHotspot[] = [
  {
    id: 'hs-driver',
    index: 1,
    partKey: 'driver',
    title: 'Driver 11mm Planer-Dinamis',
    code: 'DRV-11PD',
    metric: '10Hz – 40kHz Hi-Res',
    summary:
      'Membran komposit LCP + cincin tembaga OFC menghasilkan bass dalam tanpa menutupi kejernihan vokal.',
    specs: ['Distorsi THD < 0.08%', 'Sertifikasi Hi-Res LDAC', 'Ruang akustik ganda'],
    icon: 'audio-lines',
  },
  {
    id: 'hs-dsp',
    index: 2,
    partKey: 'dsp',
    title: 'Chipset Acoustic DSP Dual-Core',
    code: 'KV-NPU2',
    metric: '52dB ANC · 35ms Latency',
    summary:
      'Memproses 48.000 sampel kebisingan per detik dengan 3 mikrofon + sensor konduksi tulang AI.',
    specs: ['Bluetooth 5.4 Multipoint', '3-Mic AI Clear Call', 'Adaptif Real-Time'],
    icon: 'zap',
  },
  {
    id: 'hs-shell',
    index: 3,
    partKey: 'shell',
    title: 'Cangkang Polikarbonat Transparan',
    code: 'PC-OPTIC',
    metric: '4.3g · IP55 Tahan Keringat',
    summary:
      'Lapisan optik anti-gores menampilkan arsitektur sirkuit internal presisi dengan bobot super ringan.',
    specs: ['Tahan hujan & keringat IP55', 'Kontrol sentuh kapasitif', 'Engsel casing titanium'],
    icon: 'shield',
  },
  {
    id: 'hs-battery',
    index: 4,
    partKey: 'battery',
    title: 'Sel Baterai Graphene Fast-Charge',
    code: 'CELL-550',
    metric: '10 Menit = 6 Jam Putar',
    summary:
      'Kombinasi baterai earbud & casing menyediakan hingga 44 jam pemutaran musik non-stop.',
    specs: ['9.5 jam per isi penuh', '44 jam dengan casing', 'USB-C & Qi Wireless 15W'],
    icon: 'battery',
  },
  {
    id: 'hs-eartip',
    index: 5,
    partKey: 'eartip',
    title: 'Ear Tip Silikon Medis + Acoustic Nozzle',
    code: 'FIT-3D',
    metric: 'Segel -18dB Pasif',
    summary:
      'Dirancang dari pemindaian 12.000 telinga Asia agar nyaman dipakai seharian tanpa rasa penuh.',
    specs: ['Ventilasi anti-tekanan', 'Grille titanium anti-debu', 'Ukuran S, M, L & Foam'],
    icon: 'ear',
  },
]

export const COMPARISON_ROWS: SpecComparisonRow[] = [
  { feature: 'Hybrid Active Noise Cancelling', standard: 'Hingga 52 dB', studio: 'Hingga 52 dB + Adaptive Pro' },
  { feature: 'Driver Akustik', standard: '11mm Planer-Dinamis', studio: '11mm Planer-Dinamis (Hand-Matched)' },
  { feature: 'Codec Audio', standard: 'AAC, SBC, LDAC', studio: 'AAC, SBC, LDAC 990kbps' },
  { feature: 'Koneksi & Latensi', standard: 'BT 5.4 Dual-Device · 35ms', studio: 'BT 5.4 Dual-Device · 35ms' },
  { feature: 'Daya Tahan Baterai', standard: '9.5 jam + 34.5 jam casing', studio: '9.5 jam + 34.5 jam casing' },
  { feature: 'Wireless Charging Pad 15W', standard: 'Kompatibel (Pad terpisah)', studio: 'Termasuk KOVA MagDock 15W' },
  { feature: 'Memory Foam Ear Tips Pro', standard: 'Silikon Medis S/M/L', studio: 'Silikon + 2 Set Memory Foam' },
  { feature: 'Ukiran Laser Casing Custom', standard: 'Opsional Rp50.000', studio: 'Gratis Termasuk' },
  { feature: 'Garansi Resmi Indonesia', standard: '12 Bulan', studio: '24 Bulan KOVA Care+ Tukar Baru' },
]

export const REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Raka Pratama',
    role: 'Sound Designer · Jakarta',
    rating: '4.9/5',
    colorway: 'Obsidian Smoke',
    quote:
      'Separasi instrumen di mode LDAC dan kontrol EQ 5-band-nya terasa rapi sekali. Di kereta MRT, gemuruh rel langsung hilang hampir total.',
  },
  {
    id: 'rev-2',
    author: 'Nadia Kusuma',
    role: 'Product Designer · Bandung',
    rating: '5.0/5',
    colorway: 'Volt Acid',
    quote:
      'Cangkang transparannya unik banget di antara TWS lain yang bentuknya mirip semua. Ringan di telinga dan casing-nya masuk saku kecil.',
  },
  {
    id: 'rev-3',
    author: 'Dimas Wijaya',
    role: 'Mobile Engineer · Surabaya',
    rating: '4.9/5',
    colorway: 'Glacier Frost',
    quote:
      'Multipoint pindah dari laptop ke HP mulus tanpa putus. Mic buat meeting di kafe tetap jernih walau suasana sekitar cukup berisik.',
  },
]

export const FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Apakah KOVA E-01 kompatibel dengan iPhone dan Android?',
    answer:
      'Ya. KOVA E-01 mendukung Bluetooth 5.4 dengan koneksi ganda (Dual-Device Multipoint) untuk iOS, Android, macOS, dan Windows. Codec Hi-Res LDAC aktif otomatis di perangkat Android yang mendukung, sementara pengguna iPhone menikmati profil AAC terkalibrasi studio.',
  },
  {
    id: 'faq-2',
    question: 'Seberapa tahan terhadap keringat dan hujan?',
    answer:
      'Setiap earbud memiliki sertifikasi IP55 yang melindunginya dari keringat intensitas tinggi saat lari atau gym serta percikan hujan ringan. Casing pengisi daya tidak tahan air dan sebaiknya tetap kering.',
  },
  {
    id: 'faq-3',
    question: 'Apakah fitur ukiran laser memengaruhi waktu pengiriman?',
    answer:
      'Tidak. Proses ukiran laser presisi dikerjakan di studio kami di Jakarta pada hari yang sama untuk pesanan sebelum pukul 15.00 WIB, dan langsung dikirim dalam 24 jam.',
  },
  {
    id: 'faq-4',
    question: 'Bagaimana jika ukuran ear tip tidak pas di telinga saya?',
    answer:
      'Di dalam kotak sudah tersedia 3 ukuran silikon medis (S, M, L), ditambah 2 pasang Memory Foam Pro khusus untuk Studio Edition. Anda juga mendapat jaminan tukar ukuran atau pengembalian 14 hari jika belum merasa nyaman.',
  },
]

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}
