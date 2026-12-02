---
name: "ZENTRO NETWORKS 2.0"
description: "Cinematic dark-teal and editorial light-neutral design system uniting ZENTRO's public 3D product showcase with an enterprise no-code Admin Control Centre."
---

## Overview

ZENTRO NETWORKS 2.0 bridges two distinct yet unified experiences under one architectural design language:

1. **Public Portfolio & Product Experience Centre**: Cinematic, immersive, and precision-engineered. Deep obsidian-teal surfaces (`#040C0D`, `#071415`) establish authority for 3D network visualizations, product showcases, and the Product Demonstration Theatre, alternating with crisp editorial light sections (`#F4F7F3`, `#F4F6F3`) for effortless reading of services, case studies, and technical capabilities.
2. **Admin Control Centre & No-Code Website Builder**: Structured, high-density, and calm. Uses crisp light-mode surfaces (`#F4F7F3`, `#FFFFFF`) and dark-mode workspace options (`#071415`, `#0D1E20`) with compact Manrope typography, `tabular-nums` data figures, and restrained micro-interactions so administrators can build pages, preview viewports, and manage releases without visual fatigue.

The visual identity pairs **Minimalism** (generous breathing room, sharp 1px structural borders, disciplined whitespace) with **Controlled Glassmorphism** (frosted dark-teal overlays for sticky navigation, 3D hero HUDs, and theatre controls) and **Tonal Layering**.

## Colors

The palette preserves ZENTRO NETWORKS' exact brand hexes while expanding them into a complete semantic system for actions, workflow statuses (Draft, Published, Archived), feedback states (Success, Warning, Error, Info), and interactive states (Hover, Selected, Disabled, Focus).

- **Primary Teal (`#087F7B`)**: Core brand action color for primary buttons, active navigation indicators, and key highlights. Paired with `#FFFFFF` for WCAG AA contrast.
- **Accent Teal (`#00A99D`)**: Luminous secondary accent used for 3D network connection paths, focus rings, active tab indicators, and dark-surface highlights.
- **Deep & Primary Dark (`#040C0D` / `#071415`)**: Atmospheric obsidian-teal grounds for the 3D Hero, Product Demonstration Theatre, and dark editorial bands.
- **Editorial Light (`#F4F7F3` / `#F4F6F3`)**: Soft sage-tinted off-white surfaces for high-readability public sections and the Admin Control Centre canvas.

```yaml
colors:
  primary: "#087F7B"
  on-primary: "#FFFFFF"
  accent: "#00A99D"
  on-accent: "#040C0D"
  deep-bg: "#040C0D"
  dark-bg: "#071415"
  light-bg: "#F4F7F3"
  light-bg-alt: "#F4F6F3"
  body-text: "#172524"
  muted-text: "#778581"
  success: "#006E2D"
  on-success: "#FFFFFF"
  success-container: "#E6F6EC"
  on-success-container: "#003914"
  warning: "#904D00"
  on-warning: "#FFFFFF"
  warning-container: "#FFF4E5"
  on-warning-container: "#4D2600"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFEDEA"
  on-error-container: "#690005"
  info: "#006398"
  on-info: "#FFFFFF"
  info-container: "#E7F2FF"
  on-info-container: "#003351"
  status-draft: "#526160"
  status-published: "#006E2D"
  status-archived: "#778581"
  focus-ring: "#00A99D"
  light:
    primary: "#087F7B"
    on-primary: "#FFFFFF"
    primary-container: "#D6E6E4"
    on-primary-container: "#00201F"
    secondary: "#172524"
    on-secondary: "#FFFFFF"
    surface: "#F4F7F3"
    surface-container-low: "#FFFFFF"
    surface-container: "#EEF2EE"
    surface-container-high: "#E0E3DF"
    on-surface: "#172524"
    on-surface-variant: "#526160"
    outline: "#778581"
    outline-variant: "#D6E6E4"
  dark:
    primary: "#00A99D"
    on-primary: "#040C0D"
    primary-container: "#003735"
    on-primary-container: "#95F2ED"
    secondary: "#5CBAB5"
    on-secondary: "#040C0D"
    surface: "#071415"
    surface-container-low: "#040C0D"
    surface-container: "#0E1D1E"
    surface-container-high: "#17282A"
    on-surface: "#F2FFFD"
    on-surface-variant: "#9FAEAD"
    outline: "#526160"
    outline-variant: "#253332"
```

## Typography

**Manrope** is the primary brand typeface across all public marketing and administration interfaces, paired with **Fira Code** for technical identifiers, URL slugs, timestamps, and tabular telemetry.

- **Public Marketing Scale**: Large editorial display headings (`display-lg` at 64px, `display-md` at 48px) with tight negative tracking (`-1.5px`) and balanced line-height (`1.08–1.15`).
- **Admin Workspace Scale**: Compact, high-clarity hierarchy (`title-lg` 20px, `title-md` 16px, `body-md` 14px, `label-md` 12px) with `tabular-nums` on all metrics, table cells, and timestamps.
- **Mobile Counterparts**: Every level above `32px` includes a `-mobile` token (`<= 32px`) for responsive viewports.

```yaml
typography:
  display-lg:
    fontFamily: "Manrope"
    fontSize: 64px
    fontWeight: 700
    lineHeight: 70px
    letterSpacing: -1.5px
  display-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.75px
  display-md:
    fontFamily: "Manrope"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 54px
    letterSpacing: -1.0px
  display-md-mobile:
    fontFamily: "Manrope"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Manrope"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Manrope"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Manrope"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Manrope"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Manrope"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Manrope"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 23px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Manrope"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Manrope"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Manrope"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Manrope"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.5px
  mono-sm:
    fontFamily: "Fira Code"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

The system uses a **12-column Fluid Grid** with a `1280px` max-width container for public editorial sections and a **full-bleed 3-panel workspace grid** (`260px` sidebar, fluid canvas, `320px` inspector) for the Admin Control Centre and Visual Website Builder.

- **Breakpoints**: Mobile (`< 640px`, 4 columns, `16px` margin), Tablet (`640px–1023px`, 8 columns, `24px` margin), Desktop (`>= 1024px`, 12 columns, `32px` margin).
- **Base Scale**: Strict `4px` / `8px` rhythm. Component internal padding (`8px`, `12px`, `16px`, `24px`) stays distinct from section vertical rhythm (`64px`, `96px`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-sm: 48px
  section-lg: 96px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **Tonal Layering** and **Crisp 1px Hairline Borders** rather than heavy drop shadows:

- **Light Mode**: Base canvas `#F4F7F3` steps up to `#FFFFFF` (`surface-container-low`) with `1px solid #D6E6E4` (`outline-variant`) borders. Hovering elevates cards subtly via `border-color` shift toward `#087F7B` and a diffused `0 8px 24px -4px rgba(7, 20, 21, 0.08)` shadow.
- **Dark Mode**: Deep `#040C0D` recesses behind `#071415` and `#0E1D1E` (`surface-container`), separated by `1px solid rgba(0, 169, 157, 0.16)` borders.
- **Glassmorphism (Controlled)**: Reserved exclusively for the sticky public navbar, 3D Hero floating telemetry nodes, and Demonstration Theatre overlay controls (`backdrop-blur-md` over `rgba(7, 20, 21, 0.78)`).

## Shapes

Precision-engineered geometry balances technical rigor with approachable product warmth:

- Buttons, inputs, and compact badges use `8px` (`DEFAULT`) or `9999px` (`full`) for pill tags.
- Cards, product frames, and modals use `12px` (`md`) to `16px` (`lg`), while flagship device showcases and hero containers use `24px` (`xl`).

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion communicates engineering precision. Public pages use expressive, purposeful choreography (staggered headline reveals, scroll-driven device transformations, magnetic pointer highlights); Admin workspaces use crisp, minimal state transitions (`120ms–200ms`) that never delay productivity.

- **Reduced Motion**: All scroll-driven parallax, 3D tilt, and continuous network pulses respect `prefers-reduced-motion: reduce`, falling back to instant opacity fades and static 2D device frames.
- **GPU-Only Properties**: Animate only `transform`, `opacity`, and `color`/`border-color`. Never animate layout geometry (`width`, `height`, `top`, `left`).

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 300ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  surface-exit:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
  hero-reveal:
    duration: 600ms
    delay: 80ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  device-morph:
    duration: 450ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
```

## Voice & Content Strategy

- **Tone of Voice**: Confident, architectural, plain-spoken, and verifiable. Speak directly about engineering outcomes and real product capabilities ("One Scan. Seamless Retail.", "Tenant-Isolated Multi-Branch Cloud Architecture"). Avoid empty hype ("Revolutionary", "Seamlessly elevate", "Next-gen synergy").
- **Capitalisation**: Sentence case for body copy, form labels, and secondary actions; Title Case for brand product names (`ZENTRO BUILDMART`, `ZENTRO FITNESS`), navigation items, and primary section headings.
- **Button Labels**: Verb-first action phrases naming the outcome (`Explore Product`, `Watch Demo`, `Request Demo`, `Open Preview Studio`, `Publish Now`), never generic `Submit` or `OK`.
- **Numbers & Data**: Use `tabular-nums` for all metrics, pricing, dates, and version numbers. Never invent customer testimonials or unverified production analytics; label illustrative design-stage metrics clearly.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
