import { useState } from 'react'
import { UizzeIcon } from './UizzeIcon'

interface NavbarProps {
  bagCount: number
  onOpenBag: () => void
}

const NAV_LINKS = [
  { href: '#hero', label: 'Ikhtisar' },
  { href: '#simulator', label: 'Simulator ANC' },
  { href: '#arsitektur', label: 'Arsitektur' },
  { href: '#konfigurasi', label: 'Konfigurasi' },
  { href: '#ulasan', label: 'Ulasan' },
]

export function Navbar({ bagCount, onOpenBag }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-6">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        {/* Brand Wordmark (Original geometric SVG mark) */}
        <a
          href="#hero"
          className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-black/70 px-4 py-2 backdrop-blur-md transition hover:border-white/30"
          aria-label="KOVA Audio Beranda"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="text-[#EEFF00]"
          >
            <rect x="2" y="2" width="8" height="20" rx="4" fill="currentColor" />
            <circle cx="17" cy="7" r="4" stroke="white" strokeWidth="2.4" />
            <circle cx="17" cy="17" r="4" fill="white" />
          </svg>
          <span className="font-display text-sm font-semibold tracking-wider text-white">
            KOVA
          </span>
          <span className="hidden font-tech text-[10px] text-zinc-400 sm:inline">E-01</span>
        </a>

        {/* Translucent Pill Navigation (Work Louder pattern) */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 rounded-full border border-white/15 bg-zinc-900/75 p-1.5 backdrop-blur-xl md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-4 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/10 hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Actions: Mobile Menu + Volt Bag Button */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex h-10 items-center justify-center rounded-full border border-white/15 bg-black/75 px-3.5 text-xs font-medium text-white backdrop-blur-md md:hidden"
          >
            {mobileMenuOpen ? 'Tutup' : 'Menu'}
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Buka tas belanja (${bagCount} item)`}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#EEFF00] px-4 font-tech text-xs font-semibold text-black transition hover:brightness-95"
          >
            <UizzeIcon name="shopping-bag" size={16} />
            <span>Tas</span>
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-black px-1.5 py-0.5 text-[10px] font-bold text-[#EEFF00]">
              {bagCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Pill Panel */}
      {mobileMenuOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="mx-auto mt-2 max-w-7xl rounded-[14px] border border-white/15 bg-zinc-950/95 p-3 backdrop-blur-xl md:hidden"
        >
          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-center text-xs font-medium text-zinc-200 transition hover:border-[#EEFF00] hover:text-[#EEFF00]"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
