---
name: "SAHAARA Design System"
description: "Contemporary Indian minimalism for SAHAARA — Care, even from miles away. Warm Ivory, Deep Forest Green, Muted Terracotta, and DM Serif Display + DM Sans typography."
---

## Overview

SAHAARA ("Care, even from miles away.") is a digital care companion connecting elderly individuals (60+) living independently with their family members and caregivers (20–60). The visual language is **Contemporary Indian Minimalism**: editorial photography, intentional whitespace, thin architectural separators, and a warm, grounded palette that feels like a thoughtful personal journal rather than a clinical app.

Every elderly-facing interaction prioritizes effortless legibility (`18px+` body text), `48px+` touch targets, minimal typing, single-action focus, voice-assistive clarity, and multilingual support (English, हिंदी, मराठी). For caregivers, the same refined editorial system scales into an unhurried, information-clear overview across mobile (`390px`), tablet (`768px`), and desktop (`1440px`).

## Colors

The palette pairs **Warm Ivory (`#F8F5EF`)** paper-like surfaces and **Deep Forest Green (`#193D32`)** primary actions with **Muted Terracotta (`#C97857`)** warmth, **Soft Olive (`#A5AD89`)** calm accents, and **Charcoal (`#242723`)** ink.

```yaml
colors:
  primary: "#193D32"
  on-primary: "#FFFFFF"
  primary-container: "#E3ECE8"
  on-primary-container: "#102821"
  secondary: "#EFF2EA"
  on-secondary: "#242723"
  secondary-container: "#E4E8DC"
  on-secondary-container: "#242723"
  accent: "#C97857"
  on-accent: "#262626"
  accent-container: "#F7EAE4"
  on-accent-container: "#4A2314"
  olive: "#A5AD89"
  on-olive: "#1D2116"
  surface: "#F8F5EF"
  on-surface: "#242723"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#F1EDE4"
  surface-container: "#FFFFFF"
  surface-container-high: "#E8E3D9"
  on-surface-variant: "#52574F"
  outline: "#72776E"
  outline-variant: "#DDD7CC"
  success: "#193D32"
  on-success: "#FFFFFF"
  success-container: "#E3ECE8"
  on-success-container: "#102821"
  warning: "#A15C18"
  on-warning: "#FFFFFF"
  warning-container: "#FAEDE0"
  on-warning-container: "#4E2A06"
  error: "#B42318"
  on-error: "#FFFFFF"
  error-container: "#FCEBE9"
  on-error-container: "#690001"
```

## Typography

**DM Serif Display** brings editorial warmth and dignity to headlines and greetings, while **DM Sans** provides crisp, geometric legibility across body text, timelines, and navigation. Elderly-facing screens use `body-lg` (`18px`) as the minimum body copy size and `label-lg` (`18px`) for primary actions.

```yaml
typography:
  display-lg:
    fontFamily: "DM Serif Display"
    fontSize: 40px
    fontWeight: 400
    lineHeight: 46px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "DM Serif Display"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "DM Serif Display"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "DM Serif Display"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 30px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "DM Serif Display"
    fontSize: 20px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  title-lg:
    fontFamily: "DM Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "DM Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "DM Sans"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 27px
    letterSpacing: 0px
  body-md:
    fontFamily: "DM Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "DM Sans"
    fontSize: 18px
    fontWeight: 500
    lineHeight: 24px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "DM Sans"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.2px
```

## Layout & Spacing

Mobile screens use a `390px` single-column editorial layout with `24px` page margins and generous vertical rhythm. Caregiver Desktop layouts expand to `1440px` max-width with a persistent left navigation rail (`256px`) and spacious asymmetric columns. Group content with whitespace and thin `1px` hairline dividers (`border-outline-variant`) rather than wrapping every item in a separate card. All interactive targets maintain a minimum `48px` height/width.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  page-margin: 24px
```

## Elevation & Depth

Surfaces rely on subtle tonal shifts (`#F8F5EF` Warm Ivory → `#F1EDE4` → `#FFFFFF`) and crisp `1px` borders (`#DDD7CC`). Avoid heavy drop shadows, glassmorphism, floating decorative icons, or unnecessary gradients.

## Shapes

Restrained, architectural corner radii keep the interface mature and editorial: `12px` (`lg` / `card`) on primary containers and buttons, `8px` (`md`) on inputs and nested rows, `4px` (`sm`) on subtle tags, and `full` (`9999px`) on avatars and status pills.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 8px
  lg: 12px
  xl: 12px
  card: 12px
  full: 9999px
```

## Motion & Micro-interaction

Purposeful, calm micro-interactions run between `200ms` and `350ms` using natural ease curves. Always respect `prefers-reduced-motion: reduce`.

```yaml
motion:
  state-change:
    duration: 220ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 300ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, unhurried, respectful, and conversational. Address elderly users gently ("Good morning, Meera.") and caregivers with calm clarity ("Checked in at 8:42 AM").
- **Strictly avoid:** Generic AI illustrations, emoji-based UI, generic healthcare crosses, clinical jargon, diagnostic predictions, or automatic emergency dispatch claims.
- **Numbers & Dates:** Use `tabular-nums` for times, dates, and invitation codes.

## Components

Component implementations live as individual HTML sticker sheet files in `components/`. Each file contains the canonical, styled HTML components with `<!-- COMPONENT: name -->` comment markers.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
