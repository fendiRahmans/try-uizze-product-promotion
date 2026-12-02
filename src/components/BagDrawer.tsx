import { useEffect, useState, type FormEvent } from 'react'
import { COLORWAYS, EDITIONS, formatRupiah, type ColorwayId, type EditionId } from '../data/kovaData'
import { UizzeIcon } from './UizzeIcon'

export interface BagItem {
  id: string
  colorwayId: ColorwayId
  editionId: EditionId
  engravingText: string
  quantity: number
  unitPrice: number
}

interface BagDrawerProps {
  isOpen: boolean
  items: BagItem[]
  onClose: () => void
  onUpdateQty: (id: string, delta: number) => void
  onRemoveItem: (id: string) => void
  onClearBag: () => void
}

export function BagDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
}: BagDrawerProps) {
  const [promoInput, setPromoInput] = useState('')
  const [promoApplied, setPromoApplied] = useState(false)
  const [promoError, setPromoError] = useState<string | null>(null)

  const [buyerName, setBuyerName] = useState('')
  const [buyerEmail, setBuyerEmail] = useState('')
  const [buyerAddress, setBuyerAddress] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  const [checkoutState, setCheckoutState] = useState<'cart' | 'loading' | 'success'>('cart')
  const [orderCode, setOrderCode] = useState('')

  useEffect(() => {
    if (!isOpen) return
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  const discount = promoApplied && subtotal > 0 ? 150000 : 0
  const grandTotal = Math.max(0, subtotal - discount)

  const handleApplyPromo = () => {
    const normalized = promoInput.trim().toUpperCase()
    if (!normalized) {
      setPromoError('Masukkan kode promo terlebih dahulu (coba: UIZZETRY).')
      return
    }
    if (normalized === 'UIZZETRY') {
      setPromoApplied(true)
      setPromoError(null)
    } else {
      setPromoApplied(false)
      setPromoError(`Kode "${normalized}" tidak dikenali. Gunakan UIZZETRY untuk diskon Rp150.000.`)
    }
  }

  const handleCheckout = (e: FormEvent) => {
    e.preventDefault()
    if (!buyerName.trim() || !buyerEmail.includes('@') || buyerAddress.trim().length < 8) {
      setFormError('Lengkapi nama lengkap, email valid, dan alamat pengiriman minimal 8 karakter.')
      return
    }
    setFormError(null)
    setCheckoutState('loading')
    window.setTimeout(() => {
      const code = `KV-${Math.floor(100000 + Math.random() * 900000)}`
      setOrderCode(code)
      setCheckoutState('success')
      onClearBag()
    }, 950)
  }

  const handleResetAfterOrder = () => {
    setCheckoutState('cart')
    setPromoApplied(false)
    setPromoInput('')
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-drawer-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col justify-between border-l border-white/15 bg-[#0E0E10] text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <UizzeIcon name="shopping-bag" size={18} className="text-[#EEFF00]" />
            <h2 id="bag-drawer-title" className="font-display text-lg font-semibold">
              Tas Belanja Anda
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tas belanja"
            className="inline-flex size-9 items-center justify-center rounded-full border border-white/15 text-zinc-300 transition hover:border-white/40 hover:text-white"
          >
            <UizzeIcon name="x" size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {checkoutState === 'success' ? (
            <div className="flex h-full flex-col items-center justify-center space-y-5 text-center">
              <div className="inline-flex size-14 items-center justify-center rounded-full bg-[#EEFF00] text-black">
                <UizzeIcon name="check" size={28} />
              </div>
              <div className="space-y-2">
                <p className="font-tech text-xs uppercase tracking-wider text-[#EEFF00]">
                  Pre-Order Dikonfirmasi
                </p>
                <h3 className="font-display text-2xl font-semibold text-white">
                  Pesanan {orderCode} Dibuat
                </h3>
                <p className="text-sm leading-relaxed text-zinc-400">
                  Konfirmasi simulasi pre-order telah disiapkan untuk{' '}
                  <span className="text-white">{buyerName}</span> ({buyerEmail}). Tim studio akan
                  memproses pengiriman dalam 24 jam.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetAfterOrder}
                className="rounded-full bg-[#EEFF00] px-6 py-3 font-tech text-xs font-bold uppercase text-black transition hover:brightness-95"
              >
                Kembali ke Halaman Produk
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center space-y-4 text-center">
              <div className="inline-flex size-14 items-center justify-center rounded-full border border-white/15 bg-black text-zinc-400">
                <UizzeIcon name="shopping-bag" size={24} />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display text-lg font-semibold text-white">
                  Tas belanja masih kosong
                </h3>
                <p className="max-w-xs text-sm text-zinc-400">
                  Pilih edisi dan warna KOVA E-01 favorit Anda di bagian konfigurasi untuk memulai
                  pre-order.
                </p>
              </div>
              <a
                href="#konfigurasi"
                onClick={onClose}
                className="inline-flex items-center gap-2 rounded-full bg-[#EEFF00] px-5 py-2.5 font-tech text-xs font-bold uppercase text-black transition hover:brightness-95"
              >
                Pilih KOVA E-01
                <UizzeIcon name="arrow-right" size={14} />
              </a>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Cart Items */}
              <div className="space-y-3">
                {items.map((item) => {
                  const edition = EDITIONS.find((e) => e.id === item.editionId) ?? EDITIONS[0]
                  const colorway = COLORWAYS.find((c) => c.id === item.colorwayId) ?? COLORWAYS[0]
                  return (
                    <div
                      key={item.id}
                      className="rounded-[14px] border border-white/12 bg-black/60 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <p className="font-display text-sm font-semibold text-white">
                            {edition.name}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-zinc-400">
                            <span
                              className="size-3 rounded-full border border-white/25"
                              style={{ backgroundColor: colorway.swatchHex }}
                            />
                            <span>{colorway.name}</span>
                          </div>
                          {item.engravingText && (
                            <p className="font-tech text-[11px] text-[#EEFF00]">
                              Ukiran: &ldquo;{item.engravingText}&rdquo;
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          className="font-tech text-[11px] text-zinc-400 transition hover:text-[#FF4D4D]"
                        >
                          Hapus
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                        <div className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#0E0E10] p-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            aria-label="Kurangi jumlah"
                            className="inline-flex size-7 items-center justify-center rounded-full text-zinc-200 hover:bg-white/10"
                          >
                            <UizzeIcon name="minus" size={12} />
                          </button>
                          <span className="w-7 text-center font-tech text-xs">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            aria-label="Tambah jumlah"
                            className="inline-flex size-7 items-center justify-center rounded-full text-zinc-200 hover:bg-white/10"
                          >
                            <UizzeIcon name="plus" size={12} />
                          </button>
                        </div>

                        <span className="font-tech text-sm font-semibold text-white">
                          {formatRupiah(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Promo Code */}
              <div className="space-y-2">
                <label htmlFor="promo-code" className="font-tech text-xs text-zinc-400">
                  Kode Promo Peluncuran (Coba: UIZZETRY)
                </label>
                <div className="flex gap-2">
                  <input
                    id="promo-code"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="UIZZETRY"
                    className="flex-1 rounded-[14px] border border-white/15 bg-black px-3.5 py-2.5 font-tech text-xs uppercase text-white placeholder:text-zinc-600 focus:border-[#EEFF00] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="rounded-full border border-white/20 bg-white/10 px-4 font-tech text-xs font-medium text-white transition hover:border-[#EEFF00] hover:text-[#EEFF00]"
                  >
                    Pakai
                  </button>
                </div>
                {promoApplied && (
                  <p className="font-tech text-xs text-[#EEFF00]">
                    Promo UIZZETRY aktif: Hemat Rp150.000!
                  </p>
                )}
                {promoError && (
                  <p role="alert" className="text-xs text-[#FF4D4D]">
                    {promoError}
                  </p>
                )}
              </div>

              {/* Shipping Form */}
              <form id="kova-checkout-form" onSubmit={handleCheckout} className="space-y-3">
                <p className="font-tech text-xs uppercase tracking-wider text-zinc-400">
                  Detail Pengiriman
                </p>
                <input
                  type="text"
                  aria-label="Nama lengkap penerima"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Nama Lengkap"
                  className="w-full rounded-[14px] border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#EEFF00] focus:outline-none"
                />
                <input
                  type="email"
                  aria-label="Alamat email"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="email@domain.com"
                  className="w-full rounded-[14px] border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#EEFF00] focus:outline-none"
                />
                <textarea
                  rows={2}
                  aria-label="Alamat lengkap pengiriman"
                  value={buyerAddress}
                  onChange={(e) => setBuyerAddress(e.target.value)}
                  placeholder="Alamat lengkap & kota tujuan"
                  className="w-full rounded-[14px] border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#EEFF00] focus:outline-none"
                />
                {formError && (
                  <p role="alert" className="text-xs text-[#FF4D4D]">
                    {formError}
                  </p>
                )}
              </form>
            </div>
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && checkoutState !== 'success' && (
          <div className="space-y-3 border-t border-white/10 bg-black/70 px-6 py-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span className="font-tech text-zinc-200">{formatRupiah(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#EEFF00]">
                  <span>Diskon Promo (UIZZETRY)</span>
                  <span className="font-tech">-{formatRupiah(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-400">
                <span>Pengiriman Ekspres Indonesia</span>
                <span className="font-tech text-[#EEFF00]">GRATIS</span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-2 text-base font-semibold text-white">
                <span>Total Bayar</span>
                <span className="font-tech text-[#EEFF00]">{formatRupiah(grandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              form="kova-checkout-form"
              disabled={checkoutState === 'loading'}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#EEFF00] font-tech text-xs font-bold uppercase tracking-wide text-black transition hover:brightness-95 disabled:opacity-60"
            >
              {checkoutState === 'loading' ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-black border-t-transparent" />
                  Memproses Pre-Order...
                </>
              ) : (
                <>
                  Selesaikan Pre-Order
                  <UizzeIcon name="arrow-right" size={16} />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
