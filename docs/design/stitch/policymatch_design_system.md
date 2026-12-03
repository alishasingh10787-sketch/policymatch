---
name: "PolicyMatch Shadcn Civic-Fintech"
description: "Crisp, high-density shadcn/ui design system for PolicyMatch pairing Zinc-900 ink, eye-catching Crimson-Rose & Saffron-Amber accents, and Plus Jakarta Sans + DM Sans typography."
---

## Overview

PolicyMatch is an Indian-context civic-fintech platform that matches citizens and families to private insurance plans and central/state government welfare schemes. Built on **shadcn/ui** component anatomy, the interface favors compact spatial density, razor-sharp 1px hairline borders, high-contrast Zinc-900 ink, and eye-catching Crimson-Rose and Saffron-Amber accents — with zero blue and zero dull green.

## Colors

- **Primary (Zinc-900 `#18181B`):** Crisp shadcn/ui structural ink for primary actions, active tabs, and headings.
- **Secondary (Crimson-Rose `#BE123C`):** Eye-catching conversion CTAs ("Build My Profile & Match", "Pay ₹99 Enquiry Fee", "Explain This Policy") and active highlights.
- **Tertiary (Saffron-Amber `#B45309`):** Government scheme distinction and verification highlights.
- **Insurance vs. Government Badges:** Insurance plans use crisp Rose-Crimson (`insurance-surface` `#FFE4E6` / `on-insurance-surface` `#9F1239`); Government schemes use warm Saffron-Gold (`govt-surface` `#FEF3C7` / `on-govt-surface` `#78350F`).

```yaml
colors:
  insurance-surface: "#FFE4E6"
  on-insurance-surface: "#9F1239"
  govt-surface: "#FEF3C7"
  on-govt-surface: "#78350F"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  light:
    primary: "#18181B"
    on-primary: "#FFFFFF"
    primary-container: "#27272A"
    on-primary-container: "#F4F4F5"
    secondary: "#BE123C"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFE4E6"
    on-secondary-container: "#881337"
    tertiary: "#B45309"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FEF3C7"
    on-tertiary-container: "#78350F"
    error: "#DC2626"
    on-error: "#FFFFFF"
    error-container: "#FEE2E2"
    on-error-container: "#991B1B"
    background: "#FAFAFA"
    on-background: "#09090B"
    surface: "#FAFAFA"
    surface-dim: "#E4E4E7"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F4F4F5"
    surface-container: "#E4E4E7"
    surface-container-high: "#D4D4D8"
    surface-container-highest: "#A1A1AA"
    on-surface: "#09090B"
    surface-variant: "#FFE4E6"
    on-surface-variant: "#52525B"
    outline: "#71717A"
    outline-variant: "#E4E4E7"
    inverse-surface: "#09090B"
    inverse-on-surface: "#FAFAFA"
    inverse-primary: "#FB7185"
  dark:
    primary: "#FAFAFA"
    on-primary: "#09090B"
    primary-container: "#27272A"
    on-primary-container: "#FAFAFA"
    secondary: "#FB7185"
    on-secondary: "#4C0519"
    secondary-container: "#881337"
    on-secondary-container: "#FFE4E6"
    tertiary: "#FBBF24"
    on-tertiary: "#451A03"
    tertiary-container: "#78350F"
    on-tertiary-container: "#FEF3C7"
    error: "#FCA5A5"
    on-error: "#7F1D1D"
    error-container: "#991B1B"
    on-error-container: "#FEE2E2"
    background: "#09090B"
    on-background: "#FAFAFA"
    surface: "#09090B"
    surface-dim: "#000000"
    surface-bright: "#18181B"
    surface-container-lowest: "#18181B"
    surface-container-low: "#27272A"
    surface-container: "#3F3F46"
    surface-container-high: "#52525B"
    surface-container-highest: "#71717A"
    on-surface: "#FAFAFA"
    surface-variant: "#27272A"
    on-surface-variant: "#A1A1AA"
    outline: "#71717A"
    outline-variant: "#27272A"
    inverse-surface: "#FAFAFA"
    inverse-on-surface: "#09090B"
    inverse-primary: "#BE123C"
```

## Typography

Pairs **Plus Jakarta Sans** for crisp, tight headings with **DM Sans** for high-legibility shadcn/ui controls and tables, plus **JetBrains Mono** for UINs and verification codes.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 54px
    letterSpacing: -1.2px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.6px
  display-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.8px
  display-md-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.3px
  title-lg:
    fontFamily: "DM Sans"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "DM Sans"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "DM Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "DM Sans"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "DM Sans"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Compact, high-density 12-column grid (`max-w-7xl`, 1280px) with tight 16px–24px gutters and purposeful section rhythm (`py-8` to `py-10`) so content fills the viewport cleanly without excessive empty voids.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 20px
  gutter-xl: 24px
  section: 36px
  page-margin: 24px
```

## Elevation & Depth

Classic **shadcn/ui** depth: crisp `1px` `outline-variant` (`#E4E4E7`) borders on `#FFFFFF` surfaces over `#FAFAFA` canvas with subtle `shadow-sm` elevation.

## Shapes

Sharp, disciplined shadcn/ui radii: `6px` (`sm`) for badges, inputs, and buttons; `8px` (`DEFAULT`) for cards and tables; `12px` (`md`) for modals and chat containers; `9999px` (`full`) for filter chips and progress meters.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Crisp 120ms hover/focus transitions on buttons, table rows, and tabs.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Clear, grounded, respectful, and civic-minded — never salesy or hyped. Speaks in plain Indian English ("₹10 Lakh cover", "Ayushman Bharat PM-JAY", "80D Tax Benefit", "Pre-existing waiting period: 36 months").
- **Capitalisation:** Sentence case for headings, labels, and table headers; Title Case for proper scheme/insurer names.
- **Terminology:** Always distinguish "Insurance Plan" (private IRDAI-regulated) from "Government Scheme" (central/state welfare). Use "Fit Score" (0–100%), "Shortlist", and "Enquiry".
- **Action labels:** Verb-first and outcome-specific ("Check My Matches", "Compare Selected (2)", "Pay ₹99 Enquiry Fee", "Explain This Policy").
- **Numbers & Currency:** Indian numbering system (`₹1,25,000`, `₹99`, `₹5 Lakh`) with `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-insurance`, `badge-govt`, `badge-success`, `badge-warning`
- **Button** → `@components/button.html` — `button-primary`, `button-accent`, `button-secondary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-action`
- **Chip** → `@components/chip.html` — `chip-filter-active`, `chip-action`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Loading** → `@components/loading.html` — `loading-linear`, `loading-meter`
- **Select** → `@components/select.html` — `select-native`
- **Table** → `@components/table.html` — `table-standard`

## Do's and Don'ts

- **Do:** Follow crisp shadcn/ui component styling (`1px` `border-light-outline-variant`, `rounded`, `shadow-sm`, compact spacing, high-contrast Zinc-900 + Crimson-Rose + Saffron-Amber).
- **Do:** Use cards **only** for interactive results (Match Results, Shortlist, Policy cards); use clean tables, structured lists, and tight spacing for everything else.
- **Do:** Keep one job per section and enforce the Landing hero constraint: brand-first full-bleed hero with **one headline + one sentence + two CTAs only** in the first viewport.
- **Don't:** Never use blue, dull green, purple AI gradients, neon glows, emoji anywhere in the UI, or a hero card collage.
- **Don't:** Never use Inter font or generic Tailwind color classes (`bg-blue-500`, `text-gray-700`).
