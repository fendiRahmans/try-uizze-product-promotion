# KOVA E-01 — Design Contract

## 1. Product & Audience
- **Brand & Product:** KOVA Audio — **KOVA E-01** Flagship Transparent TWS Earbuds (Standard & Studio Edition).
- **Audience:** Tech-savvy audio buyers and mobile commuters in Indonesia seeking distinctive industrial design, flagship active noise cancelling, and a hands-on interactive preview before purchasing.
- **Primary User Task:** Explore KOVA E-01 finishes and acoustic capabilities interactively (Live ANC/Transparency & 5-Band EQ Studio, Interactive Exploded Hardware Anatomy, Edition & Engraving Configurator), then add to bag and complete pre-order checkout.

## 2. Uizze Reference Foundation
- **Primary Look & Token Reference:** [Work Louder](https://uizze.com/packs/1c61a6cf-34d9-4839-8e81-4f520a814106) (`#000000` canvas, `#FFFFFF` primary ink, `#EEFF00` single fluorescent volt accent with `#000000` on-accent ink, high-contrast light product stage cards, translucent floating pill top navigation, `9999px` pill buttons, `14px` card corners, flat hairline borders).
- **Structural & Product Storytelling References:**
  - [Nothing](https://uizze.com/packs/ea8c8b25-dee7-47c4-b386-5c7269bea786) — Precision audio hero hierarchy and dark/light tonal section contrast (`#F4F4F4` stage surface).
  - [Cowboy](https://uizze.com/packs/4fabf6db-d2f7-4036-82cc-3c74cb56c1db) — Model/edition selector toggle, concise feature pills, and delivery badge.
  - [Bang & Olufsen](https://uizze.com/packs/d84bc445-66d1-411f-9648-11489ba0f940) — Spacious editorial wireless earbuds showcase.

## 3. Tokens (Strict Contract)
- **Colors:**
  - `--bg-canvas`: `#000000` (primary page background)
  - `--bg-surface`: `#0E0E10` (dark card & panel surface)
  - `--bg-surface-elevated`: `#18181B` (interactive control fill on dark)
  - `--bg-stage-light`: `#F4F4F4` (architectural exploded hardware showcase stage)
  - `--text-primary`: `#FFFFFF` (on dark), `#0A0A0B` (on light stage)
  - `--text-muted`: `#A1A1AA` (on dark, >= 7:1 contrast), `#444444` (on light stage, >= 9:1 contrast)
  - `--border-subtle`: `rgba(255, 255, 255, 0.14)` (on dark), `rgba(0, 0, 0, 0.10)` (on light)
  - `--accent`: `#EEFF00` (sole brand/action accent)
  - `--on-accent`: `#000000` (text & icons inside accent controls)
  - `--status-danger`: `#FF4D4D` (validation / error states only)
- **Typography (Uizze Materials):**
  - Display: `Funnel Display` (from Uizze `funnel-product`)
  - UI & Body: `Funnel Sans` (from Uizze `funnel-product`)
  - Technical Telemetry, Specs & Numeric: `Trispace` (from Uizze `trispace-technical`, `tnum` enabled)
- **Radius Scale (Strict Two-Token System):**
  - `--radius-pill`: `9999px` (all buttons, nav pills, badges, toggles, color swatches)
  - `--radius-card`: `14px` (all cards, product stages, simulator panels, FAQ items, bag drawer)
- **Icons (Uizze Materials):**
  - Single 24x24, 2px-stroke Lucide SVG icon set sourced from Uizze `find_ui_materials`.

## 4. Required Interactive States
- **Interactive Acoustic & ANC Studio:** Playing, Paused, Mode switched (`ANC -52dB`, `Adaptive`, `Transparency`, `Normal`), Environment switched (`Kafe Ramai`, `MRT Commute`, `Studio Sunyi`, `Gym Beat`), Custom 5-Band EQ adjustments, AudioContext blocked/fallback status notice.
- **Exploded Hardware Anatomy:** Active hotspot selection, hover focus, telemetry readout synchronization.
- **Configurator & Bag Drawer:** Variant switching, live engraving preview (empty vs populated), quantity stepper bounds, promo code validation (applied vs invalid error), empty bag state, checkout loading state, order confirmation state, toast feedback.
