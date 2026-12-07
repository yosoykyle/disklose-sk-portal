---
name: disklose-design-system
description: 1:1 implementation spec for the diSKlose SK Transparency Portal design language (M3 Expressive × Neo-Skeuomorphic × DORFic Tactile, Dark & Light modes) extracted directly from Penpot. Use whenever building, styling, or reviewing any diSKlose UI screen or component.
---

# diSKlose Design System (M3E × Neo-Skeuomorphic × DORFic)

Penpot file `diSKlose: SK Transparency Portal` is the **single source of truth**. Never flatten the 2.5D tactile depth, 3D hot pink pills, or DORFic micro-textures into generic flat SaaS cards.

## 1. Color Roles (Dark & Light)

### Dark Mode (Default)
- `--surface`: `#121215` (Matte Charcoal Base)
- `--surface-recessed`: `#0B0B0E` (Carved Tracks / Wells)
- `--surface-container`: `#1F1F25` (Raised Bento Card)
- `--surface-high`: `#282830` (Elevated Tactile Tile)
- `--primary-pink`: `#FF4D94` (3D Hot Pink Accent)
- `--primary-container`: `#7A1241` (Deep Tonal Pink Card)
- `--on-surface`: `#FAFAFC` (Crisp White Headlines)
- `--on-surface-variant`: `#B8B8C4` (Readable Body Copy)

### Light Mode
- `--surface`: `#F1F1F5` (Matte Alabaster Base)
- `--surface-recessed`: `#E2E2E9` (Carved Tracks / Wells)
- `--surface-container`: `#FAFAFC` (Raised Bento Card)
- `--surface-high`: `#FFFFFF` (Elevated Tactile Tile)
- `--primary-pink`: `#FF4D94` (3D Hot Pink Accent)
- `--primary-container`: `#FCE7F3` (Soft Rose Tonal Card)
- `--on-surface`: `#141418` (Crisp Charcoal Ink)
- `--on-surface-variant`: `#3F3F46` (Readable Body Copy)

## 2. 2.5D Neo-Skeuomorphic Surfaces & Elevation

### Raised Bento Card / Section
- **Dark:** `background: linear-gradient(180deg, #23232A 0%, #19191F 100%)`, `border: 1px solid rgba(255, 255, 255, 0.12)`, `box-shadow: inset 0 1.5px 1px rgba(255, 255, 255, 0.14), 0 10px 22px rgba(0, 0, 0, 0.55)`.
- **Light:** `background: linear-gradient(180deg, #FFFFFF 0%, #F4F4F8 100%)`, `border: 1px solid rgba(20, 20, 24, 0.08)`, `box-shadow: inset 0 2px 1px rgba(255, 255, 255, 0.95), 0 8px 18px rgba(20, 20, 24, 0.08)`.

### Elevated Tactile Tile
- **Dark:** `background: linear-gradient(180deg, #26262E 0%, #1C1C22 100%)`, `border: 1px solid rgba(255, 255, 255, 0.12)`, same inset + drop shadow as raised card.
- **Light:** `background: linear-gradient(180deg, #FFFFFF 0%, #F2F2F6 100%)`, `border: 1px solid rgba(20, 20, 24, 0.08)`, same light inset + drop shadow.

### Carved / Recessed Track or Well
- **Dark:** `background: #0B0B0E`, `box-shadow: inset 0 3px 6px rgba(0, 0, 0, 0.85), 0 1px 0 rgba(255, 255, 255, 0.08)`.
- **Light:** `background: #E2E2E9`, `box-shadow: inset 0 3px 5px rgba(20, 20, 24, 0.16), 0 1px 0 rgba(255, 255, 255, 0.90)`.

### 3D Hot Pink Pill / Primary CTA / Progress Fill
- **Dark & Light:** `background: linear-gradient(180deg, #FF78B0 0%, #D81B68 100%)`, `border: 1px solid rgba(255, 255, 255, 0.28)`, `box-shadow: inset 0 2px 2px rgba(255, 194, 220, 0.55), 0 4px 10px rgba(255, 77, 148, 0.18)`.
- Press interaction (`:active` / Motion tap): subtle downward press (`translateY(1px)` + tightened shadow) for genuine tactile feel.

## 3. Shape Grammar (M3E Shape-Morphing)
- **Raised Bento Cards:** `24px–32px` squircle-like rounded corners (`rounded-[28px]` / `rounded-[32px]`).
- **3D Pills (Bars, Chips, CTAs):** `9999px` full pill.
- **Asymmetric Callouts:** Mixed corner radii (e.g., `28px 28px 28px 8px`) for speech/callout cards.
- **9-Lobe Scallop:** Brand mark (`diSKlose Scallop Logo`) and highlight pop badges.
- **Motion:** Use `motion/react` springs for M3E shape-morphing (e.g., pill ↔ rounded-squircle active states, tactile card hover/tap, smooth theme toggle). Always respect `prefers-reduced-motion`.

## 4. Typography
- **Display & Big Stats:** `Bricolage Grotesque` (weights 700–800, tight tracking).
- **Body & UI Copy:** `Plus Jakarta Sans` (weights 400–600).
- **Eyebrows, Chips, Legal Citations & Data Labels:** `JetBrains Mono` (weights 400, 700, uppercase tracking for micro-labels like `RA 10173 • DICT MC 2017-004`).

## 5. Ambient Auras & DORFic Micro-Textures
Every page canvas includes non-interactive (`pointer-events-none`) background layers:
1. **Multi-Point Ambient Aura Mesh:**
   - Top-Right Pink (`#FF4D94`, opacity `0.21` dark / `0.16` light, blur `85px`).
   - Top-Left Violet (`#7C3AED` dark @ `0.15` / `#8B5CF6` light @ `0.10`, blur `95px`).
   - Bottom Pink (`#FF4D94`, opacity `0.18` dark / `0.13` light, blur `90px`).
2. **64px Architectural Grid + Halftone Dots:** Subtle calibrated opacity (`9%–24%`).
3. **Hexagon Honeycomb Margin Clusters & Concentric Orbital Dial Rings:** Decorative edge accents that never obstruct text legibility.

## 6. Screen Architecture & Parity Checklist
- **Public Portal (Mobile-first `390px` + Desktop `1280px`):**
  - `00 Portal Landing (Desktop)`
  - `01 Transparency Board` + `01B Disclosure Detail (Bilingual EN/FIL)`
  - `02 Budget Insights`
  - `03 Projects`
  - `04 Programs & Calendar`
  - `05 Youth Feedback`
- **SK Admin Portal (Desktop `1280px`):**
  - `06A SK Admin Sign-In`
  - `06 SK Admin Dashboard` (with Admin Nav Rail)
- Before marking any screen done, verify both **Dark** and **Light** modes in Chrome DevTools against the corresponding Penpot frame (`export_shape`).
